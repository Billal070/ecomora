-- ─────────────────────────────────────────────────────────────────────────────
-- Ecomora initial schema — 001_core_schema
-- ─────────────────────────────────────────────────────────────────────────────
-- Run this file FIRST in a fresh Supabase project's SQL Editor, then run
-- 002_rls_policies.sql. See supabase/README.md for full instructions.
--
-- Design notes (no financial rules are encoded here):
--   * There is NO balance column anywhere. Display balances are derived from
--     settled ledger entries only. Nothing in this schema can invent money.
--   * `plans` carries no prices, durations, or return rates. Those columns
--     arrive with the approved business rules in a later migration.
--   * The 20% / 5% / 2% referral rates are provisional UI labels only. No
--     trigger or function computes commissions automatically; commission rows
--     are written later by reviewed backend/admin processes.
--   * No seed data is inserted. Tables start empty.
-- ─────────────────────────────────────────────────────────────────────────────

create extension if not exists "pgcrypto";

-- ── User profiles (one row per auth user, created by trigger) ────────────────
create table if not exists public.profiles (
  id uuid primary key references auth.users (id) on delete cascade,
  email text,
  mobile text,
  display_name text,
  referral_code text unique not null,
  referred_by uuid references public.profiles (id),
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  constraint profiles_no_self_referral check (referred_by is distinct from id)
);

-- ── Investment plan catalogue (empty until business rules are approved) ──────
create table if not exists public.plans (
  id uuid primary key default gen_random_uuid(),
  name text not null,
  description text,
  is_published boolean not null default false,
  created_at timestamptz not null default now()
);

-- ── User investments (structure only; amounts/rules come with approval) ──────
create table if not exists public.user_investments (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references public.profiles (id) on delete cascade,
  plan_id uuid references public.plans (id),
  status text not null default 'active' check (status in ('active', 'completed', 'cancelled')),
  starts_at timestamptz,
  ends_at timestamptz,
  created_at timestamptz not null default now()
);

-- ── Deposit requests (manual review; inserts NEVER credit balances) ──────────
create table if not exists public.deposit_requests (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references public.profiles (id) on delete cascade,
  asset text not null check (asset in ('USDT', 'TRX')),
  network text not null default 'TRON' check (network = 'TRON'),
  amount numeric not null check (amount > 0),
  tx_hash text,
  status text not null default 'pending' check (status in ('pending', 'approved', 'rejected')),
  reviewed_at timestamptz,
  created_at timestamptz not null default now()
);

-- ── Immutable account ledger (service-role/admin writes only) ────────────────
create table if not exists public.ledger_entries (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references public.profiles (id) on delete cascade,
  kind text not null check (kind in ('deposit', 'withdrawal', 'earning', 'commission', 'reward', 'adjustment')),
  amount numeric not null,
  currency text not null default 'USDT',
  reference_id uuid,
  status text not null default 'settled' check (status in ('settled', 'reversed')),
  created_at timestamptz not null default now()
);
create index if not exists ledger_entries_user_id_idx on public.ledger_entries (user_id);

-- ── Earning claim records (recorded payouts, never computed here) ────────────
create table if not exists public.earning_claims (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references public.profiles (id) on delete cascade,
  investment_id uuid references public.user_investments (id),
  amount numeric not null check (amount >= 0),
  status text not null default 'pending' check (status in ('pending', 'approved', 'rejected')),
  claimed_at timestamptz not null default now()
);

-- ── Referral commission records (written by future backend/admin only) ────────
create table if not exists public.referral_commissions (
  id uuid primary key default gen_random_uuid(),
  earner_id uuid not null references public.profiles (id) on delete cascade,
  from_user_id uuid references public.profiles (id) on delete set null,
  level smallint not null check (level between 1 and 3),
  amount numeric not null check (amount >= 0),
  status text not null default 'pending' check (status in ('pending', 'approved', 'rejected')),
  created_at timestamptz not null default now()
);
create index if not exists referral_commissions_earner_idx on public.referral_commissions (earner_id);

-- ── Rewards catalogue + claims ────────────────────────────────────────────────
create table if not exists public.rewards (
  id uuid primary key default gen_random_uuid(),
  name text not null,
  description text,
  is_active boolean not null default false,
  created_at timestamptz not null default now()
);

create table if not exists public.reward_claims (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references public.profiles (id) on delete cascade,
  reward_id uuid references public.rewards (id),
  amount numeric check (amount is null or amount >= 0),
  status text not null default 'pending' check (status in ('pending', 'approved', 'rejected')),
  claimed_at timestamptz not null default now()
);

-- ── Support requests ──────────────────────────────────────────────────────────
create table if not exists public.support_requests (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references public.profiles (id) on delete cascade,
  subject text not null,
  message text not null,
  status text not null default 'open' check (status in ('open', 'answered', 'closed')),
  created_at timestamptz not null default now()
);

