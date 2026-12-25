-- ============================================================
-- JurnalProp — Supabase PostgreSQL Schema
-- Jalankan file ini di SQL Editor Supabase sebelum seed.sql
-- ============================================================

-- Extensions
create extension if not exists "pgcrypto";

-- Drop existing tables if resetting (opsional, hati-hati di production)
-- drop table if exists public.trades cascade;
-- drop table if exists public.prop_accounts cascade;

-- 1. Tabel Akun Prop Firm
create table if not exists public.prop_accounts (
  id uuid primary key default gen_random_uuid(),
  slug text not null unique,
  name text not null,
  firm text not null,
  account_number text not null,
  server text not null default 'Demo-Server',
  leverage text not null default '1:100',
  phase text not null check (phase in ('challenge', 'funded')),
  stage_label text not null default 'Phase 1',
  status text not null default 'active' check (status in ('active', 'passed', 'breached', 'paused')),
  initial_balance numeric(14, 2) not null check (initial_balance > 0),
  profit_target_pct numeric(5, 2) not null default 10.00,
  daily_dd_limit_pct numeric(5, 2) not null default 5.00,
  max_loss_limit_pct numeric(5, 2) not null default 10.00,
  profit_split_pct numeric(5, 2) not null default 80.00,
  min_trading_days integer not null default 4,
  historical_max_loss numeric(14, 2) not null default 0.00,
  started_at date not null default current_date,
  reset_time_label text not null default '05:00 WIB (00:00 waktu server)',
  notes text default '',
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

-- 2. Tabel Transaksi / Jurnal Trade
create table if not exists public.trades (
  id uuid primary key default gen_random_uuid(),
  trade_code text not null unique,
  account_id uuid not null references public.prop_accounts(id) on delete cascade,
  pair text not null,
  direction text not null check (direction in ('BUY', 'SELL')),
  session text not null default 'London Open' check (session in ('London Open', 'New York Open', 'London-NY Overlap', 'Asia')),
  entry_time timestamptz not null,
  exit_time timestamptz,
  entry_price numeric(14, 5) not null,
  stop_loss numeric(14, 5) not null,
  take_profit numeric(14, 5) not null,
  exit_price numeric(14, 5),
  lot_size numeric(10, 2) not null default 0.10,
  risk_amount numeric(14, 2) not null default 0.00,
  commission_swap numeric(10, 2) not null default 0.00,
  pips numeric(10, 1) default 0.0,
  mae_pips numeric(10, 1) default 0.0,
  mfe_pips numeric(10, 1) default 0.0,
  rr_ratio numeric(8, 2) not null default 0.00,
  outcome text not null default 'win' check (outcome in ('win', 'loss', 'be', 'open')),
  net_pnl numeric(14, 2) not null default 0.00,
  setup_tags text[] not null default '{}',
  emotion text not null default 'Tenang & Disiplin',
  rule_risk_under_1pct boolean not null default true,
  rule_no_news boolean not null default true,
  rule_daily_dd_safe boolean not null default true,
  rule_followed_plan boolean not null default true,
  rule_no_revenge boolean not null default true,
  discipline_grade text not null default 'A' check (discipline_grade in ('A+', 'A', 'B', 'C', 'D')),
  notes text not null default '',
  review_notes text not null default '',
  entry_images text[] not null default '{}',
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

-- Indexes untuk performa query
create index if not exists idx_trades_account_id on public.trades(account_id);
create index if not exists idx_trades_entry_time on public.trades(entry_time desc);
create index if not exists idx_trades_pair on public.trades(pair);
create index if not exists idx_trades_outcome on public.trades(outcome);
create index if not exists idx_prop_accounts_phase on public.prop_accounts(phase);

-- Trigger auto-update updated_at
create or replace function public.handle_updated_at()
returns trigger
language plpgsql
as $$
begin
  new.updated_at = now();
  return new;
end;
$$;

drop trigger if exists trg_prop_accounts_updated_at on public.prop_accounts;
create trigger trg_prop_accounts_updated_at
  before update on public.prop_accounts
  for each row execute function public.handle_updated_at();

drop trigger if exists trg_trades_updated_at on public.trades;
create trigger trg_trades_updated_at
  before update on public.trades
  for each row execute function public.handle_updated_at();

-- Row Level Security (RLS)
-- Catatan: Backend Express menggunakan SUPABASE_SERVICE_ROLE_KEY yang melewati RLS.
-- Kebijakan anon diaktifkan agar demo read-only aman jika diakses langsung via Supabase anon key.
alter table public.prop_accounts enable row level security;
alter table public.trades enable row level security;

drop policy if exists "Allow public read prop_accounts" on public.prop_accounts;
create policy "Allow public read prop_accounts"
  on public.prop_accounts for select
  using (true);

drop policy if exists "Allow public read trades" on public.trades;
create policy "Allow public read trades"
  on public.trades for select
  using (true);
