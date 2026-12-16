-- ─────────────────────────────────────────────────────────────────────────────
-- Ecomora — 008_plans_catalog
-- ─────────────────────────────────────────────────────────────────────────────
-- Run this file EIGHTH, after 001–007.
--
-- Adds the approved package catalogue fields to `public.plans` and seeds the
-- eight USDT packages. Purely additive: no existing column, row, referral code,
-- profile, ledger entry or relationship is modified or removed.
--
-- Package model (approved):
--   * One fixed price per package (USDT).
--   * A fixed daily return (USDT) paid for 30 days.
--   * All packages are published in the user panel.
-- ─────────────────────────────────────────────────────────────────────────────

-- ── 1. Catalogue columns ─────────────────────────────────────────────────────
alter table public.plans
  add column if not exists slug text,
  add column if not exists price numeric(12,2),
  add column if not exists daily_return numeric(12,2),
  add column if not exists duration_days integer default 30,
  add column if not exists currency text default 'USDT',
  add column if not exists sort_order integer default 0,
  add column if not exists updated_at timestamptz not null default now();

-- A slug keeps package identity stable for the UI and future updates.
create unique index if not exists plans_slug_key on public.plans (slug);

-- ── 2. Guard rails (idempotent) ──────────────────────────────────────────────
do $$
begin
  if not exists (select 1 from pg_constraint where conname = 'plans_price_positive') then
    alter table public.plans
      add constraint plans_price_positive check (price is null or price > 0);
  end if;

  if not exists (select 1 from pg_constraint where conname = 'plans_daily_return_non_negative') then
    alter table public.plans
      add constraint plans_daily_return_non_negative check (daily_return is null or daily_return >= 0);
  end if;

  if not exists (select 1 from pg_constraint where conname = 'plans_duration_positive') then
    alter table public.plans
      add constraint plans_duration_positive check (duration_days is null or duration_days > 0);
  end if;
end $$;

-- ── 3. Seed the approved packages ────────────────────────────────────────────
-- Re-running this file refreshes the package numbers without duplicating rows
-- (upsert on slug). Existing user rows are never touched.
insert into public.plans
  (slug, name, description, price, daily_return, duration_days, currency, sort_order, is_published)
values
  ('bronze', 'Bronze', 'A simple starting package with a fixed daily return.',            3.00,  0.20, 30, 'USDT', 1, true),
  ('copper', 'Copper', 'A small step up with a higher daily payout.',                      5.00,  0.34, 30, 'USDT', 2, true),
  ('silver', 'Silver', 'A balanced package for steady daily returns.',                     8.00,  0.54, 30, 'USDT', 3, true),
  ('gold',   'Gold',   'Our most popular package for growing returns.',                   18.00,  1.21, 30, 'USDT', 4, true),
  ('elite',  'Elite',  'A premium package with a stronger daily payout.',                 35.00,  2.35, 30, 'USDT', 5, true),
  ('pro',    'Pro',    'Built for committed investors seeking higher returns.',           70.00,  4.69, 30, 'USDT', 6, true),
  ('master', 'Master', 'A high-tier package with a substantial daily return.',           150.00, 10.05, 30, 'USDT', 7, true),
  ('legend', 'Legend', 'The flagship package for maximum daily returns.',                300.00, 20.10, 30, 'USDT', 8, true)
on conflict (slug) do update set
  name          = excluded.name,
  description   = excluded.description,
  price         = excluded.price,
  daily_return  = excluded.daily_return,
  duration_days = excluded.duration_days,
  currency      = excluded.currency,
  sort_order     = excluded.sort_order,
  is_published   = excluded.is_published,
  updated_at     = now();

-- Verify with:
--   select slug, name, price, daily_return, duration_days, currency
--   from public.plans order by sort_order;                                  -- expect 8 rows
