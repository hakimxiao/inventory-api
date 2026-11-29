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

export async function create(productData) {
  const { name, sku, price, stock } = productData;

  const query = `
    INSERT INTO products (
      name,
      sku,
      price,
      stock
    )
    VALUES ($1, $2, $3, $4)
    RETURNING
      id,
      name,
      sku,
      price,
      stock,
      created_at,
      updated_at
  `;

  const values = [name, sku, price, stock];

  const result = await pool.query(query, values);

  return result.rows[0];
}
