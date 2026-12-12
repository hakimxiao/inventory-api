import { test } from "node:test";
import assert from "node:assert/strict";
import { pool } from "../../src/config/database.js";
import {
  adjustStock,
  create,
  findAll,
  findById,
  findMovementByProductId,
} from "../../src/repositories/product.repository.js";

// ===================================
// PRODUCT QUERY TEST
// ===================================
test("findAll return all products", async (t) => {
  const products = [
    { id: "1", name: "Keyboard", sku: "KB-001" },
    { id: "2", name: "Mouse", sku: "KB-002" },
  ];

  t.mock.method(pool, "query", async () => ({
    rows: products,
  }));

  const result = await findAll();

  assert.deepEqual(result, products);
});

test("findById returns the requested product", async (t) => {
  const product = {
    id: "1",
    name: "Keyboard",
    sku: "KB-001",
  };

  let receivedValues;

  t.mock.method(pool, "query", async (query, values) => {
    receivedValues = values;
    return { rows: [product] };
  });

  const result = await findById(1);

  assert.deepEqual(result, product);
  assert.deepEqual(receivedValues, [1]);
});

test("create inserts a product and returns its data", async (t) => {
  const product = {
    id: "10",
    name: "Test Keyboard",
    sku: "TEST-KB-001",
    price: "150000.00",
    stock: 10,
  };

  let receivedValues;

  t.mock.method(pool, "query", async (query, values) => {
    receivedValues = values;
    return { rows: [product] };
  });

  const result = await create({
    name: "Test Keyboard",
    sku: "TEST-KB-001",
    price: 150000,
    stock: 10,
  });

  assert.deepEqual(result, product);
  assert.deepEqual(receivedValues, [
    "Test Keyboard",
    "TEST-KB-001",
    150000,
    10,
  ]);
});

test("findMovementsByProductId returns stock history", async (t) => {
  const movements = [
    {
      product_id: "1",
      movement_type: "IN",
      quantity: 10,
      stock_before: 10,
      stock_after: 20,
    },
  ];

  let recievedValues;

  t.mock.method(pool, "query", async (query, values) => {
    recievedValues = values;
    return { rows: movements };
  });

  const result = await findMovementByProductId(1);

  assert.deepEqual(result, movements);
  assert.deepEqual(recievedValues, [1]);
});

// ===================================
// STOCK TRANSACTION TEST HELPER
// ===================================
function createFakeClient({
  stock = 10,
  productExists = true,
  failOnInsert = false,
} = {}) {
  const calls = [];
  let released = false;

  const client = {
    async query(sql, values) {
      const normalized = sql.replace(/\s+/g, " ").trim();

      calls.push(normalized);

      if (normalized === "BEGIN") {
        return { rows: [] };
      }

      if (normalized.startsWith("SELECT id, name, sku, stock")) {
        return {
          rowCount: productExists ? 1 : 0,
          rows: productExists
            ? [
                {
                  id: "1",
                  name: "Test Product",
                  sku: "TEST-001",
                  stock,
                },
              ]
            : [],
        };
      }

      if (normalized.startsWith("UPDATE products")) {
        return {
          rows: [
            {
              id: "id",
              name: "Test Product",
              sku: "TEST-001",
              price: 10000.0,
              stock: values[0],
            },
          ],
        };
      }

      if (normalized.startsWith("INSERT INTO stock_movements")) {
        if (failOnInsert) {
          throw new Error("Simulated insert failure");
        }

        return {
          rows: [
            {
              product_id: values[0],
              movement_type: values[1],
              quantity: values[2],
              stock_before: values[3],
              stock_after: values[4],
              note: values[5],
            },
          ],
        };
      }

      if (normalized === "COMMIT" || normalized === "ROLLBACK") {
        return { rows: [] };
      }

      throw new Error(`Unexpected SQL: ${normalized}`);
    },

    release() {
      released = true;
    },
  };

  return {
    client,
    calls,
    isReleased: () => released,
  };
}

// ===================================
// STOCK TRANSACTION TEST
// ===================================
test("adjustStock commits a successful transaction", async (t) => {
  const fake = createFakeClient({
    stock: 10,
  });

  t.mock.method(pool, "connect", async () => fake.client);

  const result = await adjustStock(1, "IN", 5, "Unit test restock");

  assert.equal(result.product.stock, 15);
  assert.equal(result.movement.movement_type, "IN");
  assert.equal(result.movement.stock_before, 10);
  assert.equal(result.movement.stock_after, 15);

  assert.deepEqual(
    fake.calls.map((query) => query.split(" ")[0]),
    ["BEGIN", "SELECT", "UPDATE", "INSERT", "COMMIT"],
  );

  assert.equal(fake.isReleased(), true);
});

test("adjustStock rolls back when stock is insufficient", async (t) => {
  const fake = createFakeClient({
    stock: 5,
  });

  t.mock.method(pool, "connect", async () => fake.client);

  await assert.rejects(
    () => adjustStock(1, "OUT", 10),
    (error) => error.code === "INSUFFICIENT_STOCK",
  );

  assert.equal(fake.calls.includes("ROLLBACK"), true);

  assert.equal(
    fake.calls.some((query) => query.startsWith("UPDATE products")),
    false,
  );

  assert.equal(fake.calls.includes("COMMIT"), false);
  assert.equal(fake.isReleased(), true);
});

test("adjustStock rolls back when product does not exist", async (t) => {
  const fake = createFakeClient({
    productExists: false,
  });

  t.mock.method(pool, "connect", async () => fake.client);

  await assert.rejects(
    () => adjustStock(999999, "IN", 5),
    (error) => error.code === "PRODUCT_NOT_FOUND",
  );

  assert.equal(fake.calls.includes("ROLLBACK"), true);
  assert.equal(fake.calls.includes("COMMIT"), false);
  assert.equal(fake.isReleased(), true);
});

test("adjustStock rolls back when movement insertion fails", async (t) => {
  const fake = createFakeClient({
    stock: 10,
    failOnInsert: true,
  });

  t.mock.method(pool, "connect", async () => fake.client);

  await assert.rejects(
    () => adjustStock(1, "IN", 5),
    /Simulated insert failure/,
  );

  assert.equal(fake.calls.includes("ROLLBACK"), true);
  assert.equal(fake.calls.includes("COMMIT"), false);
  assert.equal(fake.isReleased(), true);
});
