# BurjoSmart - Sistem Informasi Manajemen Burjo

Digital ordering system untuk Burjo Raya dengan fitur QR code ordering, Kitchen Display System, dan payment management.

## Tech Stack

- **Frontend:** Next.js 14 (App Router) + TypeScript
- **Styling:** Tailwind CSS
- **Database:** Supabase (PostgreSQL)
- **Real-time:** Supabase Realtime Subscriptions
- **Deployment:** Vercel

## Project Structure

```
BurjoOS/
├── app/                      # Next.js App Router
│   ├── page.tsx             # Homepage
│   ├── layout.tsx           # Root layout
│   ├── globals.css          # Global styles
│   ├── table/[id]/          # Customer ordering (QR scan)
│   ├── kitchen/             # Kitchen Display System
│   ├── cashier/             # Cashier dashboard
│   └── admin/               # Admin panel
├── lib/
│   └── supabase/            # Supabase client utilities
│       ├── client.ts        # Browser client
│       ├── server.ts        # Server client
│       └── middleware.ts    # Auth middleware
├── supabase/
│   ├── migrations/          # Database migrations
│   │   ├── 20251127_initial_schema.sql
│   │   └── 20251127_rls_policies.sql
│   └── README.md            # Database setup instructions
├── middleware.ts            # Next.js middleware
└── .env.local              # Environment variables
```

## Getting Started

### 1. Prerequisites

- Node.js 18+ installed
- Supabase account
- Git

### 2. Installation

```bash
# Clone the repository
git clone <your-repo-url>
cd BurjoOS

# Install dependencies
npm install

# Copy environment variables
cp .env.local.example .env.local
```

### 3. Environment Setup

Edit `.env.local` with your Supabase credentials:

```env
NEXT_PUBLIC_SUPABASE_URL=your-project-url
NEXT_PUBLIC_SUPABASE_ANON_KEY=your-anon-key
```

### 4. Database Setup

Follow the instructions in `supabase/README.md` to:
1. Run initial schema migration
2. Run RLS policies migration
3. Enable realtime replication

### 5. Run Development Server

```bash
npm run dev
```

Open [http://localhost:3000](http://localhost:3000) to see the app.

## Features

### Phase 1 (MVP) - Currently In Development ✅

- [x] Project setup (Next.js + Supabase)
- [x] Database schema with migrations
- [x] RLS policies and security
- [ ] Admin panel (table & menu management)
- [ ] QR code generation for tables
- [ ] Customer ordering interface
- [ ] Kitchen Display System (real-time)
- [ ] Cashier payment confirmation
- [ ] Table move feature

### Completed Features

✅ **Database Schema:**
- Tables (meja) with UUID for QR codes
- Menu items (makanan & minuman)
- Orders with 6-digit alphanumeric codes
- Order details with price snapshots
- Order history for audit trail

✅ **Real-time Setup:**
- Supabase client integration (client & server)
- Middleware for authentication
- RLS policies for security

✅ **Helper Functions:**
- Auto-generate unique order codes
- Auto-log order changes to history

### Customer Flow

1. Scan QR code di meja → `/table/[id]`
2. Browse menu & add to cart
3. Checkout (input nama + pilih metode pembayaran)
4. Dapat 6-digit code setelah payment confirmed
5. Track order status (cooking → served)

### Kitchen Flow

1. Real-time order notifications
2. View order details (meja, nama, items)
3. Update status: cooking → served
4. Auto-update customer & cashier

### Cashier Flow

1. Confirm payments (online/cash)
2. Generate 6-digit codes
3. Monitor served orders
4. Complete transactions

## Key Technologies

### Supabase Features Used

- **PostgreSQL Database:** Relational data with foreign keys
- **Row Level Security (RLS):** Secure data access
- **Realtime Subscriptions:** Live updates for Kitchen Display
- **Storage:** For menu images & payment proofs (future)
- **Auth:** Role-based access (admin/kitchen/cashier)

### Next.js Features Used

- **App Router:** Modern routing with layouts
- **Server Components:** Fast initial page loads
- **API Routes:** Backend endpoints
- **Middleware:** Authentication & protected routes

## Development Phases

See `BurjoOS_initial_plan.md` for detailed development roadmap.

**Current Phase:** Phase 1 - Foundation ✅
**Next Phase:** Phase 2 - Admin Panel (table & menu management)

## Database Migrations

All migrations are in `supabase/migrations/`:

1. `20251127_initial_schema.sql` - Tables, indexes, sample data
2. `20251127_rls_policies.sql` - Security policies & functions

Run these in Supabase SQL Editor in order.

## Scripts

```bash
npm run dev      # Start development server
npm run build    # Build for production
npm run start    # Start production server
npm run lint     # Run ESLint
```

## Contributing

This is a university project for Sistem Informasi Manajemen course.

## License

ISC

## Contact

For questions or issues, please create an issue in the repository.

---

**Last Updated:** 2025-11-27
**Version:** 0.1.0 (Phase 1 - Foundation Complete)
