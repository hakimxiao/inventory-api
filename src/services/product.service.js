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
