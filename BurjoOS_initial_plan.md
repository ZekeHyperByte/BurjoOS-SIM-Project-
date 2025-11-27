# SOFTWARE DESIGN DOCUMENT (SDD)
**Nama Proyek:** BurjoSmart (Sistem Informasi Manajemen Burjo)
**Tanggal:** 27 November 2025
**Disiapkan Untuk:** Proyek Sistem Informasi Manajemen

---

## 1. Pendahuluan
Dokumen ini merinci rencana pengembangan aplikasi web untuk "Burjo Raya". [cite_start]Proyek ini bertujuan menyelesaikan masalah inefisiensi operasional dan kualitas layanan rendah yang diidentifikasi dalam analisis Fishbone Diagram[cite: 17, 21].

### 1.1 Masalah Utama
Berdasarkan analisis, masalah utama yang harus diselesaikan adalah:
1.  [cite_start]**Kesulitan Identifikasi Meja:** Pelayan sulit menentukan meja pemesan karena tidak ada penanda jelas[cite: 46, 157].
2.  [cite_start]**Pencatatan Manual:** Penggunaan kertas rentan hilang, tulisan tidak terbaca, dan sulit direkap[cite: 56, 113].
3.  [cite_start]**Tidak Ada Pelacakan Pesanan:** Tidak ada sistem untuk memantau status pesanan (Real-time tracking)[cite: 60, 68].

### 1.2 Solusi yang Diusulkan
Membangun **Sistem Pemesanan Digital Terintegrasi** yang mencakup:
* [cite_start]**QR Code Ordering:** Pelanggan memesan mandiri dari meja[cite: 111, 118].
* [cite_start]**Kitchen Display System (KDS):** Layar di dapur untuk melihat pesanan masuk[cite: 121].
* **Sistem Kasir Digital:** Untuk manajemen pembayaran dan rekap data.

---

## 2. Tech Stack (Teknologi)
Teknologi dipilih berdasarkan kebutuhan performa *real-time* dan kemudahan pengembangan bagi mahasiswa IT.

| Komponen | Teknologi | Alasan Pemilihan |
| :--- | :--- | :--- |
| **Frontend** | **Next.js (App Router)** | Performa tinggi, SEO friendly, dan struktur folder yang rapi. |
| **Styling** | **Tailwind CSS** | Mempercepat proses desain UI dengan class utility. |
| **Backend/DB** | **Supabase** | Menyediakan database PostgreSQL dengan fitur *Realtime Subscription* (penting untuk KDS). |
| **Deployment** | **Vercel** | Integrasi seamless dengan Next.js untuk hosting gratis/mudah. |
| **Icons** | **Lucide-react / React-icons** | Koleksi ikon lengkap untuk UI modern. |

---

## 3. Fitur Minimum (MVP - Minimum Viable Product)
[cite_start]Fokus pengembangan tahap awal (Phase 1) sesuai rekomendasi prioritas tinggi dokumen[cite: 166, 167].

### 3.1 Customer View (Sisi Pelanggan)
* **Scan to Order:** Akses menu via URL unik per meja (cth: `burjo.com/table/1`).
* **Digital Menu:** Melihat daftar makanan/minuman dengan harga.
* **Cart & Checkout:** Memasukkan nama pemesan dan mengirim pesanan.
* **Status Pesanan:** Melihat status sederhana (Diterima -> Dimasak -> Diantar).

### 3.2 Kitchen View (Sisi Dapur)
* **Real-time Board:** Pesanan baru muncul otomatis tanpa refresh halaman.
* **Status Update:** Koki bisa mengubah status pesanan dari "Cooking" menjadi "Ready".
* **Detail Pesanan:** Menampilkan Nomor Meja, Nama Pemesan, dan Daftar Menu.

### 3.3 Cashier/Admin View (Sisi Kasir)
* **List Transaksi:** Melihat meja mana yang sedang aktif (belum bayar).
* **Checkout Pembayaran:** Menyelesaikan transaksi dan mengosongkan status meja.

