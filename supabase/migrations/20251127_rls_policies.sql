-- BurjoSmart Row Level Security (RLS) Policies
-- Created: 2025-11-27

-- ============================================================================
-- ENABLE RLS on all tables
-- ============================================================================

ALTER TABLE tables ENABLE ROW LEVEL SECURITY;
ALTER TABLE menu_items ENABLE ROW LEVEL SECURITY;
ALTER TABLE orders ENABLE ROW LEVEL SECURITY;
ALTER TABLE order_details ENABLE ROW LEVEL SECURITY;
ALTER TABLE order_history ENABLE ROW LEVEL SECURITY;

-- ============================================================================
-- TABLES - Meja
-- ============================================================================

-- Public dapat melihat semua meja (untuk QR scan)
CREATE POLICY "Allow public read tables"
  ON tables FOR SELECT
  TO anon, authenticated
  USING (true);

-- Hanya authenticated users (admin) yang bisa manage tables
CREATE POLICY "Allow authenticated insert tables"
  ON tables FOR INSERT
  TO authenticated
  WITH CHECK (true);

CREATE POLICY "Allow authenticated update tables"
  ON tables FOR UPDATE
  TO authenticated
  USING (true)
  WITH CHECK (true);

CREATE POLICY "Allow authenticated delete tables"
  ON tables FOR DELETE
  TO authenticated
  USING (true);

-- ============================================================================
-- MENU ITEMS
-- ============================================================================

-- Public dapat melihat menu yang available
CREATE POLICY "Allow public read available menu"
  ON menu_items FOR SELECT
  TO anon, authenticated
  USING (is_available = true OR auth.role() = 'authenticated');

-- Hanya authenticated users (admin) yang bisa manage menu
CREATE POLICY "Allow authenticated insert menu"
  ON menu_items FOR INSERT
  TO authenticated
  WITH CHECK (true);

CREATE POLICY "Allow authenticated update menu"
  ON menu_items FOR UPDATE
  TO authenticated
  USING (true)
  WITH CHECK (true);

CREATE POLICY "Allow authenticated delete menu"
  ON menu_items FOR DELETE
  TO authenticated
  USING (true);

-- ============================================================================
-- ORDERS
-- ============================================================================

-- Public dapat membuat order baru (customer ordering)
CREATE POLICY "Allow public insert orders"
  ON orders FOR INSERT
  TO anon, authenticated
  WITH CHECK (true);

-- Public dapat membaca semua orders (untuk check status dengan order_code)
-- Note: Di production, bisa dibatasi berdasarkan order_code ownership
CREATE POLICY "Allow public read orders"
  ON orders FOR SELECT
  TO anon, authenticated
  USING (true);

-- Authenticated users dapat update order (kitchen/cashier)
CREATE POLICY "Allow authenticated update orders"
  ON orders FOR UPDATE
  TO authenticated
  USING (true)
  WITH CHECK (true);

-- Hanya authenticated users yang bisa delete orders
CREATE POLICY "Allow authenticated delete orders"
  ON orders FOR DELETE
  TO authenticated
  USING (true);

-- ============================================================================
-- ORDER DETAILS
-- ============================================================================

-- Public dapat insert order details (saat membuat order)
CREATE POLICY "Allow public insert order_details"
  ON order_details FOR INSERT
  TO anon, authenticated
  WITH CHECK (true);

-- Public dapat membaca order details
CREATE POLICY "Allow public read order_details"
  ON order_details FOR SELECT
  TO anon, authenticated
  USING (true);

-- Authenticated users dapat update/delete
CREATE POLICY "Allow authenticated update order_details"
  ON order_details FOR UPDATE
  TO authenticated
  USING (true)
  WITH CHECK (true);

CREATE POLICY "Allow authenticated delete order_details"
  ON order_details FOR DELETE
  TO authenticated
  USING (true);

-- ============================================================================
-- ORDER HISTORY
-- ============================================================================

-- Public dapat insert history (untuk table moves, status changes)
CREATE POLICY "Allow public insert order_history"
  ON order_history FOR INSERT
  TO anon, authenticated
  WITH CHECK (true);