-- ── Admin roster (managed ONLY via Supabase Dashboard SQL, never client-side) ─
create table if not exists public.admins (
  user_id uuid primary key references auth.users (id) on delete cascade,
  created_at timestamptz not null default now()
);

-- ── Auto-create a profile row for every new auth user ─────────────────────────
create or replace function public.handle_new_user()
returns trigger
language plpgsql
security definer
set search_path = public
as $$
declare
  new_code text;
  attempts int := 0;
begin
  loop
    new_code := 'EC-' || upper(substr(md5(random()::text || clock_timestamp()::text), 1, 8));
    exit when not exists (select 1 from public.profiles where referral_code = new_code);
    attempts := attempts + 1;
    if attempts > 10 then
      raise exception 'could not generate a unique referral code';
    end if;
  end loop;

  insert into public.profiles (id, email, mobile, referral_code)
  values (
    new.id,
    new.email,
    nullif(new.raw_user_meta_data ->> 'mobile', ''),
    new_code
  );
  return new;
end;
$$;

drop trigger if exists on_auth_user_created on auth.users;
create trigger on_auth_user_created
  after insert on auth.users
  for each row execute function public.handle_new_user();

-- ── Lock sensitive profile columns against client edits ──────────────────────
-- referral_code can never change; referred_by can be set once (via
-- link_referral) and never to yourself. Display name / mobile stay editable.
create or replace function public.lock_profile_fields()
returns trigger
language plpgsql
as $$
begin
  if new.referral_code is distinct from old.referral_code then
    raise exception 'referral_code is read-only';
  end if;
  if old.referred_by is not null and new.referred_by is distinct from old.referred_by then
    raise exception 'referred_by can only be set once';
  end if;
  if new.referred_by is not null and new.referred_by = new.id then
    raise exception 'cannot refer yourself';
  end if;
  new.updated_at = now();
  return new;
end;
$$;

drop trigger if exists lock_profile_fields on public.profiles;
create trigger lock_profile_fields
  before update on public.profiles
  for each row execute function public.lock_profile_fields();

-- ── One-time referral linking by invite code (callable by the invitee) ───────
create or replace function public.link_referral(p_code text)
returns boolean
language plpgsql
security definer
set search_path = public
as $$
declare
  referrer_id uuid;
begin
  if auth.uid() is null then
    raise exception 'not authenticated';
  end if;
  select id into referrer_id
  from public.profiles
  where referral_code = upper(trim(p_code));
  if referrer_id is null then
    return false;
  end if;
  if referrer_id = auth.uid() then
    return false;
  end if;
  update public.profiles
  set referred_by = referrer_id
  where id = auth.uid() and referred_by is null;
  return found;
end;
$$;

-- ── Downline overview for the caller's own team (counts + recorded sums) ─────
create or replace function public.my_team_overview()
returns table (level int, member_count bigint, commission_total numeric)
language sql
security definer
set search_path = public
stable
as $$
  with recursive downline (member_id, lvl) as (
    select p.id, 1 from public.profiles p where p.referred_by = auth.uid()
    union
    select p.id, d.lvl + 1
    from public.profiles p
    join downline d on p.referred_by = d.member_id
    where d.lvl < 3
  )
  select
    d.lvl::int as level,
    count(distinct d.member_id)::bigint as member_count,
    coalesce(sum(c.amount), 0) as commission_total
  from (select lvl, member_id from downline) d
  left join public.referral_commissions c
    on c.from_user_id = d.member_id
    and c.earner_id = auth.uid()
    and c.level = d.lvl
  group by d.lvl
  order by d.lvl;
$$;

-- ── Member rows for one of the caller's own levels ────────────────────────────
create or replace function public.my_team_members(p_level int)
returns table (member_id uuid, display_name text, joined_at timestamptz, commission_total numeric)
language sql
security definer
set search_path = public
stable
as $$
  with recursive downline (member_id, lvl) as (
    select p.id, 1 from public.profiles p where p.referred_by = auth.uid()
    union
    select p.id, d.lvl + 1
    from public.profiles p
    join downline d on p.referred_by = d.member_id
    where d.lvl < 3
  )
  select
    p.id as member_id,
    p.display_name as display_name,
    p.created_at as joined_at,
    coalesce(sum(c.amount), 0) as commission_total
  from public.profiles p
  join downline d on d.member_id = p.id
  left join public.referral_commissions c
    on c.from_user_id = p.id
    and c.earner_id = auth.uid()
    and c.level = d.lvl
  where d.lvl = p_level
  group by p.id, p.display_name, p.created_at
  order by p.created_at;
$$;
