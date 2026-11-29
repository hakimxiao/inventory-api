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
      database: "Berhasil terhubung",
    });
  } catch (error) {
    console.log("Pengujian kesehatan server gagal:", error.message);

    return res.status(503).json({
      status: "error",
      database: "Tidak terhubung",
    });
  }
});

app.use("/products", productRoutes);

app.use((_, res) => {
  return res.status(404).json({
    status: "error",
    message: "Route tidak di temukan",
  });
});

app.use((err, _, res, next) => {
  if (res.headersSent) {
    return next(err);
  }

  const statusCode =
    Number.isInteger(err.status) && err.status >= 400 && err.status < 600
      ? err.status
      : 500;

  const message =
    statusCode >= 500 ? "Server internal sedang error" : err.message;

  console.error("Aplikasi error:", err);

  return res.status(statusCode).json({
    status: "error",
    message,
  });
});

export default app;