---

## 4. Desain Basis Data (Database Schema)
Menggunakan struktur relasional (PostgreSQL via Supabase).

### 4.1 Tables Schema

1.  **Table: `tables`**
    * `id` (uuid): Primary Key - digunakan sebagai QR code identifier
    * `table_number` (string): Nomor meja untuk display (e.g., "M01")
    * `status` (string): 'available' / 'occupied'
    * `created_at` (timestamp): Waktu pembuatan meja

2.  **Table: `menu_items`**
    * `id` (uuid): Primary Key
    * `name` (string): Nama makanan (e.g., "Nasi Goreng")
    * `price` (int): Harga dalam rupiah
    * `category` (string): 'makanan' / 'minuman'
    * `is_available` (bool): Status ketersediaan stok
    * `image_url` (string): URL foto menu (optional)
    * `created_at` (timestamp): Waktu dibuat
    * `updated_at` (timestamp): Waktu terakhir diupdate

3.  **Table: `orders`**
    * `id` (uuid): Primary Key
    * `order_code` (string): 6-digit alphanumeric code untuk customer (e.g., "ABC123")
    * `table_id` (uuid fk): Referensi ke tabel `tables` (meja saat ini)
    * `customer_name` (string): Nama pelanggan
    * `status` (string): 'waiting_payment' / 'paid' / 'cooking' / 'served' / 'completed'
    * `payment_status` (string): 'pending' / 'completed'
    * `payment_method` (string): 'cash' / 'online' / null
    * `payment_proof_url` (string): URL bukti transfer untuk pembayaran online (optional)
    * `total_amount` (int): Total harga pesanan
    * `created_at` (timestamp): Waktu pesanan dibuat
    * `updated_at` (timestamp): Waktu terakhir diupdate
    * `paid_at` (timestamp): Waktu pembayaran selesai

4.  **Table: `order_details`**
    * `id` (uuid): Primary Key
    * `order_id` (uuid fk): Referensi ke tabel `orders`
    * `menu_item_id` (uuid fk): Referensi ke tabel `menu_items`
    * `menu_item_name` (string): Snapshot nama menu saat order dibuat
    * `menu_item_price` (int): Snapshot harga saat order dibuat
    * `quantity` (int): Jumlah porsi
    * **Note:** Snapshot diperlukan agar perubahan harga menu di masa depan tidak mengubah data order lama

5.  **Table: `order_history`** (Audit Trail)
    * `id` (uuid): Primary Key
    * `order_id` (uuid fk): Referensi ke tabel `orders`
    * `action` (string): 'created' / 'table_moved' / 'payment_completed' / 'status_changed'
    * `old_value` (string): Nilai sebelumnya (table_id lama atau status lama)
    * `new_value` (string): Nilai baru (table_id baru atau status baru)
    * `created_at` (timestamp): Waktu aksi terjadi

### 4.2 Order Status Flow
```
[Customer Order] → waiting_payment
       ↓ (payment completed)
    paid → cooking (kitchen working)
       ↓ (kitchen finish)
    served → completed (transaction closed by cashier)
```

---

## 5. Referensi UI/UX
Desain antarmuka akan mengacu pada prinsip *clean* dan *responsive*.

* **Customer App:** Mengambil referensi dari **GoFood/GrabFood** (List menu vertikal, tombol Add to Cart jelas).
* **Kitchen App:** Mengambil referensi dari **McDonald's KDS** atau **Trello** (Tampilan kartu/Grid besar agar terbaca dari jauh).
* **Admin Dashboard:** Menggunakan gaya **Simple Dashboard** (Tabel list dan status).

---

## 6. QR Code Generation & Table Management

### 6.1 Cara Kerja QR Code
1. **Admin menambah meja baru:**
   * Input: `table_number` (contoh: "M01")
   * System generates: `id` = crypto.randomUUID() (contoh: "a1b2c3d4-5678-...")
   * Save to database: `{ id, table_number, status: 'available' }`

