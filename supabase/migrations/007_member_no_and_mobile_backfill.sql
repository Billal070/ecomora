-- ─────────────────────────────────────────────────────────────────────────────
-- Ecomora — 007_member_no_and_mobile_backfill
-- ─────────────────────────────────────────────────────────────────────────────
-- Run this file SEVENTH, after 001–006.
--
-- Purpose: a safety net for databases where earlier migrations were applied
-- partially or where accounts predate them. It is fully idempotent and
-- non-destructive — it only:
--   1. guarantees the numeric `member_no` column/sequence/default exist,
--   2. fills `member_no` for any rows still missing it,
--   3. fills `profiles.mobile` for rows that are NULL, using ONLY the value
--      already stored in that user's signup metadata (never a guessed country
--      code, never overwriting an existing number),
--   4. creates profile rows for auth users that have none (same logic as 006,
--      re-applied so this file is self-sufficient).
--
-- It does NOT recreate or alter any trigger, does not change the Supabase
-- Auth UUID, and does not modify any existing non-NULL value.
-- ─────────────────────────────────────────────────────────────────────────────

-- 1 + 2. Numeric member number (idempotent).
create sequence if not exists public.profile_member_no_seq
  as bigint start with 100000 increment by 1;

alter table public.profiles
  add column if not exists member_no bigint
  default nextval('public.profile_member_no_seq');

-- Fill any NULL member numbers, then lock the column to NOT NULL if it is
-- still nullable (e.g. when 004 was not applied cleanly).
do $$
begin
  if exists (
    select 1 from information_schema.columns
    where table_schema = 'public'
      and table_name = 'profiles'
      and column_name = 'member_no'
      and is_nullable = 'YES'
  ) then
    update public.profiles
    set member_no = nextval('public.profile_member_no_seq')
    where member_no is null;

    alter table public.profiles alter column member_no set not null;
  end if;
end $$;

-- Keep the sequence ahead of the highest assigned number.
select setval(
  'public.profile_member_no_seq',
  coalesce((select max(member_no) from public.profiles), 99999)
);

-- 3. Backfill mobile from stored signup metadata only (NULL → value).
--    Existing numbers are never touched.
update public.profiles p
set mobile = nullif(au.raw_user_meta_data ->> 'mobile', '')
from auth.users au
where p.id = au.id
  and p.mobile is null
  and nullif(au.raw_user_meta_data ->> 'mobile', '') is not null;

-- 4. Create profile rows for auth users that have none (idempotent).
insert into public.profiles (id, email, mobile, display_name, referral_code)
select
  au.id,
  au.email,
  nullif(au.raw_user_meta_data ->> 'mobile', ''),
  nullif(au.raw_user_meta_data ->> 'full_name', ''),
  public.generate_referral_code(nullif(au.raw_user_meta_data ->> 'full_name', ''))
from auth.users au
left join public.profiles p on p.id = au.id
where p.id is null;

-- Verify with:
--   select count(*) from public.profiles where member_no is null;          -- expect 0
--   select count(*) from auth.users au
--     left join public.profiles p on p.id = au.id where p.id is null;     -- expect 0
