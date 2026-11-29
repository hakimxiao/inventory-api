import "dotenv/config";
import app from "./app.js";
import { pool } from "./config/database.js";

const PORT = Number(process.env.PORT) || 3000;

const server = app.listen(PORT, () => {
  console.log(`Inventory API sedang berjalan di port ${PORT}`);
});

let isShuttingDown = false;

async function shutdown(signal) {
  if (isShuttingDown) {
    return;
  }

  isShuttingDown = true;

  console.log(`${signal} diterima. Shutting down...`);

  server.close(async (error) => {
    if (error) {
      console.log(`HTTP Server gagal dishutdown kan: ${error}`);
      process.exitCode = 1;
    }

    try {
      await pool.end();

      console.log("Database connection pool ditutup.");
    } catch (poolError) {
      console.log("Gagal menshutdown kan Database pool:", poolError);
      process.exitCode = 1;
    }
  });
}

// Ctrl + C
process.on("SIGINT", () => {
  void shutdown("SIGINT");
});

process.on("SIGTERM", () => {
  void shutdown("SIGTERM");
});
