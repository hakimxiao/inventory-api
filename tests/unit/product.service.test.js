import { test } from "node:test";
import assert from "node:assert/strict";

import {
  adjustProductStock,
  createProduct,
  getProductMovements,
} from "../../src/services/product.service.js";

// ===================================
// CREATE PRODUCT VALIDATION
// ===================================
test("Create product rejects invalid data", async () => {
  await assert.rejects(
    () => createProduct(null),
    (error) => error.status === 400,
  );
});

test("Create product requires a name", async () => {
  await assert.rejects(
    () =>
      createProduct({
        sku: "TEST-001",
        price: 10000,
        stock: 10,
      }),
    (error) => error.status === 400,
  );
});

test("Create product requires an SKU", async () => {
  await assert.rejects(
    () =>
      createProduct({
        name: "Test product",
        price: 10000,
        stock: 10,
      }),
    (error) => error.status === 400,
  );
});

test("Create product rejects negative price", async () => {
  await assert.rejects(
    () =>
      createProduct({
        name: "Test product",
        sku: "TEST-002",
        price: -1000,
        stock: 10,
      }),
    (error) => error.status === 400,
  );
});

test("Create product rejects negative stock", async () => {
  await assert.rejects(
    () =>
      createProduct({
        name: "Test product",
        sku: "TEST-003",
        price: 10000,
        stock: -5,
      }),
    (error) => error.status === 400,
  );
});

// ===================================
// STOCK ADJUSTMENT VALIDATOR
// ===================================
test("Stock adjustment rejects invalid movement type", async () => {
  await assert.rejects(
    () =>
      adjustProductStock(1, {
        type: "INVALID",
        quantity: 5,
      }),
    (error) => error.status === 400,
  );
});

test("Stock adjustment rejects zero quantity", async () => {
  await assert.rejects(
    () =>
      adjustProductStock(1, {
        type: "IN",
        quantity: 0,
      }),
    (error) => error.status === 400,
  );
});

test("Stock adjustment rejects negative quantity", async () => {
  await assert.rejects(
    () =>
      adjustProductStock(1, {
        type: "OUT",
        quantity: -5,
      }),
    (error) => error.status === 400,
  );
});

test("Stock adjustment rejects invalid product ID", async () => {
  await assert.rejects(
    () =>
      adjustProductStock("ABC", {
        type: "IN",
        quantity: 5,
      }),
    (error) => error.status === 400,
  );
});

// ===================================
// PRODUCT MOVEMET VALIDATOR
// ===================================
test("Product movements rejects invalid product ID", async () => {
  await assert.rejects(
    () => getProductMovements("ABC"),
    (error) => error.status === 400,
  );
});
