-- ─────────────────────────────────────────────────────────────────────────────
-- Ecomora — 006_backfill_missing_profiles
-- ─────────────────────────────────────────────────────────────────────────────
-- Run this file SIXTH, after 001–005.
-- Safe on any database: it only INSERTS profile rows for auth users that
-- have none (e.g. accounts created before the profile trigger existed).
-- Existing rows — including referral codes, referral links (referred_by),
-- balances history, and every other column — are never touched.
--
-- Each backfilled row gets:
--   * display_name / mobile copied from the signup metadata when present,
--   * a fresh referral code from generate_referral_code() (005), so codes
--     follow the approved name-based format with collision handling.
-- Requires 005 (generate_referral_code); the statement fails atomically —
-- inserting nothing — if it has not been applied yet.
-- ─────────────────────────────────────────────────────────────────────────────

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
--   select count(*) as users_without_profiles
--   from auth.users au left join public.profiles p on p.id = au.id
--   where p.id is null;
-- Expected result: 0.
