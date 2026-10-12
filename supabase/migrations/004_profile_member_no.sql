-- ─────────────────────────────────────────────────────────────────────────────
-- Ecomora — 004_profile_member_no
-- ─────────────────────────────────────────────────────────────────────────────
-- Run this file FOURTH, after 001, 002 and 003.
-- Safe on databases where earlier migrations are already applied: it only
-- ADDS a new column (existing rows are backfilled automatically), extends
-- one trigger function, and replaces one RPC. No data is modified or lost.
--
-- What this adds: a stable, unique, numeric member number for every profile
-- (sequence starts at 100000, so every ID has at least 6 digits). It is
-- generated database-side, never in the app, and can never be edited by
-- users. The app reads it best-effort and keeps showing its previous
-- placeholder wherever the column is not present yet.
-- ─────────────────────────────────────────────────────────────────────────────

-- Sequence backs every member number, starting at 6 digits.
create sequence if not exists public.profile_member_no_seq
  as bigint start with 100000 increment by 1;

-- New column; existing rows are backfilled from the sequence automatically.
alter table public.profiles
  add column if not exists member_no bigint not null
  default nextval('public.profile_member_no_seq');

-- Belt-and-braces: keep the sequence ahead of the highest assigned number.
select setval(
  'public.profile_member_no_seq',
  coalesce((select max(member_no) from public.profiles), 99999)
);

-- Users must never change (or squat) member numbers: extend the existing
-- column lock. Display name / mobile / email stay editable.
create or replace function public.lock_profile_fields()
returns trigger
language plpgsql
as $$
begin
  if new.member_no is distinct from old.member_no then
    raise exception 'member_no is read-only';
  end if;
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

-- Same team-member RPC as 001, now also returning the numeric member number.
-- (Postgres forbids changing a function's return type via CREATE OR REPLACE,
-- so the old version is dropped first. No data is affected.)
drop function if exists public.my_team_members(int);
create function public.my_team_members(p_level int)
returns table (member_id uuid, member_no bigint, display_name text, joined_at timestamptz, commission_total numeric)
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
    p.member_no as member_no,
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
  group by p.id, p.member_no, p.display_name, p.created_at
  order by p.created_at;
$$;

-- Verify with:
--   select column_name from information_schema.columns
--   where table_schema = 'public' and table_name = 'profiles' and column_name = 'member_no';