-- Semua dapat membaca history
CREATE POLICY "Allow public read order_history"
  ON order_history FOR SELECT
  TO anon, authenticated
  USING (true);

-- Hanya authenticated users yang bisa delete history
CREATE POLICY "Allow authenticated delete order_history"
  ON order_history FOR DELETE
  TO authenticated
  USING (true);

-- ============================================================================
-- FUNCTIONS untuk helper
-- ============================================================================

-- Function untuk generate order code (6-digit alphanumeric)
CREATE OR REPLACE FUNCTION generate_order_code()
RETURNS TEXT AS $$
DECLARE
  letters TEXT := 'ABCDEFGHJKLMNPQRSTUVWXYZ'; -- Exclude I, O
  code TEXT := '';
  i INTEGER;
  random_letter CHAR;
  timestamp_suffix TEXT;
  final_code TEXT;
  code_exists BOOLEAN;
  retry_count INTEGER := 0;
BEGIN
  LOOP
    -- Generate 3 random letters
    code := '';
    FOR i IN 1..3 LOOP
      random_letter := substring(letters FROM floor(random() * length(letters) + 1)::int FOR 1);
      code := code || random_letter;
    END LOOP;

    -- Add last 3 digits of current timestamp (milliseconds)
    timestamp_suffix := right((extract(epoch from now()) * 1000)::bigint::text, 3);
    final_code := code || timestamp_suffix;

    -- Check if code exists
    SELECT EXISTS(SELECT 1 FROM orders WHERE order_code = final_code) INTO code_exists;

    -- If code doesn't exist or we've retried too many times, break
    IF NOT code_exists OR retry_count >= 5 THEN
      EXIT;
    END IF;

    retry_count := retry_count + 1;
  END LOOP;

  RETURN final_code;
END;
$$ LANGUAGE plpgsql VOLATILE;

-- Function untuk auto-log order changes ke order_history
CREATE OR REPLACE FUNCTION log_order_changes()
RETURNS TRIGGER AS $$
BEGIN
  -- Log table moves
  IF TG_OP = 'UPDATE' AND OLD.table_id != NEW.table_id THEN
    INSERT INTO order_history (order_id, action, old_value, new_value)
    VALUES (NEW.id, 'table_moved', OLD.table_id::text, NEW.table_id::text);
  END IF;

  -- Log status changes
  IF TG_OP = 'UPDATE' AND OLD.status != NEW.status THEN
    INSERT INTO order_history (order_id, action, old_value, new_value)
    VALUES (NEW.id, 'status_changed', OLD.status, NEW.status);
  END IF;

  -- Log payment completion
  IF TG_OP = 'UPDATE' AND OLD.payment_status = 'pending' AND NEW.payment_status = 'completed' THEN
    INSERT INTO order_history (order_id, action, old_value, new_value)
    VALUES (NEW.id, 'payment_completed', OLD.payment_status, NEW.payment_status);
  END IF;

  -- Log creation
  IF TG_OP = 'INSERT' THEN
    INSERT INTO order_history (order_id, action, old_value, new_value)
    VALUES (NEW.id, 'created', NULL, NEW.status);
  END IF;

  RETURN NEW;
END;
$$ LANGUAGE plpgsql;

-- Trigger untuk auto-log order changes
CREATE TRIGGER order_changes_logger
  AFTER INSERT OR UPDATE ON orders
  FOR EACH ROW
  EXECUTE FUNCTION log_order_changes();

-- ============================================================================
-- GRANT permissions
-- ============================================================================

-- Grant usage on schema
GRANT USAGE ON SCHEMA public TO anon, authenticated;

-- Grant access to tables
GRANT ALL ON ALL TABLES IN SCHEMA public TO authenticated;
GRANT SELECT, INSERT ON ALL TABLES IN SCHEMA public TO anon;

-- Grant access to sequences
GRANT USAGE ON ALL SEQUENCES IN SCHEMA public TO anon, authenticated;

-- ============================================================================
-- COMMENTS
-- ============================================================================

COMMENT ON FUNCTION generate_order_code() IS 'Generate unique 6-digit alphanumeric order code (format: ABC123)';
COMMENT ON FUNCTION log_order_changes() IS 'Auto-log order changes to order_history table';
