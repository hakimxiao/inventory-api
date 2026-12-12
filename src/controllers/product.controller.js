import * as productService from "../services/product.service.js";

export async function getAllProducts(_, res) {
  const products = await productService.getAllProducts();

  return res.status(200).json({
    status: "success",
    data: products,
  });
}

export async function getProductById(req, res) {
  const { id } = req.params;

  const product = await productService.getProductById(id);

  return res.status(200).json({
    status: "success",
    data: product,
  });
}

export async function createProduct(req, res) {
  const product = await productService.createProduct(req.body);

  return res.status(201).json({
    status: "success",
    message: "Product created successfully",
    data: product,
  });
}

export async function adjustProductStock(req, res) {
  const { id } = req.params;

  const result = await productService.adjustProductStock(id, req.body);

  return res.status(200).json({
    status: "success",
    message: "Product stock adjusted successfully",
    data: result,
  });
}

export async function getProductMovements(req, res) {
  const { id } = req.params;

  const movements = await productService.getProductMovements(id);

  return res.status(200).json({
    status: "success",
    data: movements,
  });
}