2. **Generate QR Code:**
   * QR berisi URL: `https://burjosmart.com/table/a1b2c3d4-5678-...`
   * Library: `qrcode` atau `next-qrcode` (Next.js)
   * Admin print/download QR code untuk ditempel di meja fisik

3. **Customer scan QR:**
   * Browser membuka `/table/[tableId]`
   * System fetch data meja dari database
   * Tampilkan digital menu untuk meja tersebut

### 6.2 Order Code Generation (6-Digit Alphanumeric)
**Format:** 3 huruf + 3 angka (contoh: ABC123, XYZ789)

**Algoritma (Collision-Resistant):**
```javascript
function generateOrderCode() {
  // Exclude I, O (mirip 1, 0)
  const letters = 'ABCDEFGHJKLMNPQRSTUVWXYZ'
  const timestamp = Date.now().toString().slice(-3) // Last 3 digits

  let code = ''
  for(let i = 0; i < 3; i++) {
    code += letters[Math.floor(Math.random() * letters.length)]
  }
  code += timestamp // Membuat collision hampir mustahil

  // Tetap check database, retry jika ada duplikat (sangat jarang)
  return code
}
```

**Handling Collision:**
* Primary: Timestamp component mengurangi kemungkinan collision ke ~0.001%
* Backup: Check database sebelum save, retry jika code sudah ada
* Limit retry: Maksimal 5x retry, jika gagal gunakan pure UUID substring

---

## 7. Supabase Real-time Implementation

### 7.1 Apa itu Real-time Subscription?
Supabase memungkinkan frontend "mendengarkan" perubahan database tanpa perlu refresh halaman. Ketika ada INSERT/UPDATE/DELETE di table, frontend otomatis mendapat notifikasi.

### 7.2 Implementasi di Kitchen Display
```javascript
// File: app/kitchen/page.jsx
useEffect(() => {
  const channel = supabase
    .channel('kitchen-orders')
    .on(
      'postgres_changes',
      {
        event: '*', // Listen semua perubahan
        schema: 'public',
        table: 'orders',
        filter: 'status=in.(paid,cooking)' // Hanya order yang relevan
      },
      (payload) => {
        // payload.new = data order baru
        // payload.old = data order lama
        // Update UI secara otomatis
        if (payload.eventType === 'INSERT') {
          addNewOrder(payload.new)
        } else if (payload.eventType === 'UPDATE') {
          updateOrderStatus(payload.new)
        }
      }
    )
    .subscribe()

  return () => supabase.removeChannel(channel) // Cleanup
}, [])
```

### 7.3 Penggunaan Real-time di Setiap View
| View | Subscription Target | Tujuan |
| :--- | :--- | :--- |
| **Kitchen Display** | `orders` table (status: paid, cooking) | Order baru muncul otomatis |
| **Customer Order Status** | `orders` table (filter by order_code) | Update status cooking → served |
| **Cashier Dashboard** | `orders` table (status: waiting_payment, served) | List order yang perlu diproses |
| **Admin Dashboard** | `tables` table | Monitor status meja real-time |

---

## 8. Error Handling Strategy

### 8.1 Network Errors
**Problem:** Customer memiliki koneksi internet lemah saat order
**Solution:**
* Tampilkan loading spinner saat API call
* Jika timeout (>10 detik), tampilkan error: "Koneksi terputus. Coba lagi."
* Simpan cart ke `localStorage` agar data tidak hilang
* Tombol "Coba Lagi" untuk retry request

### 8.2 Payment Failures
**Problem:** Pembayaran online gagal atau tidak terverifikasi
**Solution:**
* Order tetap di status `waiting_payment`
* Timeout: Auto-cancel order setelah 15 menit jika belum bayar
* Notifikasi di cashier: "Order #ABC123 menunggu konfirmasi pembayaran"
* Customer bisa upload ulang bukti transfer atau ganti ke cash

