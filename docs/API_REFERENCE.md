# API Reference

Base URL for local development:

```text
http://localhost:3000
```

For a home-server request from another device, replace the host with the Ubuntu machine's current LAN address. Do not assume a LAN address is permanent.

All request bodies use JSON and should include:

```http
Content-Type: application/json
```

## Endpoint summary

| Method | Path | Success status | Purpose |
|---|---|---:|---|
| `GET` | `/health` | 200 | API and database health check |
| `POST` | `/products` | 201 | Create a product |
| `GET` | `/products` | 200 | List all products |
| `GET` | `/products/:id` | 200 | Get a product by ID |
| `POST` | `/products/:id/adjustments` | 200 | Increase or decrease stock |
| `GET` | `/products/:id/movements` | 200 | Get stock-movement history |

## 1. Health check

```http
GET /health
```

Example:

```bash
curl -i http://localhost:3000/health
```

Success response (`200`):

```json
{
  "status": "ok",
  "database": "connected"
}
```

When the database cannot be reached, the endpoint returns `503` with `status: "error"` and `database: "disconnected"`.

## 2. Create product

```http
POST /products
```

Request body:

```json
{
  "name": "Mechanical Keyboard",
  "sku": "KB-MECH-001",
  "price": 150000,
  "stock": 20
}
```

Validation rules:

- `name`: required string, 1–150 characters after trimming.
- `sku`: required string, maximum 50 characters; the service trims and converts it to uppercase.
- `price`: required non-negative finite JSON number.
- `stock`: required non-negative integer.
- `sku` must be unique.

Success response (`201`, representative):

```json
{
  "status": "success",
  "message": "Product created successfully",
  "data": {
    "id": "1",
    "name": "Mechanical Keyboard",
    "sku": "KB-MECH-001",
    "price": "150000.00",
    "stock": 20,
    "created_at": "2026-01-01T10:00:00.000Z",
    "updated_at": "2026-01-01T10:00:00.000Z"
  }
}
```

The `price` field is shown as a string because PostgreSQL `NUMERIC` values are commonly returned by `pg` as strings to avoid floating-point precision loss. The sample ID and timestamps are illustrative.

Example:

```bash
curl -i -X POST http://localhost:3000/products \
  -H "Content-Type: application/json" \
  -d '{"name":"Mechanical Keyboard","sku":"KB-MECH-001","price":150000,"stock":20}'
```

## 3. List products

```http
GET /products
```

Example:

```bash
curl -i http://localhost:3000/products
```

Success response (`200`):

```json
{
  "status": "success",
  "data": [
    {
      "id": "1",
      "name": "Mechanical Keyboard",
      "sku": "KB-MECH-001",
      "price": "150000.00",
      "stock": 20,
      "created_at": "2026-01-01T10:00:00.000Z",
      "updated_at": "2026-01-01T10:00:00.000Z"
    }
  ]
}
```

## 4. Get product by ID

```http
GET /products/:id
```

Example:

```bash
curl -i http://localhost:3000/products/1
```

Success response (`200`):

```json
{
  "status": "success",
  "data": {
    "id": "1",
    "name": "Mechanical Keyboard",
    "sku": "KB-MECH-001",
    "price": "150000.00",
    "stock": 20,
    "created_at": "2026-01-01T10:00:00.000Z",
    "updated_at": "2026-01-01T10:00:00.000Z"
  }
}
```

A product that does not exist returns `404`.

## 5. Adjust product stock

```http
POST /products/:id/adjustments
```

Stock-in request:

```json
{
  "type": "IN",
  "quantity": 5,
  "note": "Received new stock"
}
```

Stock-out request:

```json
{
  "type": "OUT",
  "quantity": 2,
  "note": "Issued to branch"
}
```

Validation rules:

- `type` must be `IN` or `OUT`.
- `quantity` must be a positive integer.
- `note` is optional; when supplied it must be a string of at most 255 characters.
- A stock-out operation cannot reduce stock below zero.

Example:

```bash
curl -i -X POST http://localhost:3000/products/1/adjustments \
  -H "Content-Type: application/json" \
  -d '{"type":"IN","quantity":5,"note":"Received new stock"}'
```

Success response (`200`, representative):

```json
{
  "status": "success",
  "message": "Product stock adjusted successfully",
  "data": {
    "product": {
      "id": "1",
      "name": "Mechanical Keyboard",
      "sku": "KB-MECH-001",
      "price": "150000.00",
      "stock": 25
    },
    "movement": {
      "id": "10",
      "product_id": "1",
      "movement_type": "IN",
      "quantity": 5,
      "stock_before": 20,
      "stock_after": 25,
      "note": "Received new stock",
      "created_at": "2026-01-01T10:05:00.000Z"
    }
  }
}
```

The update and movement insert are executed within one database transaction. If validation or a database operation fails, the transaction is rolled back.

## 6. Get stock-movement history

```http
GET /products/:id/movements
```

Example:

```bash
curl -i http://localhost:3000/products/1/movements
```

Success response (`200`, representative):

```json
{
  "status": "success",
  "data": [
    {
      "product_id": "1",
      "movement_type": "IN",
      "quantity": 5,
      "stock_before": 20,
      "stock_after": 25,
      "note": "Received new stock",
      "created_at": "2026-01-01T10:05:00.000Z"
    }
  ]
}
```

The history endpoint returns the movement fields selected by the repository, ordered from newest to oldest.

## Error responses

Errors use this general response shape:

```json
{
  "status": "error",
  "message": "Error description"
}
```

| HTTP status | Meaning | Examples |
|---:|---|---|
| 400 | Invalid request data | Missing name/SKU, negative price, invalid movement type, non-positive quantity, invalid movement-history ID |
| 404 | Resource or route not found | Product does not exist; unknown route |
| 409 | Conflict with current state | Duplicate SKU; insufficient stock |
| 500 | Unexpected server error | Unhandled application/database error |
| 503 | Dependency unavailable | Health check cannot connect to PostgreSQL |

## Current API scope

This API currently does not include authentication, authorization, pagination, filtering, or rate limiting. It is a learning project and should not be exposed directly to the public internet without additional security and operational controls.
