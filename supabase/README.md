# Supabase Database Setup — Step by Step

## Step 1 — Run Schema
1. Go to https://app.supabase.com → your project
2. Left sidebar → SQL Editor → New Query
3. Copy entire contents of /supabase/schema.sql
4. Paste and click Run
5. Should show: "Success. No rows returned"

## Step 2 — Create Auth Users
1. Go to Authentication → Users
2. Click "Add User" → "Create New User"
3. Add each user one by one:

   Email: admin@ranna.co.uk
   Password: admin123
   ✅ Tick "Auto Confirm User"
   Click Create User

   Email: manager@ranna.co.uk
   Password: manager123
   ✅ Tick "Auto Confirm User"
   Click Create User

   Email: staff@ranna.co.uk
   Password: staff123
   ✅ Tick "Auto Confirm User"
   Click Create User

## Step 3 — Verify Auth Users Created
Run this in SQL Editor to confirm all 3 exist:

select id, email, created_at
from auth.users
where email in (
  'admin@ranna.co.uk',
  'manager@ranna.co.uk',
  'staff@ranna.co.uk'
);

You should see 3 rows. UUID is auto-generated — you do NOT need to copy it.

## Step 4 — Run Seed
1. SQL Editor → New Query
2. Copy entire contents of /supabase/seed.sql
3. Paste and click Run
4. Should show notices:
   "Seed completed successfully."
   "Admin UUID: xxxxxxxx-xxxx-xxxx-xxxx-xxxxxxxxxxxx"
   "Manager UUID: xxxxxxxx-..."
   "Staff UUID: xxxxxxxx-..."

If you see an error like:
"User admin@ranna.co.uk not found in auth.users"
→ Go back to Step 2 and create that user first.

## Step 5 — Verify Profiles Created
Run in SQL Editor:

select id, user_id, email, role, branch, is_active
from public.profiles;

Should show 3 rows:
admin@ranna.co.uk    | owner   | null
manager@ranna.co.uk  | manager | Dalston
staff@ranna.co.uk    | staff   | Dalston

## Step 6 — Add Keys to .env.local
Project Settings → API:

NEXT_PUBLIC_SUPABASE_URL=https://xxxx.supabase.co
NEXT_PUBLIC_SUPABASE_ANON_KEY=eyJxxx...

## Step 7 — Test Login
1. npm run dev
2. Go to http://localhost:3000/login
3. Sign in with admin@ranna.co.uk / admin123
4. Should redirect to /dashboard with owner sidebar
5. Repeat for manager and staff

## Troubleshooting

Problem: "Invalid email or password"
Fix: Make sure user was created in Step 2 with Auto Confirm ticked

Problem: "Account setup incomplete"
Fix: Run seed.sql again — profile row is missing

Problem: "Account setup incomplete: permission denied for schema public"
Fix: Go to SQL Editor, copy and run the new permissions grant section from the bottom of `/supabase/schema.sql`.

Problem: Sidebar shows wrong role
Fix: Clear localStorage in browser DevTools → Application → Local Storage → Clear All → Login again

