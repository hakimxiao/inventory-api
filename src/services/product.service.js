import * as productRepository from "../repositories/product.repository.js";

export async function getAllProducts() {
  return productRepository.findAll();
}

export async function getProductById(id) {
  const product = await productRepository.findById(id);

  if (!product) {
    const error = new Error("Product not found");
    error.status = 404;

    throw error;
  }

  return product;
}

export async function createProduct(productData) {
  if (
    !productData ||
    typeof productData !== "object" ||
    Array.isArray(productData)
  ) {
    const error = new Error("Product data must be an object");
    error.status = 400;
    throw error;
  }

  const { name, sku, price, stock } = productData;

  if (typeof name !== "string" || name.trim().length === 0) {
    const error = new Error("Product name is required");
    error.status = 400;
    throw error;
  }

  if (name.trim().length > 150) {
    const error = new Error("Product name must not exceed 150 characters");
    error.status = 400;
    throw error;
  }

  if (typeof sku !== "string" || sku.trim().length === 0) {
    const error = new Error("Product SKU is required");
    error.status = 400;
    throw error;
  }

  if (sku.trim().length > 50) {
    const error = new Error("Product SKU must not exceed 50 characters");
    error.status = 400;
    throw error;
  }

  if (typeof price !== "number" || !Number.isFinite(price) || price < 0) {
    const error = new Error("Product price must be a non-negative number");
    error.status = 400;
    throw error;
  }

  if (!Number.isInteger(stock) || stock < 0) {
    const error = new Error("Product stock must be a non-negative integer");
    error.status = 400;
    throw error;
  }

  try {
    return await productRepository.create({
      name: name.trim(),
      sku: sku.trim().toUpperCase(),
      price,
      stock,
    });
  } catch (error) {
    if (error.code === "23505") {
      const conflictError = new Error("Product SKU already exists");
      conflictError.status = 409;
      throw conflictError;
    }

    throw error;
  }
}

export async function adjustProductStock(productId, adjustmentData) {
  if (
    !adjustmentData ||
    typeof adjustmentData !== "object" ||
    Array.isArray(adjustmentData)
  ) {
    const error = new Error("Adjustment data must be an object");
    error.status = 400;
    throw error;
  }

  const { type, quantity, note = null } = adjustmentData;

  if (!["IN", "OUT"].includes(type)) {
    const error = new Error("Movement type must be IN or OUT");
    error.status = 400;
    throw error;
  }

  if (!Number.isInteger(quantity) || quantity <= 0) {
    const error = new Error("Quantity must be a positive integer");
    error.status = 400;
    throw error;
  }

  if (note !== null && (typeof note !== "string" || note.length > 255)) {
    const error = new Error(
      "Note must be a string with a maximum of 255 characters",
    );
    error.status = 400;
    throw error;
  }

  if (!/^[1-9]\d*$/.test(String(productId))) {
    const error = new Error("Invalid product ID");
    error.status = 400;
    throw error;
  }

  try {
    return await productRepository.adjustStock(
      productId,
      type,
      quantity,
      note?.trim() || null,
    );
  } catch (error) {
    if (error.code === "PRODUCT_NOT_FOUND") {
      const notFoundError = new Error("Product not found");
      notFoundError.status = 404;
      throw notFoundError;
    }

    if (error.code === "INSUFFICIENT_STOCK") {
      const stockError = new Error("Insufficient stock");
      stockError.status = 409;
      throw stockError;
    }

    return error;
  }
}

export async function getProductMovements(productId) {
  if (!/^[1-9]\d*$/.test(String(productId))) {
    const error = new Error("Invalid product ID");
    error.status = 400;
    throw error;
  }

  const product = await productRepository.findById(productId);
  if (!product) {
    const error = new Error("Product not found");
    error.status = 404;
    throw error;
  }

  return await productRepository.findMovementByProductId(productId);
}