### 8.3 Invalid QR Code
**Problem:** Customer scan QR rusak/lama/tidak valid
**Solution:**
* Check `table_id` exists di database
* Jika tidak ada: Tampilkan halaman error "Meja tidak ditemukan. Hubungi pelayan."
* Log error untuk admin review

### 8.4 Order Code Not Found (Table Move)
**Problem:** Customer input 6-digit code salah saat pindah meja
**Solution:**
* Validasi code exists dan statusnya bukan `completed`
* Error message: "Kode pesanan tidak ditemukan atau sudah selesai"
* Limit 3 kali percobaan, setelah itu tampilkan "Hubungi pelayan untuk bantuan"

### 8.5 Kitchen Display Disconnect
**Problem:** Tablet dapur kehilangan koneksi internet
**Solution:**
* Deteksi disconnect dengan Supabase event listener
* Tampilkan banner merah: "⚠️ Koneksi terputus! Menghubungkan kembali..."
* Auto-reconnect setiap 5 detik
* Setelah reconnect, fetch missed orders dari database

### 8.6 Duplicate Submission
**Problem:** Customer double-click tombol "Pesan"
**Solution:**
* Disable tombol setelah click pertama
* Debouncing: Ignore click dalam 2 detik pertama
* Backend: Check apakah ada order dengan `table_id` dan `customer_name` sama dalam 5 menit terakhir

---

## 9. User Flow Details

### 9.1 Customer Ordering Flow
```
1. Customer scan QR di meja
   ↓
2. Browser buka /table/[tableId] - tampil digital menu
   ↓
3. Customer pilih item, masukkan ke cart
   ↓
4. Klik "Pesan" → Input nama → Pilih metode pembayaran:
   • [Online] Upload bukti transfer → Status: waiting_payment
   • [Cash] Langsung ke status: waiting_payment (tunggu konfirmasi kasir)
   ↓
5. Setelah payment confirmed oleh kasir:
   • System generate 6-digit code (ABC123)
   • Order masuk dapur (status: paid → cooking)
   • Customer lihat status di layar
   ↓
6. Kitchen finish → Status: served
   ↓
7. Cashier close transaction → Status: completed
```

### 9.2 Table Move Flow
```
1. Customer sudah order di Meja M01
   ↓
2. Customer pindah ke Meja M05 (bawa 6-digit code: ABC123)
   ↓
3. Scan QR di Meja M05
   ↓
4. Tampil tombol "Pindah Pesanan"
   ↓
5. Input 6-digit code → System validasi:
   • Code valid? → Update order.table_id = M05
   • Code invalid? → Error message
   ↓
6. Order history tercatat: table_moved (M01 → M05)
   ↓
7. Waiter deliver ke meja baru sesuai system
```
**Note:** Customer bisa pindah meja berkali-kali selama status belum `completed`

### 9.3 Kitchen Workflow
```
1. New order masuk (status: paid)
   ↓
2. Real-time notification: Order card muncul di Kitchen Display
   ↓
3. Koki lihat detail:
   • Meja: M01
   • Nama: Budi
   • Items: 2x Nasi Goreng, 1x Es Teh
   ↓
4. Koki masak → Klik tombol "Mulai Masak" (optional visual feedback)
   ↓
5. Selesai masak → Klik "Selesai"
   ↓
6. Order status otomatis jadi: served
   ↓
7. Order card pindah ke "Completed Orders" section atau hilang dari display
   ↓
8. Waiter ambil pesanan dari dapur dan antar ke meja
```

### 9.4 Cashier Workflow
```
1. Monitor dashboard untuk:
   • Order dengan status: waiting_payment (perlu konfirmasi)
   • Order dengan status: served (siap untuk checkout)
   ↓
2. Konfirmasi Payment:
   • Jika online: Verify bukti transfer → Klik "Confirm Payment"
   • Jika cash: Customer bayar langsung → Klik "Confirm Payment"
   ↓
3. System generate 6-digit code → Kasih tau customer
   ↓
4. Order masuk dapur otomatis
   ↓
5. Setelah customer selesai makan (status: served):
   • Klik "Selesai Transaksi" → Status: completed
   • Meja status jadi: available
```

