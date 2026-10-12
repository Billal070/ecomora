-- ─────────────────────────────────────────────────────────────────────────────
-- Ecomora — 003_profile_display_name
-- ─────────────────────────────────────────────────────────────────────────────
-- Run this file THIRD, after 001_core_schema.sql and 002_rls_policies.sql.
-- Safe to run on a database where 001/002 are already applied: it only
-- REPLACES the profile-creation trigger function. No tables are altered,
-- no rows are touched, and existing profiles keep whatever display_name
-- they already have (NULL for accounts created before this change, which
-- the app renders as "Not available").
--
-- What changes: new sign-ups now persist the `full_name` value sent in the
-- Supabase Auth signup metadata into `profiles.display_name`. The column
-- itself already exists from 001, so no schema change is needed.
-- ─────────────────────────────────────────────────────────────────────────────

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

  insert into public.profiles (id, email, mobile, display_name, referral_code)
  values (
    new.id,
    new.email,
    nullif(new.raw_user_meta_data ->> 'mobile', ''),
    nullif(new.raw_user_meta_data ->> 'full_name', ''),
    new_code
  );
  return new;
end;
$$;

-- The trigger itself is unchanged and already points at this function.
-- Verify with:
--   select tgname from pg_trigger where tgname = 'on_auth_user_created';
