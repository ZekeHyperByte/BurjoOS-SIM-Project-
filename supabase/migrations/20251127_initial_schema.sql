-- BurjoSmart Initial Database Schema
-- Created: 2025-11-27

-- Enable UUID extension
CREATE EXTENSION IF NOT EXISTS "uuid-ossp";

-- ============================================================================
-- TABLES
-- ============================================================================

-- 1. Tables (Meja) - ID akan digunakan sebagai QR code identifier
CREATE TABLE tables (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  table_number TEXT NOT NULL UNIQUE,
  status TEXT NOT NULL CHECK (status IN ('available', 'occupied')),
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- 2. Menu Items
CREATE TABLE menu_items (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  name TEXT NOT NULL,
  price INTEGER NOT NULL CHECK (price >= 0),
  category TEXT NOT NULL CHECK (category IN ('makanan', 'minuman')),
  is_available BOOLEAN NOT NULL DEFAULT true,
  image_url TEXT,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- 3. Orders
CREATE TABLE orders (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  order_code TEXT NOT NULL UNIQUE,
  table_id UUID NOT NULL REFERENCES tables(id) ON DELETE RESTRICT,
  customer_name TEXT NOT NULL,
  status TEXT NOT NULL CHECK (status IN ('waiting_payment', 'paid', 'cooking', 'served', 'completed')),
  payment_status TEXT NOT NULL CHECK (payment_status IN ('pending', 'completed')),
  payment_method TEXT CHECK (payment_method IN ('cash', 'online')),
  payment_proof_url TEXT,
  total_amount INTEGER NOT NULL CHECK (total_amount >= 0),
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  paid_at TIMESTAMPTZ
);

-- 4. Order Details - dengan snapshot untuk historical data
CREATE TABLE order_details (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  order_id UUID NOT NULL REFERENCES orders(id) ON DELETE CASCADE,
  menu_item_id UUID NOT NULL REFERENCES menu_items(id) ON DELETE RESTRICT,
  menu_item_name TEXT NOT NULL,
  menu_item_price INTEGER NOT NULL CHECK (menu_item_price >= 0),
  quantity INTEGER NOT NULL CHECK (quantity > 0)
);

-- 5. Order History - untuk audit trail dan table moves
CREATE TABLE order_history (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  order_id UUID NOT NULL REFERENCES orders(id) ON DELETE CASCADE,
  action TEXT NOT NULL CHECK (action IN ('created', 'table_moved', 'payment_completed', 'status_changed')),
  old_value TEXT,
  new_value TEXT,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- ============================================================================
-- INDEXES untuk performa
-- ============================================================================

-- Index untuk pencarian order berdasarkan kode
CREATE INDEX idx_orders_order_code ON orders(order_code);

-- Index untuk filter order berdasarkan status
CREATE INDEX idx_orders_status ON orders(status);

-- Index untuk filter order berdasarkan table
CREATE INDEX idx_orders_table_id ON orders(table_id);

-- Index untuk order details
CREATE INDEX idx_order_details_order_id ON order_details(order_id);

-- Index untuk order history
CREATE INDEX idx_order_history_order_id ON order_history(order_id);

-- Index untuk menu category filter
CREATE INDEX idx_menu_items_category ON menu_items(category);

-- ============================================================================
-- TRIGGERS untuk auto-update timestamp
-- ============================================================================

-- Function untuk update timestamp
CREATE OR REPLACE FUNCTION update_updated_at_column()
RETURNS TRIGGER AS $$
BEGIN
  NEW.updated_at = NOW();
  RETURN NEW;
END;
$$ LANGUAGE plpgsql;

-- Trigger untuk menu_items
CREATE TRIGGER update_menu_items_updated_at
  BEFORE UPDATE ON menu_items
  FOR EACH ROW
  EXECUTE FUNCTION update_updated_at_column();

-- Trigger untuk orders
CREATE TRIGGER update_orders_updated_at
  BEFORE UPDATE ON orders
  FOR EACH ROW
  EXECUTE FUNCTION update_updated_at_column();

-- ============================================================================
-- SAMPLE DATA untuk testing
-- ============================================================================

-- Insert sample tables
INSERT INTO tables (table_number, status) VALUES
  ('M01', 'available'),
  ('M02', 'available'),
  ('M03', 'available'),
  ('M04', 'available'),
  ('M05', 'available'),
  ('M06', 'available'),
  ('M07', 'available'),
  ('M08', 'available'),
  ('M09', 'available'),
  ('M10', 'available');

-- Insert sample menu items (Makanan)
INSERT INTO menu_items (name, price, category, is_available) VALUES
  ('Nasi Goreng Special', 18000, 'makanan', true),
  ('Mie Goreng', 15000, 'makanan', true),
  ('Nasi Ayam Geprek', 20000, 'makanan', true),
  ('Nasi Ayam Bakar', 22000, 'makanan', true),
  ('Mie Ayam', 15000, 'makanan', true),
  ('Bakso', 12000, 'makanan', true),
  ('Soto Ayam', 15000, 'makanan', true),
  ('Nasi Rawon', 18000, 'makanan', true),
  ('Capcay', 16000, 'makanan', true),
  ('Nasi Telur Dadar', 10000, 'makanan', true);

-- Insert sample menu items (Minuman)
INSERT INTO menu_items (name, price, category, is_available) VALUES
  ('Es Teh Manis', 5000, 'minuman', true),
  ('Es Jeruk', 7000, 'minuman', true),
  ('Teh Hangat', 3000, 'minuman', true),
  ('Kopi Hitam', 5000, 'minuman', true),
  ('Es Kelapa Muda', 10000, 'minuman', true),
  ('Jus Alpukat', 12000, 'minuman', true),
  ('Jus Mangga', 12000, 'minuman', true),
  ('Air Mineral', 3000, 'minuman', true),
  ('Es Cappuccino', 12000, 'minuman', true),
  ('Milkshake Coklat', 15000, 'minuman', true);

-- ============================================================================
-- COMMENTS untuk dokumentasi
-- ============================================================================

COMMENT ON TABLE tables IS 'Meja restoran - ID digunakan sebagai QR code identifier';
COMMENT ON TABLE menu_items IS 'Daftar menu makanan dan minuman';
COMMENT ON TABLE orders IS 'Order dari customer';
COMMENT ON TABLE order_details IS 'Detail item dalam order - menggunakan snapshot untuk historical accuracy';
COMMENT ON TABLE order_history IS 'Audit trail untuk semua perubahan order';

COMMENT ON COLUMN orders.order_code IS '6-digit alphanumeric code untuk customer (format: ABC123)';
COMMENT ON COLUMN orders.status IS 'Status: waiting_payment | paid | cooking | served | completed';
COMMENT ON COLUMN orders.payment_status IS 'Status pembayaran: pending | completed';
COMMENT ON COLUMN order_details.menu_item_name IS 'Snapshot nama menu saat order dibuat';
COMMENT ON COLUMN order_details.menu_item_price IS 'Snapshot harga saat order dibuat';