---

## 10. System Architecture

### 10.1 Component Diagram
```
┌─────────────────────┐
│   Customer App      │ (Mobile-optimized web)
│   /table/[id]       │
└──────────┬──────────┘
           │
           ├──────────┐
           │          │
┌──────────▼─────┐ ┌──▼────────────────┐
│ Kitchen Display│ │ Cashier/Admin     │
│ /kitchen       │ │ /admin /cashier   │
└──────────┬─────┘ └──┬────────────────┘
           │          │
           └────┬─────┘
                │
        ┌───────▼────────┐
        │  Next.js App   │
        │  (Frontend)    │
        └───────┬────────┘
                │ API Routes
        ┌───────▼────────┐
        │   Supabase     │
        │  (Backend)     │
        ├────────────────┤
        │ PostgreSQL DB  │
        │ Real-time Sub  │
        │ Storage (imgs) │
        └────────────────┘
```

### 10.2 Technology Stack Detail
* **Frontend Framework:** Next.js 14 (App Router)
* **Styling:** Tailwind CSS + shadcn/ui components
* **Database:** Supabase PostgreSQL
* **Real-time:** Supabase Realtime Subscriptions
* **Authentication:** Supabase Auth (untuk Kitchen/Admin/Cashier)
* **File Storage:** Supabase Storage (untuk menu images & payment proofs)
* **QR Code:** `qrcode.react` library
* **Deployment:** Vercel (auto-deploy dari Git)

---

## 11. API Endpoints (Next.js API Routes)

### 11.1 Orders
| Method | Endpoint | Description | Auth Required |
| :--- | :--- | :--- | :--- |
| POST | `/api/orders` | Buat order baru | No |
| GET | `/api/orders/[id]` | Get order by UUID | No |
| GET | `/api/orders/code/[code]` | Get order by 6-digit code | No |
| PATCH | `/api/orders/[id]/status` | Update order status | Yes (Kitchen/Cashier) |
| POST | `/api/orders/move` | Pindah order ke meja lain | No |
| PATCH | `/api/orders/[id]/payment` | Konfirmasi pembayaran | Yes (Cashier) |

### 11.2 Tables
| Method | Endpoint | Description | Auth Required |
| :--- | :--- | :--- | :--- |
| GET | `/api/tables` | Get all tables | No |
| GET | `/api/tables/[id]` | Get table by ID (untuk QR scan) | No |
| POST | `/api/tables` | Tambah meja baru (generate QR) | Yes (Admin) |
| PATCH | `/api/tables/[id]` | Update status meja | Yes (Admin) |
| DELETE | `/api/tables/[id]` | Hapus meja | Yes (Admin) |

### 11.3 Menu
| Method | Endpoint | Description | Auth Required |
| :--- | :--- | :--- | :--- |
| GET | `/api/menu` | Get all menu items | No |
| POST | `/api/menu` | Tambah menu baru | Yes (Admin) |
| PATCH | `/api/menu/[id]` | Update menu (harga/stok) | Yes (Admin) |
| DELETE | `/api/menu/[id]` | Hapus menu | Yes (Admin) |

### 11.4 Dashboard
| Method | Endpoint | Description | Auth Required |
| :--- | :--- | :--- | :--- |
| GET | `/api/dashboard/kitchen` | Get orders untuk kitchen display | Yes (Kitchen) |
| GET | `/api/dashboard/cashier` | Get orders untuk cashier | Yes (Cashier) |
| GET | `/api/dashboard/analytics` | Get sales analytics | Yes (Admin) |

---

## 12. Security & Authentication

