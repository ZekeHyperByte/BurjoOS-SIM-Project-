# Supabase Database Setup

## How to Run Migrations

Follow these steps to set up your BurjoSmart database:

### Step 1: Access Supabase SQL Editor

1. Go to your Supabase project dashboard: https://supabase.com/dashboard
2. Select your project: **BurjoSmart**
3. Click on **SQL Editor** in the left sidebar

### Step 2: Run Initial Schema Migration

1. Open the file: `supabase/migrations/20251127_initial_schema.sql`
2. Copy all the SQL code
3. Paste it into the Supabase SQL Editor
4. Click **Run** button (or press Ctrl+Enter)
5. Wait for confirmation: "Success. No rows returned"

This will create:
- ✅ 5 tables: `tables`, `menu_items`, `orders`, `order_details`, `order_history`
- ✅ Indexes for performance
- ✅ Auto-update timestamp triggers
- ✅ 10 sample tables (M01-M10)
- ✅ 20 sample menu items (10 makanan, 10 minuman)

### Step 3: Run RLS Policies Migration

1. Open the file: `supabase/migrations/20251127_rls_policies.sql`
2. Copy all the SQL code
3. Paste it into the Supabase SQL Editor
4. Click **Run** button
5. Wait for confirmation

This will set up:
- ✅ Row Level Security policies for all tables
- ✅ Public access for customer ordering
- ✅ Authenticated access for admin/kitchen/cashier
- ✅ Helper functions: `generate_order_code()`, `log_order_changes()`
- ✅ Auto-logging trigger for order changes

### Step 4: Verify Database Setup

Run this query in SQL Editor to verify:

```sql
-- Check tables
SELECT table_name
FROM information_schema.tables
WHERE table_schema = 'public'
ORDER BY table_name;

-- Check sample data
SELECT table_number, status FROM tables;
SELECT name, category, price FROM menu_items LIMIT 5;
```

You should see:
- 5 tables created
- 10 meja entries
- 20 menu items

### Step 5: Enable Realtime (Important!)

For Kitchen Display real-time updates:

1. Go to **Database** → **Replication** in Supabase dashboard
2. Find these tables and enable replication:
   - ✅ `orders`
   - ✅ `order_details`
   - ✅ `tables`

Click the toggle switch next to each table to enable.

## Database Schema Overview

### Tables Structure

```
tables (Meja)
├── id (UUID) - Used as QR code identifier
├── table_number (TEXT) - Display name (M01, M02, etc.)
├── status (TEXT) - 'available' | 'occupied'
└── created_at (TIMESTAMP)

menu_items
├── id (UUID)
├── name (TEXT)
├── price (INTEGER)
├── category (TEXT) - 'makanan' | 'minuman'
├── is_available (BOOLEAN)
├── image_url (TEXT)
├── created_at (TIMESTAMP)
└── updated_at (TIMESTAMP)

orders
├── id (UUID)
├── order_code (TEXT) - 6-digit code (ABC123)
├── table_id (UUID FK)
├── customer_name (TEXT)
├── status (TEXT) - 'waiting_payment' | 'paid' | 'cooking' | 'served' | 'completed'
├── payment_status (TEXT) - 'pending' | 'completed'
├── payment_method (TEXT) - 'cash' | 'online'
├── payment_proof_url (TEXT)
├── total_amount (INTEGER)
├── created_at (TIMESTAMP)
├── updated_at (TIMESTAMP)
└── paid_at (TIMESTAMP)

order_details
├── id (UUID)
├── order_id (UUID FK)
├── menu_item_id (UUID FK)
├── menu_item_name (TEXT) - Snapshot
├── menu_item_price (INTEGER) - Snapshot
└── quantity (INTEGER)

order_history (Audit Trail)
├── id (UUID)
├── order_id (UUID FK)
├── action (TEXT) - 'created' | 'table_moved' | 'payment_completed' | 'status_changed'
├── old_value (TEXT)
├── new_value (TEXT)
└── created_at (TIMESTAMP)
```

## Helper Functions

### `generate_order_code()`
Generates unique 6-digit alphanumeric code (format: ABC123)
- Uses timestamp to avoid collisions
- Auto-retries if duplicate found
- Excludes confusing letters (I, O)

**Usage:**
```sql
SELECT generate_order_code();
-- Returns: 'DEF456'
```

### `log_order_changes()` (Auto-triggered)
Automatically logs all order changes to `order_history` table:
- Order creation
- Table moves
- Status changes
- Payment completion

## Troubleshooting

### Error: "permission denied for schema public"
**Solution:** Make sure you're running the SQL as the project owner (default when using SQL Editor)

### Error: "relation already exists"
**Solution:** Tables already created. You can either:
- Drop tables first: `DROP TABLE IF EXISTS order_history, order_details, orders, menu_items, tables CASCADE;`
- Or skip to Step 3 (RLS policies)

### Realtime not working
**Solution:**
1. Check if replication is enabled (Step 5)
2. Verify in **Database** → **Replication** → tables should show "Enabled"

## Next Steps

After database setup is complete:
1. ✅ Test the connection in your Next.js app
2. ✅ Create API routes for CRUD operations
3. ✅ Build the Customer ordering interface
4. ✅ Build the Kitchen Display System
5. ✅ Build the Cashier/Admin panel

## Useful Queries

### Check all orders with details
```sql
SELECT
  o.order_code,
  o.customer_name,
  t.table_number,
  o.status,
  o.total_amount,
  o.created_at
FROM orders o
JOIN tables t ON o.table_id = t.id
ORDER BY o.created_at DESC;
```

### Check order history
```sql
SELECT
  oh.action,
  oh.old_value,
  oh.new_value,
  oh.created_at,
  o.order_code
FROM order_history oh
JOIN orders o ON oh.order_id = o.id
ORDER BY oh.created_at DESC;
```

### Test order code generation
```sql
SELECT generate_order_code() FROM generate_series(1, 10);
```
