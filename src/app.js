import express from "express";
import { pool } from "./config/database.js";

import productRoutes from "./routes/product.routes.js";

const app = express();

app.disable("x-powered-by");

app.use(express.json({ limit: "10kb" }));

app.get("/health", async (_, res) => {
  try {
    await pool.query("SELECT 1");

    return res.status(200).json({
      status: "ok",
      database: "connected",
    });
  } catch (error) {
    console.log("Health check failed:", error.message);

    return res.status(503).json({
      status: "error",
      database: "disconnected",
    });
  }
});

app.use("/products", productRoutes);

app.use((req, res) => {
  return res.status(404).json({
    status: "error",
    message: "Route not found",
  });
});

app.use((err, req, res, next) => {
  if (res.headersSent) {
    return next(err);
  }

  const statusCode =
    Number.isInteger(err.status) && err.status >= 400 && err.status < 600
      ? err.status
      : 500;

  const message = statusCode >= 500 ? "Internal server error" : err.message;

  console.error("Application error:", err);

  return res.status(statusCode).json({
    status: "error",
    message,
  });
});

export default app;