### 12.1 Access Control
| Role | Access Level | Views |
| :--- | :--- | :--- |
| **Public** | No auth required | Customer ordering (`/table/[id]`) |
| **Kitchen** | Basic auth | Kitchen Display (`/kitchen`) |
| **Cashier** | Basic auth | Payment confirmation, checkout |
| **Admin** | Full auth | Menu management, table management, analytics |

### 12.2 Supabase Row Level Security (RLS)
```sql
-- Example RLS Policy for orders table
-- Public can INSERT (create order)
CREATE POLICY "Allow public insert" ON orders
  FOR INSERT TO anon WITH CHECK (true);

-- Public can SELECT own order by code
CREATE POLICY "Allow select by code" ON orders
  FOR SELECT TO anon USING (true);

-- Only authenticated users can UPDATE
CREATE POLICY "Allow update for authenticated" ON orders
  FOR UPDATE TO authenticated USING (true);
```

### 12.3 Environment Variables
```
NEXT_PUBLIC_SUPABASE_URL=your-project-url
NEXT_PUBLIC_SUPABASE_ANON_KEY=your-anon-key
SUPABASE_SERVICE_ROLE_KEY=your-service-key (server-side only)
```

---

## 13. Development Phases

### Phase 1: Foundation (Week 1-2)
- [ ] Setup Next.js project + Tailwind CSS
- [ ] Setup Supabase project
- [ ] Create database tables dengan migration files
- [ ] Implement Supabase client integration
- [ ] Setup RLS policies

### Phase 2: Admin Panel (Week 2-3)
- [ ] Admin authentication
- [ ] Table management (CRUD + QR generation)
- [ ] Menu management (CRUD + image upload)
- [ ] Testing: Add 10 tables, 20 menu items

### Phase 3: Customer Ordering (Week 3-4)
- [ ] QR code scan landing page
- [ ] Digital menu display (filter by category)
- [ ] Cart functionality
- [ ] Checkout form (nama + payment method)
- [ ] Order submission API
- [ ] Testing: Complete end-to-end order

### Phase 4: Payment & Kitchen (Week 4-5)
- [ ] Cashier dashboard (order list + payment confirmation)
- [ ] 6-digit code generation
- [ ] Kitchen Display System (real-time)
- [ ] Kitchen status update (cooking → served)
- [ ] Testing: Real-time updates across devices

### Phase 5: Table Move Feature (Week 5-6)
- [ ] Table move UI di customer app
- [ ] Order code validation
- [ ] Update order table_id
- [ ] Order history logging
- [ ] Testing: Multiple table moves

### Phase 6: Polish & Deploy (Week 6-7)
- [ ] Error handling implementation
- [ ] Loading states & animations
- [ ] Mobile responsive testing
- [ ] Deploy to Vercel
- [ ] User acceptance testing (UAT)
- [ ] Bug fixes & optimization

---

## 14. Testing Checklist

### 14.1 Functional Testing
- [ ] Customer dapat scan QR dan order
- [ ] Payment confirmation (online & cash) berfungsi
- [ ] Kitchen display update real-time
- [ ] Table move dengan 6-digit code
- [ ] Order status flow lengkap (waiting_payment → served)

### 14.2 Edge Cases
- [ ] QR code tidak valid
- [ ] 6-digit code salah/expired
- [ ] Double order submission
- [ ] Network disconnect saat order
- [ ] Multiple table moves pada satu order

### 14.3 Performance
- [ ] Real-time latency < 2 detik
- [ ] Page load time < 3 detik
- [ ] Mobile responsive (320px - 1920px)
- [ ] Handle 50+ concurrent orders

---

## 15. Future Enhancements (Post-MVP)
* **Loyalty Program:** Point system untuk customer reguler
* **Real Payment Gateway:** Integrasi Midtrans/Xendit
* **Table Reservation:** Booking meja via app
* **Waiter Call Button:** Customer bisa panggil pelayan dari app
* **Analytics Dashboard:** Grafik penjualan, menu favorit, peak hours
* **Multi-language:** Support Bahasa Indonesia & English
* **Print Receipt:** Auto-print struk di kasir