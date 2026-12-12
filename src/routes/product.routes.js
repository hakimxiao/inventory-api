import { Router } from "express";
import {
  getAllProducts,
  getProductById,
  createProduct,
  adjustProductStock,
  getProductMovements,
} from "../controllers/product.controller.js";

const router = Router();

router.get("/", getAllProducts);
router.get("/:id", getProductById);

router.post("/", createProduct);
router.post("/:id/adjustments", adjustProductStock);

router.get("/:id/movements", getProductMovements);

export default router;
