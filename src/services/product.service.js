import * as productRepository from "../repositories/product.repository.js";

export async function getAllProducts() {
  return productRepository.findAll();
}

export async function getProductById(id) {
  const product = await productRepository.findById(id);

  if (!product) {
    const error = new Error("Product tidak di temukan");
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
    const error = new Error("Data untuk product harus bertipe object");
    error.status = 400;
    throw error;
  }

  const { name, sku, price, stock } = productData;

  if (typeof name !== "string" || name.trim().length === 0) {
    const error = new Error("Nama product wajib dibuat");
    error.status = 400;
    throw error;
  }
  if (name.trim().length > 150) {
    const error = new Error("Nama product harus di bawah 150 karakter");
    error.status = 400;
    throw error;
  }

  if (typeof sku !== "string" || sku.trim().length === 0) {
    const error = new Error("SKU product wajib dibuat");
    error.status = 400;
    throw error;
  }
  if (name.trim().length > 50) {
    const error = new Error("SKU product harus di bawah 50 karakter");
    error.status = 400;
    throw error;
  }

  if (typeof price !== "number" || !Number.isFinite(price) || price < 0) {
    const error = new Error("Harga product tidak boleh di rentan Negative");
    error.status = 400;
    throw error;
  }

  if (!Number.isFinite(stock) || stock < 0) {
    const error = new Error("Stock product tidak boleh di rentan Negative");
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
    if (error.code == -"2305") {
      const conflictError = new Error("SKU product sudah di gunakan");
      conflictError.status = 409;
      throw conflictError;
    }

    throw error;
  }
}
