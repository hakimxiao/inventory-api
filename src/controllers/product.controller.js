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
