-- ─────────────────────────────────────────────────────────────────────────────
-- Ecomora — 015_payout_accounts
-- ─────────────────────────────────────────────────────────────────────────────
-- Run this FIFTEENTH, after 001–014.
--
-- Saved payout accounts for withdrawals (the "Add Bank Account" page):
--
--   * `payout_accounts` stores up to TWO destinations per user, each one a
--     payout method (USDT TRC20 address, Binance ID or Binance email).
--   * Clients can only read their own rows. Saving and deleting go through
--     `save_payout_account()` / `delete_payout_account()`, which validate the
--     destination exactly like `request_withdrawal()` and enforce the limit
--     while holding the profile row lock (so two requests cannot race past 2).
--
-- Purely additive.
-- ─────────────────────────────────────────────────────────────────────────────

create table if not exists public.payout_accounts (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references public.profiles (id) on delete cascade,
  method text not null check (method in ('usdt_trc20', 'binance_id', 'binance_email')),
  destination text not null,
  created_at timestamptz not null default now(),
  unique (user_id, method, destination)
);

create index if not exists payout_accounts_user_idx
  on public.payout_accounts (user_id, created_at);

alter table public.payout_accounts enable row level security;

drop policy if exists payout_accounts_select_own on public.payout_accounts;
create policy payout_accounts_select_own on public.payout_accounts
  for select to authenticated using (auth.uid() = user_id);

revoke insert, update, delete on public.payout_accounts from anon, authenticated;
grant select on public.payout_accounts to authenticated;

-- ── Save a payout account (max 2, validated destination) ────────────────────
create or replace function public.save_payout_account(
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
  v_destination text := btrim(coalesce(p_destination, ''));
  v_count integer;
  v_id uuid;
begin
  if v_user is null then
    raise exception 'not_authenticated';
  end if;

  if p_method is null or p_method not in ('usdt_trc20', 'binance_id', 'binance_email') then
    raise exception 'invalid_method';
  end if;

  if p_method = 'usdt_trc20' then
    if v_destination !~ '^T[1-9A-HJ-NP-Za-km-z]{33}$' then
      raise exception 'invalid_destination';
    end if;
  elsif p_method = 'binance_id' then
    if v_destination !~ '^[0-9]{5,20}$' then
      raise exception 'invalid_destination';
    end if;
  else
    v_destination := lower(v_destination);
    if char_length(v_destination) > 254
       or v_destination !~ '^[a-z0-9._%+-]+@[a-z0-9.-]+\.[a-z]{2,}$' then
      raise exception 'invalid_destination';
    end if;
  end if;

  -- Serialise per user so the two-account limit cannot be bypassed by
  -- simultaneous saves.
  perform 1 from public.profiles where id = v_user for update;
  if not found then
    raise exception 'not_authenticated';
  end if;

  if exists (
    select 1 from public.payout_accounts
     where user_id = v_user and method = p_method and destination = v_destination
  ) then
    raise exception 'already_saved';
  end if;

  select count(*) into v_count from public.payout_accounts where user_id = v_user;
  if v_count >= 2 then
    raise exception 'limit_reached';
  end if;

  insert into public.payout_accounts (user_id, method, destination)
  values (v_user, p_method, v_destination)
  returning id into v_id;

  return v_id;
end;
$$;

revoke all on function public.save_payout_account(text, text) from public, anon;
grant execute on function public.save_payout_account(text, text) to authenticated;

-- ── Delete one of your own payout accounts ───────────────────────────────────
create or replace function public.delete_payout_account(p_id uuid)
returns void
language plpgsql
security definer
set search_path = public
as $$
declare
  v_user uuid := auth.uid();
begin
  if v_user is null then
    raise exception 'not_authenticated';
  end if;

  delete from public.payout_accounts where id = p_id and user_id = v_user;
  if not found then
    raise exception 'not_found';
  end if;
end;
$$;

revoke all on function public.delete_payout_account(uuid) from public, anon;
grant execute on function public.delete_payout_account(uuid) to authenticated;
