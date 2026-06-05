# Supabase Setup — Ranna Admin

## 1. Create Project
- Go to https://app.supabase.com
- New project → name: ranna-admin

## 2. Create These 3 Users in Supabase Auth
Go to Authentication → Users → Add User (enable "Auto Confirm User"):

| Email | Password | Role (in app) |
|---|---|---|
| admin@ranna.co.uk | admin123 | owner |
| manager@ranna.co.uk | manager123 | manager |
| staff@ranna.co.uk | staff123 | staff |

## 3. Copy Keys to .env.local
Go to Project Settings → API:
- Project URL → NEXT_PUBLIC_SUPABASE_URL
- anon public key → NEXT_PUBLIC_SUPABASE_ANON_KEY

## 4. No other database tables needed yet
All app data is static mock data for now.
Only Supabase Auth is connected at this stage.
Database tables will be added later module by module.
