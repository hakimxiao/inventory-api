import { Router } from "express";
import {
  getAllProducts,
  getProductById,
  createProduct,
  adjustProductStock,
} from "../controllers/product.controller.js";

const router = Router();

router.get("/", getAllProducts);
router.get("/:id", getProductById);

router.post("/", createProduct);
router.post("/:id/adjustments", adjustProductStock);

export default router;
