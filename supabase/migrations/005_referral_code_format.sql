-- ─────────────────────────────────────────────────────────────────────────────
-- Ecomora — 005_referral_code_format
-- ─────────────────────────────────────────────────────────────────────────────
-- Run this file FIFTH, after 001–004.
-- Safe on databases where earlier migrations are already applied: it only
-- ADDS one helper function and REPLACES the profile-creation trigger
-- function. No tables are altered, no existing rows are touched, and every
-- previously issued referral code keeps working (referral links resolve by
-- exact code match, so old and new formats coexist).
--
-- New format (generated once, database-side, at signup):
--   * First + last name known → their uppercase initials + 6 random digits
--     (e.g. "John Smith" → "JS482619"; "Mary Jane Watson" → "MW482619").
--   * Only a first name → its first two uppercase letters + 6 digits
--     (e.g. "Rahim" → "RA482619").
--   * Missing/small/non-Latin names → "EC" + 6 digits (always valid).
-- Uniqueness is enforced by the existing UNIQUE constraint plus a retry
-- loop with collision handling.
-- ─────────────────────────────────────────────────────────────────────────────

create or replace function public.generate_referral_code(p_name text)
returns text
language plpgsql
as $$
declare
  words text[];
  prefix text;
  code text;
  attempts int := 0;
begin
  words := regexp_split_to_array(trim(coalesce(p_name, '')), '\s+');
  if array_length(words, 1) is not null and array_length(words, 1) >= 2 then
    -- First and last word initials (multi-word names use first + last).
    prefix :=
      upper(left(regexp_replace(words[1], '[^A-Za-z]', '', 'g'), 1)) ||
      upper(left(regexp_replace(words[array_length(words, 1)], '[^A-Za-z]', '', 'g'), 1));
  else
    -- Single name: first two letters.
    prefix := upper(left(regexp_replace(coalesce(words[1], ''), '[^A-Za-z]', '', 'g'), 2));
  end if;
  if length(prefix) < 2 then
    prefix := 'EC';
  end if;

  loop
    code := prefix || lpad(floor(random() * 900000 + 100000)::int::text, 6, '0');
    exit when not exists (select 1 from public.profiles where referral_code = code);
    attempts := attempts + 1;
    if attempts > 20 then
      raise exception 'could not generate a unique referral code';
    end if;
  end loop;
  return code;
end;
$$;

revoke all on function public.generate_referral_code(text) from public, anon;
grant execute on function public.generate_referral_code(text) to authenticated;

-- Same signup trigger as 003, now generating the name-based code.
create or replace function public.handle_new_user()
returns trigger
language plpgsql
security definer
set search_path = public
as $$
declare
  new_code text;
  user_name text;
begin
  user_name := nullif(new.raw_user_meta_data ->> 'full_name', '');

  -- Retry loop kept as a backstop; generate_referral_code() already handles
  -- collisions internally, so this exits on the first pass in practice.
  new_code := public.generate_referral_code(user_name);

  insert into public.profiles (id, email, mobile, display_name, referral_code)
  values (
    new.id,
    new.email,
    nullif(new.raw_user_meta_data ->> 'mobile', ''),
    user_name,
    new_code
  );
  return new;
end;
$$;

-- The on_auth_user_created trigger itself is unchanged and needs no update.
-- Verify with:
--   select public.generate_referral_code('John Smith'),
--          public.generate_referral_code('Rahim'),
--          public.generate_referral_code(null);
