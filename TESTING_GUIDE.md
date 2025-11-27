# BurjoSmart Testing Guide

## Complete End-to-End Testing Flow

### Prerequisites
1. ✅ Database migrations run in Supabase
2. ✅ Admin user created in Supabase Auth
3. ✅ Realtime enabled for: `orders`, `order_details`, `tables`
4. ✅ Dev server running: `npm run dev`

---

## 🧪 Complete User Flow Test

### Step 1: Admin Setup (http://localhost:3000/admin)

1. **Login**
   - Go to http://localhost:3000/login
   - Login with your admin credentials

2. **Verify Sample Data**
   - Dashboard should show: 10 tables, 20 menu items
   - If not, migrations weren't run properly

3. **Get QR Code**
   - Go to `/admin/tables`
   - Click "QR" button on Table M01
   - **Copy the table URL** (e.g., `http://localhost:3000/table/[uuid]`)
   - Keep this URL open in a new tab

---

### Step 2: Customer Orders (http://localhost:3000/table/[id])

1. **Open Table URL** (from QR code)
   - Should show "BurjoSmart - Table M01"
   - Menu items displayed

2. **Browse Menu**
   - Click filter buttons: All / Makanan / Minuman
   - Verify items filter correctly

3. **Add to Cart**
   - Click "+" button on multiple items
   - Cart icon should show badge with count

4. **View Cart**
   - Click cart icon (floating button)
   - Sidebar opens with cart items
   - Test +/- buttons to adjust quantity
   - Test "Remove" button
   - Verify total calculation

5. **Checkout**
   - Click "Checkout" button
   - Enter customer name: "Test Customer"
   - Select payment method: **Cash** (easier to test)
   - Click "Place Order"
   - Should see success alert

---

### Step 3: Cashier Confirms Payment (http://localhost:3000/cashier)

1. **Open Cashier Dashboard**
   - Login if needed
   - Go to http://localhost:3000/cashier

2. **Verify Order Appears**
   - Should see order card under "Waiting Payment" tab
   - Check: Table M01, Customer name, Total amount

3. **Confirm Payment**
   - Click "Confirm Payment" button
   - **Copy the 6-digit code** shown in alert (e.g., "ABC123")
   - Order should move to "Ready to Checkout" tab

---

### Step 4: Kitchen Receives Order (http://localhost:3000/kitchen)

1. **Open Kitchen Display** (new tab/window)
   - Login if needed
   - Go to http://localhost:3000/kitchen

2. **Verify Order Appears** (Real-time!)
   - Order card should appear automatically
   - Check: Table M01, Customer name, Order items
   - 6-digit code displayed
   - Time elapsed counter

3. **Start Cooking**
   - Click "Start Cooking" button
   - Card background changes to blue

4. **Mark as Served**
   - Click "Mark as Served" button
   - Order disappears from kitchen display

---

### Step 5: Cashier Completes Transaction

1. **Back to Cashier Dashboard**
   - Switch to "Ready to Checkout" tab
   - Order should now appear here (status: served)

2. **Complete Order**
   - Click "Complete Order" button
   - Order removed from list
   - Table M01 status → available (check in admin)

---

## 🔄 Real-time Features to Test

### Test Real-time Updates

Open **3 browser windows** side-by-side:
1. Window 1: Customer ordering (`/table/[id]`)
2. Window 2: Cashier (`/cashier`)
3. Window 3: Kitchen (`/kitchen`)

**Workflow:**
1. **Customer** places order → appears in **Cashier** (waiting payment)
2. **Cashier** confirms payment → appears in **Kitchen** immediately
3. **Kitchen** marks served → appears in **Cashier** (ready to checkout)

---

## 🧩 Additional Features to Test

### Table Move Feature

1. Customer orders from Table M01
2. Cashier confirms payment → note the 6-digit code
3. Customer scans QR of Table M05
4. Go to: `http://localhost:3000/table/[M05-uuid]/move`
5. Enter 6-digit code
6. Click "Move Order"
7. Check order_history table in Supabase

### Admin Features

**Table Management:**
- ✅ Add new table (M11)
- ✅ View/Download QR code
- ✅ Toggle table status
- ✅ Delete table (only if no active orders)

**Menu Management:**
- ✅ Add menu item
- ✅ Edit menu item
- ✅ Toggle availability
- ✅ Delete menu item
- ✅ Filter by category

---

## 🐛 Common Issues & Solutions

### Issue: Order doesn't appear in Kitchen
**Check:**
- Realtime enabled in Supabase (Database → Replication)
- Order status is `paid` (not `waiting_payment`)
- Browser console for errors

### Issue: "Order code not found" when moving table
**Check:**
- Payment was confirmed (code is only generated after payment)
- Code entered correctly (6 characters, case-insensitive)
- Order status is not `completed`

### Issue: Login redirects back to /login
**Check:**
- Admin user created in Supabase Auth
- "Auto Confirm User" was enabled
- .env.local has correct Supabase credentials

### Issue: QR code doesn't work
**Check:**
- Table UUID in URL is correct
- Table exists in database
- Browser can access localhost:3000

---

## 📊 Database Queries for Verification

### Check order flow in Supabase SQL Editor:

```sql
-- View all orders with details
SELECT
  o.order_code,
  o.customer_name,
  t.table_number,
  o.status,
  o.payment_status,
  o.total_amount
FROM orders o
JOIN tables t ON o.table_id = t.id
ORDER BY o.created_at DESC;

-- View order items
SELECT
  o.order_code,
  od.menu_item_name,
  od.quantity,
  od.menu_item_price
FROM orders o
JOIN order_details od ON o.id = od.order_id
ORDER BY o.created_at DESC;

-- View order history (table moves, status changes)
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

---

## ✅ Testing Checklist

### Core Functionality
- [ ] Customer can browse menu
- [ ] Customer can add items to cart
- [ ] Customer can checkout
- [ ] Cashier sees pending payments
- [ ] Cashier can confirm payment (generates code)
- [ ] Kitchen sees new orders (real-time)
- [ ] Kitchen can update status
- [ ] Cashier can complete orders

### Real-time Features
- [ ] Orders appear in Kitchen without refresh
- [ ] Status updates reflect across all views
- [ ] Multiple users can use system simultaneously

### Table Move
- [ ] Customer can move order with 6-digit code
- [ ] Order history logs table moves

### Admin Panel
- [ ] Can manage tables (CRUD)
- [ ] Can generate/download QR codes
- [ ] Can manage menu items (CRUD)
- [ ] Can toggle menu availability

---

## 🎯 Next Steps After Testing

Once all tests pass:
1. **Phase 5:** Add UI polish with shadcn/ui
2. **Phase 6:** Deployment to Vercel
3. **Optional:** Analytics, reports, advanced features

---

**Current Status:** All core functionality complete ✅
**Ready for:** UI enhancement or deployment
