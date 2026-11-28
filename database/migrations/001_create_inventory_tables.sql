
-- =====================================================
-- MIGRATION: 001_create_inventory_tables
-- PURPOSE: Membuat struktur database Inventory API
-- =====================================================

BEGIN;

-- =====================================================
-- 1. MIGRATION TRACKING
-- =====================================================

-- Tabel ini mencatat migration yang sudah diterapkan.
CREATE TABLE IF NOT EXISTS schema_migrations (
    version VARCHAR(255) PRIMARY KEY,
    applied_at TIMESTAMPTZ NOT NULL DEFAULT CURRENT_TIMESTAMP
);

-- =====================================================
-- 2. PRODUCTS TABLE
-- =====================================================

CREATE TABLE IF NOT EXISTS products (
    id BIGINT GENERATED ALWAYS AS IDENTITY PRIMARY KEY,

    name VARCHAR(150) NOT NULL,

    sku VARCHAR(50) NOT NULL UNIQUE,

    price NUMERIC(12, 2) NOT NULL CHECK (price >= 0),

    stock INTEGER NOT NULL DEFAULT 0 CHECK (stock >= 0),

    created_at TIMESTAMPTZ NOT NULL DEFAULT CURRENT_TIMESTAMP,

    updated_at TIMESTAMPTZ NOT NULL DEFAULT CURRENT_TIMESTAMP
);

-- =====================================================
-- 3. STOCK MOVEMENTS TABLE
-- =====================================================

CREATE TABLE IF NOT EXISTS stock_movements (
    id BIGINT GENERATED ALWAYS AS IDENTITY PRIMARY KEY,

    product_id BIGINT NOT NULL
        REFERENCES products(id)
        ON DELETE RESTRICT,

    movement_type VARCHAR(10) NOT NULL
        CHECK (movement_type IN ('IN', 'OUT')),

    quantity INTEGER NOT NULL CHECK (quantity > 0),

    stock_before INTEGER NOT NULL CHECK (stock_before >= 0),

    stock_after INTEGER NOT NULL CHECK (stock_after >= 0),

    note VARCHAR(255),

    created_at TIMESTAMPTZ NOT NULL DEFAULT CURRENT_TIMESTAMP,

    -- Memastikan perubahan stok sesuai dengan jenis pergerakannya.
    CONSTRAINT valid_stock_movement CHECK (
        (
            movement_type = 'IN'
            AND stock_after = stock_before + quantity
        )
        OR
        (
            movement_type = 'OUT'
            AND stock_after = stock_before - quantity
        )
    )
);

-- =====================================================
-- 4. INDEX
-- =====================================================

-- Mempercepat pencarian riwayat stok berdasarkan produk
-- dan mengurutkannya berdasarkan waktu terbaru.
CREATE INDEX IF NOT EXISTS idx_stock_movements_product_created
ON stock_movements (product_id, created_at DESC);

-- =====================================================
-- 5. RECORD MIGRATION
-- =====================================================

INSERT INTO schema_migrations (version)
VALUES ('001_create_inventory_tables')
ON CONFLICT (version) DO NOTHING;

COMMIT;

