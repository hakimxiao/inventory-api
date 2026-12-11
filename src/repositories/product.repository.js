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

export async function adjustStock(
  productId,
  movementType,
  quantity,
  note = null,
) {
  const client = await pool.connect();

  try {
    await client.query("BEGIN");

    const productResult = await client.query(
      `SELECT id, name, sku, stock 
       FROM products
       WHERE id = $1
       FOR UPDATE`,
      [productId],
    );

    if (productResult.rowCount === 0) {
      const error = new Error("Product not found");
      error.code = "PRODUCT_NOT_FOUND";
      throw error;
    }

    const product = productResult.rows[0];
    const stockBefore = product.stock;

    const stockAfter =
      movementType === "IN" ? stockBefore + quantity : stockBefore - quantity;

    if (stockAfter < 0) {
      const error = new Error("Insufficient stock");
      error.code = "INSUFFICIENT_STOCK";
      throw error;
    }

    const updatedProduct = await client.query(
      `UPDATE products 
       SET stock = $1,
        updated_at = CURRENT_TIMESTAMP
       WHERE id = $2
       RETURNING id, name, sku, price, stock, created_at, updated_at`,
      [stockAfter, productId],
    );

    const movementResult = await client.query(
      `INSERT INTO stock_movements
       (product_id, movement_type, quantity, stock_before, stock_after, note)
       VALUES ($1, $2, $3, $4, $5, $6)
       RETURNING *`,
      [productId, movementType, quantity, stockBefore, stockAfter, note],
    );

    await client.query("COMMIT");

    return {
      product: updatedProduct.rows[0],
      movement: movementResult.rows[0],
    };
  } catch (error) {
    await client.query("ROLLBACK");
    throw error;
  } finally {
    client.release();
  }
}

export async function findMovementByProductId(productId) {
  const query = `
    SELECT
     product_id,
     movement_type,
     quantity,
     stock_before,
     stock_after,
     note,
     created_at
    FROM stock_movements
    WHERE product_id = $1
    ORDER BY created_at DESC
  `;

  const result = await pool.query(query, [productId]);

  return result.rows;
}
