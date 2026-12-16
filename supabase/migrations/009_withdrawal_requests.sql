-- ─────────────────────────────────────────────────────────────────────────────
-- Ecomora — 009_withdrawal_requests
-- ─────────────────────────────────────────────────────────────────────────────
-- Run this file NINTH, after 001–008.
--
-- Adds user withdrawal requests and the safe RPC that creates them.
-- Purely additive: no existing table, row or function is removed.
--
-- Rules (approved):
--   * Minimum withdrawal: 0.60 USDT.
--   * Payout methods: USDT (TRC20), Binance ID, or Binance email — nothing else.
--   * A request never moves money. It is inserted as `pending` and is reviewed
--     before any payout. Balances are still derived from the immutable ledger.
--   * Users can only create requests through `request_withdrawal()`, which
--     checks the balance server-side. Direct client inserts are not allowed.
-- ─────────────────────────────────────────────────────────────────────────────

-- ── 1. Table ─────────────────────────────────────────────────────────────────
create table if not exists public.withdrawal_requests (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references public.profiles (id) on delete cascade,
  amount numeric(12,2) not null check (amount >= 0.60),
  method text not null check (method in ('usdt_trc20', 'binance_id', 'binance_email')),
  destination text not null check (char_length(btrim(destination)) between 3 and 200),
  status text not null default 'pending'
    check (status in ('pending', 'approved', 'rejected', 'paid')),
  admin_note text,
  reviewed_at timestamptz,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create index if not exists withdrawal_requests_user_idx
  on public.withdrawal_requests (user_id, created_at desc);

create index if not exists withdrawal_requests_status_idx
  on public.withdrawal_requests (status);

-- ── 2. Row Level Security ────────────────────────────────────────────────────
alter table public.withdrawal_requests enable row level security;

drop policy if exists withdrawal_requests_select_own on public.withdrawal_requests;
create policy withdrawal_requests_select_own on public.withdrawal_requests
  for select to authenticated
  using (auth.uid() = user_id);

-- Inserts/updates/deletes go through the SECURITY DEFINER function below (or
-- a future admin backend). Clients never write this table directly.
revoke insert, update, delete on public.withdrawal_requests from anon, authenticated;
grant select on public.withdrawal_requests to authenticated;

-- ── 3. Create a withdrawal request (server-side balance check) ───────────────
create or replace function public.request_withdrawal(
  p_amount numeric,
  p_method text,
  p_destination text
)
returns uuid
language plpgsql
security definer
set search_path = public
as $$
declare
  v_user uuid := auth.uid();
  v_balance numeric;
  v_pending numeric;
  v_destination text := btrim(coalesce(p_destination, ''));
  v_id uuid;
begin
  if v_user is null then
    raise exception 'not_authenticated';
  end if;

  if p_amount is null or p_amount < 0.60 then
    raise exception 'below_minimum';
  end if;

  if p_method is null or p_method not in ('usdt_trc20', 'binance_id', 'binance_email') then
    raise exception 'invalid_method';
  end if;

  if char_length(v_destination) < 3 or char_length(v_destination) > 200 then
    raise exception 'invalid_destination';
  end if;

  -- Serialise requests per user so two rapid submissions cannot both pass the
  -- balance check against the same available amount.
  perform 1 from public.profiles where id = v_user for update;

  select coalesce(sum(amount), 0)
    into v_balance
    from public.ledger_entries
   where user_id = v_user
     and status = 'settled';

  select coalesce(sum(amount), 0)
    into v_pending
    from public.withdrawal_requests
   where user_id = v_user
     and status in ('pending', 'approved');

  if v_balance - v_pending < round(p_amount, 2) then
    raise exception 'insufficient_balance';
  end if;

  insert into public.withdrawal_requests (user_id, amount, method, destination)
  values (v_user, round(p_amount, 2), p_method, v_destination)
  returning id into v_id;

  return v_id;
end;
$$;

revoke all on function public.request_withdrawal(numeric, text, text) from public, anon;
grant execute on function public.request_withdrawal(numeric, text, text) to authenticated;

-- Verify with:
--   select count(*) from public.withdrawal_requests;                        -- expect 0
--   select proname from pg_proc
--    where proname = 'request_withdrawal';                                  -- expect 1
