-- ================================================
-- RANNA ADMIN — FINANCE MODULE EXTRA COLUMNS
-- Add missing columns to finance_eod_reports & platform_payouts
-- ================================================

-- 1. Alter finance_eod_reports table
alter table public.finance_eod_reports add column if not exists tip_card numeric(10,2) default 0;
alter table public.finance_eod_reports add column if not exists tip_cash numeric(10,2) default 0;
alter table public.finance_eod_reports add column if not exists just_eat_delivery numeric(10,2) default 0;
alter table public.finance_eod_reports add column if not exists uber_delivery numeric(10,2) default 0;
alter table public.finance_eod_reports add column if not exists total_ranna_store_orders int default 0;
alter table public.finance_eod_reports add column if not exists total_ranna_online_orders int default 0;
alter table public.finance_eod_reports add column if not exists total_je_orders int default 0;
alter table public.finance_eod_reports add column if not exists total_uber_orders int default 0;
alter table public.finance_eod_reports add column if not exists total_deliveroo_orders int default 0;
alter table public.finance_eod_reports add column if not exists other_cash_in_bag numeric(10,2) default 0;
alter table public.finance_eod_reports add column if not exists other_cash_reason text;
alter table public.finance_eod_reports add column if not exists discount numeric(10,2) default 0;
alter table public.finance_eod_reports add column if not exists loyalty_discount numeric(10,2) default 0;
alter table public.finance_eod_reports add column if not exists collection_discount numeric(10,2) default 0;
alter table public.finance_eod_reports add column if not exists pointers_discount numeric(10,2) default 0;
alter table public.finance_eod_reports add column if not exists voucher_discount numeric(10,2) default 0;
alter table public.finance_eod_reports add column if not exists charity numeric(10,2) default 0;
alter table public.finance_eod_reports add column if not exists staff_discount numeric(10,2) default 0;
alter table public.finance_eod_reports add column if not exists total_refund numeric(10,2) default 0;
alter table public.finance_eod_reports add column if not exists total_refund_count int default 0;
alter table public.finance_eod_reports add column if not exists refund_reason text;
alter table public.finance_eod_reports add column if not exists card_expense numeric(10,2) default 0;
alter table public.finance_eod_reports add column if not exists cash_tip_expense numeric(10,2) default 0;
alter table public.finance_eod_reports add column if not exists expense_sheet_completed boolean default false;
alter table public.finance_eod_reports add column if not exists any_other_loss numeric(10,2) default 0;
alter table public.finance_eod_reports add column if not exists loss_reason text;
alter table public.finance_eod_reports add column if not exists ranna_week text;
alter table public.finance_eod_reports add column if not exists finance_week text;

-- 2. Alter platform_payouts table
alter table public.platform_payouts add column if not exists settlement_start_date date;
alter table public.platform_payouts add column if not exists settlement_end_date date;
