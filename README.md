# Ranna Admin — Restaurant Management Portal

A full-stack multi-branch restaurant admin panel for **Ranna Restaurant Group** (5 London branches).

Built with **Next.js 14 App Router**, **Supabase**, **Tailwind CSS**, and **shadcn/ui**.

---

## Features

| Module | Description |
|---|---|
| **Auth** | Email/password login via Supabase Auth with 3 roles: Admin, Manager, Staff |
| **Dashboard** | Summary cards, branch overview table (admin), recent activity |
| **Document Vault** | Upload PDFs to Supabase Storage, tag by category, expiry tracking |
| **Compliance Tracker** | Traffic light status, mark as reviewed, add notes |
| **Digital Log Forms** | 10 form types: temperature logs, checklists, EOD reports, etc. |
| **Stock & Orders** | Supplier management, WhatsApp/email order sending, scheduling |
| **HR & Onboarding** | Staff profiles, 10 HR forms, form status tracking |
| **Training Centre** | Video-based modules, completion tracking, manager overview |
| **Visitor Log** | Sign-in/out with time tracking, daily date filter |
| **Store Display** | Monthly checklist of 30+ required posters/signage |
| **Notifications** | Real-time bell notifications, daily cron job alerts |
| **Settings** | User management, branch overview (admin only) |

---

## Setup

### 1. Clone & Install

```bash
git clone <repo>
cd ranna-admin
npm install
```

### 2. Supabase Setup

1. Create a new project at [supabase.com](https://supabase.com)
2. Run `supabase/schema.sql` in the Supabase SQL Editor
3. Run `supabase/seed.sql` to populate branches, store display items, and training modules
4. Create storage buckets in the Supabase Dashboard:
   - `documents` (private)
   - `staff-documents` (private)
   - `visitor-docs` (private)
   - `store-display-photos` (private)
5. Add storage policies (see comments at bottom of `schema.sql`)

### 3. Environment Variables

Copy `.env.local.example` to `.env.local` and fill in your values:

```bash
cp .env.local.example .env.local
```

```env
NEXT_PUBLIC_SUPABASE_URL=https://your-project.supabase.co
NEXT_PUBLIC_SUPABASE_ANON_KEY=your-anon-key
SUPABASE_SERVICE_ROLE_KEY=your-service-role-key
CRON_SECRET=your-random-secret
```

### 4. Create Test Users

In Supabase Dashboard → Authentication → Users, create:

| Email | Password | Role |
|---|---|---|
| muthukumarperso@gmail.com | Admin1234! | admin |
| muthukumarm.2903@gmail.com | Manager1234! | manager |
| sureshsatheesh29@gmail.com | Staff1234! | staff |

Then run this SQL to create their profiles (replace UUIDs with actual auth user IDs):

```sql
INSERT INTO users (id, name, email, role, branch_id) VALUES
  ('<admin-auth-id>', 'Alex Admin', 'muthukumarperso@gmail.com', 'admin', NULL),
  ('<manager-auth-id>', 'Maya Manager', 'muthukumarm.2903@gmail.com', 'manager', 'b1000000-0000-0000-0000-000000000001'),
  ('<staff-auth-id>', 'Sam Staff', 'sureshsatheesh29@gmail.com', 'staff', 'b1000000-0000-0000-0000-000000000001');
```

### 5. Run Development Server

```bash
npm run dev
```

Open [http://localhost:3000](http://localhost:3000)

---

## Deploy to Vercel

1. Push to GitHub
2. Import repo in [Vercel Dashboard](https://vercel.com/new)
3. Add all environment variables from `.env.local`
4. Add `CRON_SECRET` environment variable
5. Deploy!

The daily notification cron job runs automatically at 8am UTC via `vercel.json`.

To trigger the cron manually:
```bash
curl -H "Authorization: Bearer YOUR_CRON_SECRET" https://your-app.vercel.app/api/cron/notifications
```

---

## Project Structure

```
/app
  /(app)/           # Authenticated pages (with Sidebar + Navbar layout)
    dashboard/
    documents/
    compliance/
    logs/
    orders/
    hr/
    training/
    visitors/
    store-display/
    notifications/
    settings/
  /auth/
    login/
    callback/
  /api/
    cron/notifications/
/components
  /ui/              # shadcn/ui components
  /shared/          # Sidebar, Navbar, PageHeader, StatusBadge, EmptyState
/hooks              # useAuth, useBranch, useNotifications
/lib
  /supabase/        # Browser and server Supabase clients
  /validations/     # Zod schemas
  utils.ts
/types
  database.ts       # TypeScript types for all tables
/supabase
  schema.sql        # Full database schema with RLS
  seed.sql          # Seed data for branches, display items, training
```

---

## Tech Stack

- **Framework**: Next.js 14 (App Router)
- **Database**: Supabase (PostgreSQL + RLS)
- **Auth**: Supabase Auth
- **Storage**: Supabase Storage
- **Styling**: Tailwind CSS
- **UI Components**: Radix UI / shadcn-style
- **Forms**: React Hook Form + Zod
- **Notifications**: Sonner (toast) + Supabase Realtime
- **Deployment**: Vercel (with Cron Jobs)

---

## Roles & Permissions

| Feature | Admin | Manager | Staff |
|---|---|---|---|
| See all branches | YES | NO | NO |
| Upload documents | YES | YES | NO |
| Submit log forms | YES | YES | YES |
| Log visitors | YES | YES | YES |
| Manage staff / HR | YES | YES | NO |
| Manage orders | YES | YES | View |
| Mark training complete | NO | NO | YES |
| Store display sign-off | YES | YES | View |
| Settings / user mgmt | YES | NO | NO |

---

## Supabase Auth Setup
1. Go to supabase.com → your project → Authentication → Providers
2. Enable Email provider — no changes needed
3. Enable Google provider:
   - Go to console.cloud.google.com → Create OAuth 2.0 credentials
   - Authorised redirect URI: https://<your-project-ref>.supabase.co/auth/v1/callback
   - Copy Client ID and Client Secret into Supabase Google provider settings
4. Go to Authentication → URL Configuration:
   - Site URL: http://localhost:3000 (dev) / your production URL (prod)
   - Redirect URLs: add http://localhost:3000/auth/callback
5. Create the 3 test users in Supabase → Authentication → Users → Add User:
   - muthukumarperso@gmail.com / admin123
   - muthukumarm.2903@gmail.com / manager123
   - sureshsatheesh29@gmail.com / staff123

