import { test, before, after } from "node:test";
import assert from "node:assert/strict";

import app from "../../src/app.js";
import { pool } from "../../src/config/database.js";

let server;
let baseUrl;
let productId = null;

const testSku = `INTEGRATION-${Date.now()}`;

// *before : MEMPERSIAPKAN SERVER SEBELUM PENGUJIAN
before(async () => {
  server = app.listen(0, "127.0.0.1");

  await new Promise((resolve, reject) => {
    server.once("listening", resolve);
    server.once("error", reject);
  });

  const port = server.address().port;
  baseUrl = `http://127.0.0.1:${port}`;
});

// *after : MEMBERSIHKAN PRODUCT PENGUJIAN, MENUTUP SERVER, DAN MENGAKHIRI KONEKSI DATABASE
after(async () => {
  try {
    if (productId !== null) {
      await pool.query("DELETE FROM stock_movements WHERE product_id = $1", [
        productId,
      ]);

      await pool.query("DELETE FROM products WHERE id = $1", [productId]);
    }
  } finally {
    if (server?.listening) {
      await new Promise((resolve) => server.close(resolve));
    }

    await pool.end();
  }
});

async function post(path, data) {
  return fetch(`${baseUrl}${path}`, {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
    },
    body: JSON.stringify(data),
  });
}

test("Inventory Product API Integration Tests", async (t) => {
  // =========================
  // 1. HEALTH CHECK
  // =========================
  await t.test("Health endpoint return HTTP 200", async () => {
    const response = await fetch(`${baseUrl}/health`);

    assert.equal(response.status, 200);
  });

  // =========================
  // 2. CREATE PRODUCT
  // =========================
  await t.test("Create product successfully", async () => {
    const response = await post("/products", {
      name: "Integration Test Keyboard",
      sku: testSku,
      price: 150000,
      stock: 20,
    });

    assert.equal(response.status, 201);

    const body = await response.json();

    assert.equal(body.status, "success");
    assert.equal(body.data.name, "Integration Test Keyboard");
    assert.equal(body.data.sku, testSku);
    assert.equal(Number(body.data.stock), 20);

    productId = body.data.id;
  });

  // =========================
  // 3. GET ALL PRODUCTS
  // =========================
  await t.test("Get all products", async () => {
    const response = await fetch(`${baseUrl}/products`);

    assert.equal(response.status, 200);

    const body = await response.json();

    assert.equal(body.status, "success");

    assert.ok(body.data.some((product) => product.sku === testSku));
  });

  // =========================
  // 4. GET PRODUCT BY ID
  // =========================
  await t.test("Get product by ID", async () => {
    const response = await fetch(`${baseUrl}/products/${productId}`);

    assert.equal(response.status, 200);

    const body = await response.json();

    assert.equal(body.data.sku, testSku);
  });

  // =========================
  // 5. STOCK ADJUSTMENT IN
  // =========================
  await t.test("Increase product stock", async () => {
    const response = await post(`/products/${productId}/adjustments`, {
      type: "IN",
      quantity: 10,
      note: "Integration test restock",
    });

    assert.equal(response.status, 200);

    const body = await response.json();

    assert.equal(body.status, "success");
    assert.equal(Number(body.data.product.stock), 30);
    assert.equal(body.data.movement.movement_type, "IN");
    assert.equal(Number(body.data.movement.stock_before), 20);
    assert.equal(Number(body.data.movement.stock_after), 30);
  });

  // =========================
  // 6. STOCK ADJUSTMENT OUT
  // =========================
  await t.test("Decrease product stock", async () => {
    const response = await post(`/products/${productId}/adjustments`, {
      type: "OUT",
      quantity: 5,
      note: "Integration test stock out",
    });

    assert.equal(response.status, 200);

    const body = await response.json();

    assert.equal(body.status, "success");
    assert.equal(Number(body.data.product.stock), 25);
    assert.equal(body.data.movement.movement_type, "OUT");
    assert.equal(Number(body.data.movement.stock_before), 30);
    assert.equal(Number(body.data.movement.stock_after), 25);
  });

  // =========================
  // 7. INSUFFICIENT STOCK
  // =========================
  await t.test("Reject adjustment when stock is insufficient", async () => {
    const response = await post(`/products/${productId}/adjustments`, {
      type: "OUT",
      quantity: 999999,
    });

    assert.equal(response.status, 409);

    const body = await response.json();

    assert.equal(body.message, "Insufficient stock");
  });

  // ============================
  // 8. VERIFY STOCK PERSISTENCE
  // ============================
  await t.test(
    "Stock remains unchanged after rejected adjustments",
    async () => {
      const response = await fetch(`${baseUrl}/products/${productId}`);

      const body = await response.json();

      assert.equal(response.status, 200);
      assert.equal(Number(body.data.stock), 25);
    },
  );

  // ============================
  // 9. PRODUCT MOVEMENT HISTORY
  // ============================
  await t.test("Get product movement history", async () => {
    const response = await fetch(`${baseUrl}/products/${productId}/movements`);

    assert.equal(response.status, 200);

    const body = await response.json();

    assert.equal(body.status, "success");
    assert.equal(body.data.length, 2);

    const movementType = body.data.map((movement) => movement.movement_type);

    assert.ok(movementType.includes("IN"));
    assert.ok(movementType.includes("OUT"));
  });

  // ============================
  // 10. INVALID ADJUSTMENT
  // ============================
  await t.test("Reject invalid movement type", async () => {
    const response = await post(`/products/${productId}/adjustments`, {
      type: "INVALID",
      quantity: 10,
    });

    assert.equal(response.status, 400);
  });

  // ============================
  // 11. DUPLICATE SKU
  // ============================
  await t.test("Reject duplicate SKU", async () => {
    const response = await post("/products", {
      name: "Duplicate integration product",
      sku: testSku,
      price: 100000,
      stock: 10,
    });

    assert.equal(response.status, 409);

    const body = await response.json();

    assert.equal(body.message, "Product SKU already exists");
  });

  // ==================================
  // 12. INVALID PRODUCT MOVEMENT ID
  // =================================
  await t.test("Reject invalid product id in movement history", async () => {
    const response = await fetch(`${baseUrl}/products/abc/movements`);

    assert.equal(response.status, 400);
  });

  // =======================
  // 12. PRODUCT NOT FOUND
  // =======================
  await t.test("Return 404 or nonexistent product", async () => {
    const response = await fetch(`${baseUrl}/products/2938175648392`);
    assert.equal(response.status, 404);
  });
});
