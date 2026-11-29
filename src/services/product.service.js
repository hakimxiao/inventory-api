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
