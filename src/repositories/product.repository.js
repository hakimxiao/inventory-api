import { pool } from "../config/database.js";

export async function findAll() {
  const query = `
        SELECT
            id,
            name,
            sku,
            price,
            stock,
            created_at,
            updated_at
        FROM products
        ORDER BY id ASC
    `;

  const result = await pool.query(query);

  return result.rows;
}

export async function findById(id) {
  const query = `
        SELECT 
            id,
            name,
            sku,
            price,
            stock,
            created_at,
            updated_at
        FROM products
        WHERE id = $1
    `;

  const result = await pool.query(query, [id]);

  return result.rows[0] ?? null;
}
