-- ─────────────────────────────────────────────────────────────────────────────
-- Ecomora — 010_purchase_flow
-- ─────────────────────────────────────────────────────────────────────────────
-- Run this file TENTH, after 001–009.
--
-- Turns the package catalogue into a working purchase flow:
--   * `purchase_plan(plan_id)` — the only way a user can buy a package.
--     It locks the profile row, checks the available balance (settled ledger
--     minus pending/approved withdrawal requests) and then, in one
--     transaction, creates an `active` investment and writes a matching
--     negative `investment` ledger entry. Nothing is client-writable.
--   * `user_investments` gains the snapshot fields needed to track a package
--     after purchase (price paid, daily return, duration, credited days).
--   * `ledger_entries.kind` gains `investment` so purchases are recorded as
--     their own kind instead of a generic adjustment.
--
-- Purely additive: no existing table, row, function or referral relationship
-- is modified or removed.
-- ─────────────────────────────────────────────────────────────────────────────

-- ── 1. Investment snapshot / progress columns ────────────────────────────────
alter table public.user_investments
  add column if not exists price_paid numeric(12,2),
  add column if not exists daily_return numeric(12,2),
  add column if not exists duration_days integer default 30,
  add column if not exists days_credited integer not null default 0,
  add column if not exists last_claimed_on date,
  add column if not exists updated_at timestamptz not null default now();

create index if not exists user_investments_user_idx
  on public.user_investments (user_id, created_at desc);

create index if not exists user_investments_status_idx
  on public.user_investments (status);

-- ── 2. Ledger kind: allow `investment` ───────────────────────────────────────
-- A purchase is a debit (negative amount), exactly like a withdrawal.
alter table public.ledger_entries drop constraint if exists ledger_entries_kind_check;
alter table public.ledger_entries
  add constraint ledger_entries_kind_check
  check (kind in ('deposit', 'withdrawal', 'earning', 'commission', 'reward', 'adjustment', 'investment'));

-- ── 3. Purchase a package (server-side balance check) ────────────────────────
create or replace function public.purchase_plan(p_plan_id uuid)
returns uuid
language plpgsql
security definer
set search_path = public
as $fn$
declare
  v_user uuid := auth.uid();
  v_plan public.plans%rowtype;
  v_balance numeric;
  v_reserved numeric;
  v_available numeric;
  v_investment uuid;
begin
  if v_user is null then
    raise exception 'not_authenticated';
  end if;

  select * into v_plan
    from public.plans
   where id = p_plan_id
     and is_published;

  if not found then
    raise exception 'plan_not_found';
  end if;

  if v_plan.price is null or v_plan.price <= 0 then
    raise exception 'plan_unavailable';
  end if;

  -- One purchase at a time per user: the balance check and the inserts below
  -- cannot race another request from the same account.
  perform 1 from public.profiles where id = v_user for update;

  select coalesce(sum(amount), 0)
    into v_balance
    from public.ledger_entries
   where user_id = v_user
     and status = 'settled';

  select coalesce(sum(amount), 0)
    into v_reserved
    from public.withdrawal_requests
   where user_id = v_user
     and status in ('pending', 'approved');

  v_available := v_balance - v_reserved;

  if v_available < v_plan.price then
    raise exception 'insufficient_balance';
  end if;

  insert into public.user_investments (
    user_id,
    plan_id,
    status,
    starts_at,
    ends_at,
    price_paid,
    daily_return,
    duration_days,
    days_credited
  )
  values (
    v_user,
    v_plan.id,
    'active',
    now(),
    now() + make_interval(days => coalesce(v_plan.duration_days, 30)),
    v_plan.price,
    coalesce(v_plan.daily_return, 0),
    coalesce(v_plan.duration_days, 30),
    0
  )
  returning id into v_investment;

  -- The purchase is paid from the customer balance: a settled negative row.
  insert into public.ledger_entries (user_id, kind, amount, reference_id, status)
  values (v_user, 'investment', -v_plan.price, v_investment, 'settled');

  return v_investment;
end;
$fn$;

revoke all on function public.purchase_plan(uuid) from public, anon;
grant execute on function public.purchase_plan(uuid) to authenticated;

-- Verify with:
--   select proname from pg_proc where proname = 'purchase_plan';            -- 1
--   select kind from pg_constraint
--    where conname = 'ledger_entries_kind_check';                           -- includes investment
--   select count(*) from public.user_investments;                           -- unchanged
