# Admin Panel Setup Guide

## Step 1: Create Admin User in Supabase

Before you can use the admin panel, you need to create an admin user in Supabase Auth.

### Option A: Using Supabase Dashboard (Recommended)

1. Go to your Supabase project dashboard: https://supabase.com/dashboard/project/ymrvonmjruzrbzbwkwwe
2. Click on **Authentication** in the left sidebar
3. Click on **Users** tab
4. Click **Add User** (top right)
5. Fill in the form:
   - **Email:** `admin@burjo.com` (or any email you prefer)
   - **Password:** Create a strong password (save it!)
   - **Auto Confirm User:** Toggle ON (important!)
6. Click **Create User**

### Option B: Using SQL (Alternative)

Run this in Supabase SQL Editor (replace with your email/password):

```sql
-- Create admin user
INSERT INTO auth.users (
  instance_id,
  id,
  aud,
  role,
  email,
  encrypted_password,
  email_confirmed_at,
  created_at,
  updated_at,
  confirmation_token,
  email_change,
  email_change_token_new,
  recovery_token
) VALUES (
  '00000000-0000-0000-0000-000000000000',
  uuid_generate_v4(),
  'authenticated',
  'authenticated',
  'admin@burjo.com',
  crypt('your-password-here', gen_salt('bf')),
  NOW(),
  NOW(),
  NOW(),
  '',
  '',
  '',
  ''
);
```

## Step 2: Test Login

1. Start your dev server: `npm run dev`
2. Go to http://localhost:3000/login
3. Enter your admin credentials
4. Click **Login**

If successful, you'll be redirected to the admin dashboard.

## Step 3: Verify Database Migration

Make sure you've run the database migrations:

1. Go to Supabase SQL Editor
2. Run `supabase/migrations/20251127_initial_schema.sql`
3. Run `supabase/migrations/20251127_rls_policies.sql`

You should see:
- ✅ 10 sample tables (M01-M10)
- ✅ 20 sample menu items

Check with this query:
```sql
SELECT COUNT(*) as table_count FROM tables;
SELECT COUNT(*) as menu_count FROM menu_items;
```

## Step 4: Enable Realtime (Important!)

For Kitchen Display to work properly:

1. Go to **Database** → **Replication** in Supabase dashboard
2. Enable replication for these tables:
   - ✅ `orders`
   - ✅ `order_details`
   - ✅ `tables`

## Admin Panel Features

### Dashboard (`/admin`)
- View statistics (total tables, menu items, orders, revenue)
- Quick actions to manage tables and menu
- System status indicators

### Table Management (`/admin/tables`)
- **View all tables** with status (available/occupied)
- **Add new table:** Click "Add Table" button
- **Generate QR code:** Click "QR" button on any table
- **Download QR:** Click "Download" in QR modal to save as PNG
- **Toggle status:** Click "Toggle" to change available/occupied
- **Delete table:** Click trash icon (warning: will fail if table has orders)

### Menu Management (`/admin/menu`)
- **View all menu items** in a table format
- **Filter by category:** All, Makanan, Minuman
- **Add new item:** Click "Add Menu Item" button
- **Edit item:** Click edit icon in the row
- **Toggle availability:** Click the toggle switch in Status column
- **Delete item:** Click trash icon (warning: will fail if item is in active orders)

## Testing Checklist

### Test Table Management
- [ ] Add a new table (e.g., M11)
- [ ] View QR code for the table
- [ ] Download QR code as PNG
- [ ] Toggle table status (available ↔ occupied)
- [ ] Delete a test table

### Test Menu Management
- [ ] Add a new menu item (Makanan)
- [ ] Add a new menu item (Minuman)
- [ ] Edit an existing menu item
- [ ] Toggle availability (available ↔ unavailable)
- [ ] Filter by category (All, Makanan, Minuman)
- [ ] Delete a test menu item

### Test Authentication
- [ ] Logout from admin panel
- [ ] Try to access /admin without login (should redirect to /login)
- [ ] Login again with correct credentials
- [ ] Try login with wrong credentials (should show error)

## Common Issues & Solutions

### Issue: "Failed to fetch" when loading admin pages
**Solution:**
- Check if dev server is running (`npm run dev`)
- Verify `.env.local` has correct Supabase credentials
- Check browser console for errors

### Issue: Login redirects to /login again
**Solution:**
- Check if user is created in Supabase Auth
- Verify "Auto Confirm User" was enabled
- Check middleware.ts is working (look for errors in terminal)

### Issue: Tables/Menu not loading
**Solution:**
- Verify database migrations were run
- Check RLS policies are enabled
- Test query in Supabase SQL Editor:
  ```sql
  SELECT * FROM tables;
  SELECT * FROM menu_items;
  ```

### Issue: QR Code modal doesn't show
**Solution:**
- Check browser console for React errors
- Verify qrcode.react is installed: `npm list qrcode.react`

### Issue: "Permission denied" when adding/editing
**Solution:**
- Verify you're logged in
- Check RLS policies allow authenticated users to INSERT/UPDATE
- Check browser Network tab for 403 errors

## Security Notes

1. **Change default password** after first login
2. **Never commit .env.local** to git (already in .gitignore)
3. **Use strong passwords** for admin accounts
4. **Limit admin access** to trusted staff only
5. **Monitor auth logs** in Supabase dashboard

## Next Steps

After admin panel is working:

1. ✅ **Phase 3:** Build customer ordering interface (`/table/[id]`)
2. ✅ **Phase 4:** Build kitchen display system (`/kitchen`)
3. ✅ **Phase 5:** Build cashier panel (`/cashier`)

## Useful Supabase Queries

### Check current authenticated user
```sql
SELECT auth.uid(); -- Returns your user ID
```

### List all admin users
```sql
SELECT id, email, created_at FROM auth.users;
```

### Reset table statuses to available
```sql
UPDATE tables SET status = 'available';
```

### Check menu items by category
```sql
SELECT category, COUNT(*)
FROM menu_items
GROUP BY category;
```

## Support

If you encounter issues:
1. Check browser console (F12)
2. Check terminal for Next.js errors
3. Check Supabase logs in dashboard
4. Review this guide for common solutions

---

**Admin Panel Version:** 1.0.0 (Phase 2 Complete)
**Last Updated:** 2025-11-27
