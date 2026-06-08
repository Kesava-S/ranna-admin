-- ================================================
-- MY PROFILE: NOTIFICATION PREFERENCES
-- Run this in Supabase SQL Editor
-- ================================================

create table if not exists public.notification_preferences (
  user_id uuid primary key references auth.users(id) on delete cascade on update cascade,
  email_alerts boolean default true,
  push_notifications boolean default false,
  weekly_summary boolean default true,
  new_store_alerts boolean default false,
  updated_at timestamptz default now()
);

-- Trigger for updated_at
create trigger notification_preferences_updated_at
  before update on public.notification_preferences
  for each row execute function public.handle_updated_at();

-- Enable RLS
alter table public.notification_preferences enable row level security;

-- Policies: Users can only see and manage their own preferences
create policy "Users can view own preferences" 
  on public.notification_preferences for select 
  using (user_id = auth.uid());

create policy "Users can update own preferences" 
  on public.notification_preferences for update 
  using (user_id = auth.uid());

create policy "Users can insert own preferences" 
  on public.notification_preferences for insert 
  with check (user_id = auth.uid());
