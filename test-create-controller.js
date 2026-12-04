import assert from "node:assert/strict";
import { createProduct } from "./src/controllers/product.controller.js";
import { pool } from "./src/config/database.js";

let createProductId;

const req = {
  body: {
    name: "Controller Test Product",
    sku: `CTRL-${Date.now()}`,
    price: 150000,
    stock: 10,
  },
};

const res = {
  statusCode: null,
  body: null,

  status(code) {
    this.statusCode = code;
    return this;
  },

  json(data) {
    this.body = data;
    return this;
  },
};

try {
  await createProduct(req, res);

  assert.equal(res.statusCode, 201);
  assert.equal(res.body.status, "success");
  assert.equal(res.body.message, "Product created successfully");
  assert.equal(res.body.data.name, req.body.name);
  assert.equal(res.body.data.stock, req.body.stock);

  createProductId = res.body.data.id;

  const result = await pool.query("SELECT id FROM products WHERE id = $1", [
    createProductId,
  ]);

  assert.equal(result.rowCount, 1);

  console.log("PASS: Controller returns HTTP 201.");
  console.log("PASS: Response structure is correct.");
  console.log("PASS: Product is persisted in PostgreSQL.");
} catch (error) {
  console.error("TEST FAILED:", error);
  process.exitCode = 1;
} finally {
  if (createProductId) {
    await pool.query("DELETE FROM products WHERE id = $1", [createProductId]);
    console.log("Test product cleaned up.");
  }

  await pool.end();
}
