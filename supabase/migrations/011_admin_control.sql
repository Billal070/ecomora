-- ─────────────────────────────────────────────────────────────────────────────
-- Ecomora — 011_admin_control
-- ─────────────────────────────────────────────────────────────────────────────
-- Run this file ELEVENTH, after 001–010.
--
-- Gives the admin panel full, auditable control WITHOUT letting the browser
-- touch money tables directly:
--
--   * `is_admin()` — one security-definer check against `public.admins`.
--   * Admin SELECT policies so admins can read every user's profile, requests,
--     investments and ledger. Ordinary users keep the exact same rows as
--     before; nothing becomes client-writable.
--   * Review RPCs: `admin_review_deposit`, `admin_review_withdrawal`,
--     `admin_adjust_balance`, `admin_set_plan`, plus admin roster management.
--     Every RPC re-checks `is_admin()` and runs as definer, so ledger entries
--     are written atomically with the status change.
--   * `deposit_requests.admin_note` and `ledger_entries.note` for the audit
--     trail shown in the panel.
--
-- Purely additive. The owner account (`noobdevs007@gmail.com`) is added to the
-- admin roster only if it exists; everyone else keeps their data untouched.
-- ─────────────────────────────────────────────────────────────────────────────

-- ── 1. Audit columns ─────────────────────────────────────────────────────────
alter table public.deposit_requests add column if not exists admin_note text;
alter table public.ledger_entries add column if not exists note text;

-- ── 2. Admin check ───────────────────────────────────────────────────────────
create or replace function public.is_admin()
returns boolean
language sql
stable
security definer
set search_path = public
as $fn$
  select exists (select 1 from public.admins where user_id = auth.uid());
$fn$;

revoke all on function public.is_admin() from public, anon;
grant execute on function public.is_admin() to authenticated;

-- ── 3. Admin read policies (additive, permissive => OR with own-row rules) ───
drop policy if exists profiles_select_admin on public.profiles;
create policy profiles_select_admin on public.profiles
  for select to authenticated using (public.is_admin());

drop policy if exists deposit_requests_select_admin on public.deposit_requests;
create policy deposit_requests_select_admin on public.deposit_requests
  for select to authenticated using (public.is_admin());

drop policy if exists withdrawal_requests_select_admin on public.withdrawal_requests;
create policy withdrawal_requests_select_admin on public.withdrawal_requests
  for select to authenticated using (public.is_admin());

drop policy if exists user_investments_select_admin on public.user_investments;
create policy user_investments_select_admin on public.user_investments
  for select to authenticated using (public.is_admin());

drop policy if exists ledger_entries_select_admin on public.ledger_entries;
create policy ledger_entries_select_admin on public.ledger_entries
  for select to authenticated using (public.is_admin());

drop policy if exists plans_select_admin on public.plans;
create policy plans_select_admin on public.plans
  for select to authenticated using (public.is_admin());

-- ── 4. Dashboard totals ──────────────────────────────────────────────────────
create or replace function public.admin_overview()
returns jsonb
language sql
stable
security definer
set search_path = public
as $fn$
  select case when not public.is_admin() then null else jsonb_build_object(
    'users', (select count(*) from public.profiles),
    'pending_deposits', (select count(*) from public.deposit_requests where status = 'pending'),
    'pending_withdrawals', (select count(*) from public.withdrawal_requests where status = 'pending'),
    'active_investments', (select count(*) from public.user_investments where status = 'active'),
    'total_balance', (select coalesce(sum(amount), 0) from public.ledger_entries where status = 'settled'),
    'total_deposited', (select coalesce(sum(amount), 0) from public.ledger_entries where kind = 'deposit' and status = 'settled'),
    'total_withdrawn', (select coalesce(abs(sum(amount)), 0) from public.ledger_entries where kind = 'withdrawal' and status = 'settled'),
    'total_invested', (select coalesce(abs(sum(amount)), 0) from public.ledger_entries where kind = 'investment' and status = 'settled')
  ) end;
$fn$;

revoke all on function public.admin_overview() from public, anon;
grant execute on function public.admin_overview() to authenticated;

-- ── 5. Deposit review (approve credits the ledger exactly once) ──────────────
create or replace function public.admin_review_deposit(
  p_request_id uuid,
  p_approve boolean,
  p_note text default null
)
returns text
language plpgsql
security definer
set search_path = public
as $fn$
declare
  v_req public.deposit_requests%rowtype;
begin
  if not public.is_admin() then
    raise exception 'not_admin';
  end if;

  select * into v_req from public.deposit_requests where id = p_request_id for update;
  if not found then
    raise exception 'request_not_found';
  end if;
  if v_req.status <> 'pending' then
    raise exception 'already_reviewed';
  end if;

  if p_approve then
    insert into public.ledger_entries (user_id, kind, amount, reference_id, status, note)
    values (v_req.user_id, 'deposit', v_req.amount, v_req.id, 'settled',
            coalesce(nullif(btrim(p_note), ''), 'Deposit approved'));

    update public.deposit_requests
       set status = 'approved', reviewed_at = now(), admin_note = p_note
     where id = v_req.id;
    return 'approved';
  end if;

  update public.deposit_requests
     set status = 'rejected', reviewed_at = now(), admin_note = p_note
   where id = v_req.id;
  return 'rejected';
end;
$fn$;

revoke all on function public.admin_review_deposit(uuid, boolean, text) from public, anon;
grant execute on function public.admin_review_deposit(uuid, boolean, text) to authenticated;

-- ── 6. Withdrawal review: approve / reject / mark paid (debits ledger) ───────
create or replace function public.admin_review_withdrawal(
  p_request_id uuid,
  p_action text,
  p_note text default null
)
returns text
language plpgsql
security definer
set search_path = public
as $fn$
declare
  v_req public.withdrawal_requests%rowtype;
  v_balance numeric;
begin
  if not public.is_admin() then
    raise exception 'not_admin';
  end if;

  if p_action is null or p_action not in ('approve', 'reject', 'paid') then
    raise exception 'invalid_action';
  end if;

  select * into v_req from public.withdrawal_requests where id = p_request_id for update;
  if not found then
    raise exception 'request_not_found';
  end if;

  if p_action = 'reject' then
    if v_req.status in ('paid', 'rejected') then
      raise exception 'already_final';
    end if;
    update public.withdrawal_requests
       set status = 'rejected', reviewed_at = now(), admin_note = p_note, updated_at = now()
     where id = v_req.id;
    return 'rejected';
  end if;

  if p_action = 'approve' then
    if v_req.status <> 'pending' then
      raise exception 'invalid_status';
    end if;
    update public.withdrawal_requests
       set status = 'approved', reviewed_at = now(), admin_note = p_note, updated_at = now()
     where id = v_req.id;
    return 'approved';
  end if;

  -- p_action = 'paid'
  if v_req.status not in ('pending', 'approved') then
    raise exception 'invalid_status';
  end if;

  select coalesce(sum(amount), 0)
    into v_balance
    from public.ledger_entries
   where user_id = v_req.user_id
     and status = 'settled';

  if v_balance < v_req.amount then
    raise exception 'insufficient_balance';
  end if;

  insert into public.ledger_entries (user_id, kind, amount, reference_id, status, note)
  values (v_req.user_id, 'withdrawal', -v_req.amount, v_req.id, 'settled',
          coalesce(nullif(btrim(p_note), ''), 'Withdrawal paid'));

  update public.withdrawal_requests
     set status = 'paid', reviewed_at = now(), admin_note = p_note, updated_at = now()
   where id = v_req.id;
  return 'paid';
end;
$fn$;

revoke all on function public.admin_review_withdrawal(uuid, text, text) from public, anon;
grant execute on function public.admin_review_withdrawal(uuid, text, text) to authenticated;

-- ── 7. Manual balance adjustment (credit or debit) ───────────────────────────
create or replace function public.admin_adjust_balance(
  p_user_id uuid,
  p_amount numeric,
  p_note text default null
)
returns numeric
language plpgsql
security definer
set search_path = public
as $fn$
declare
  v_balance numeric;
begin
  if not public.is_admin() then
    raise exception 'not_admin';
  end if;

  if p_amount is null or p_amount = 0 then
    raise exception 'invalid_amount';
  end if;
  if abs(p_amount) > 1000000 then
    raise exception 'invalid_amount';
  end if;

  perform 1 from public.profiles where id = p_user_id for update;
  if not found then
    raise exception 'user_not_found';
  end if;

  select coalesce(sum(amount), 0)
    into v_balance
    from public.ledger_entries
   where user_id = p_user_id
     and status = 'settled';

  if v_balance + round(p_amount, 2) < 0 then
    raise exception 'insufficient_balance';
  end if;

  insert into public.ledger_entries (user_id, kind, amount, reference_id, status, note)
  values (p_user_id, 'adjustment', round(p_amount, 2), null, 'settled',
          coalesce(nullif(btrim(p_note), ''), 'Manual adjustment by admin'));

  return v_balance + round(p_amount, 2);
end;
$fn$;

revoke all on function public.admin_adjust_balance(uuid, numeric, text) from public, anon;
grant execute on function public.admin_adjust_balance(uuid, numeric, text) to authenticated;

-- ── 8. Edit a package (price / return / term / visibility) ───────────────────
create or replace function public.admin_set_plan(
  p_plan_id uuid,
  p_price numeric,
  p_daily_return numeric,
  p_duration_days integer,
  p_is_published boolean
)
returns void
language plpgsql
security definer
set search_path = public
as $fn$
begin
  if not public.is_admin() then
    raise exception 'not_admin';
  end if;

  if p_price is null or p_price <= 0 then
    raise exception 'invalid_price';
  end if;
  if p_daily_return is null or p_daily_return < 0 then
    raise exception 'invalid_return';
  end if;
  if p_duration_days is null or p_duration_days < 1 or p_duration_days > 3650 then
    raise exception 'invalid_duration';
  end if;

  update public.plans
     set price = round(p_price, 2),
         daily_return = round(p_daily_return, 2),
         duration_days = p_duration_days,
         is_published = coalesce(p_is_published, is_published),
         updated_at = now()
   where id = p_plan_id;

  if not found then
    raise exception 'plan_not_found';
  end if;
end;
$fn$;

revoke all on function public.admin_set_plan(uuid, numeric, numeric, integer, boolean) from public, anon;
grant execute on function public.admin_set_plan(uuid, numeric, numeric, integer, boolean) to authenticated;

-- ── 9. Admin roster ──────────────────────────────────────────────────────────
create or replace function public.admin_list_admins()
returns table (
  user_id uuid,
  email text,
  display_name text,
  member_no bigint,
  added_at timestamptz
)
language sql
stable
security definer
set search_path = public
as $fn$
  select a.user_id, u.email::text, p.display_name, p.member_no, a.created_at
    from public.admins a
    left join auth.users u on u.id = a.user_id
    left join public.profiles p on p.id = a.user_id
   where public.is_admin()
   order by a.created_at asc;
$fn$;

revoke all on function public.admin_list_admins() from public, anon;
grant execute on function public.admin_list_admins() to authenticated;

create or replace function public.admin_add_admin(p_email text)
returns uuid
language plpgsql
security definer
set search_path = public
as $fn$
declare
  v_id uuid;
begin
  if not public.is_admin() then
    raise exception 'not_admin';
  end if;

  select id into v_id from auth.users where lower(email) = lower(btrim(p_email)) limit 1;
  if v_id is null then
    raise exception 'user_not_found';
  end if;

  insert into public.admins (user_id) values (v_id) on conflict do nothing;
  return v_id;
end;
$fn$;

revoke all on function public.admin_add_admin(text) from public, anon;
grant execute on function public.admin_add_admin(text) to authenticated;

create or replace function public.admin_remove_admin(p_user_id uuid)
returns void
language plpgsql
security definer
set search_path = public
as $fn$
begin
  if not public.is_admin() then
    raise exception 'not_admin';
  end if;

  if p_user_id = auth.uid() then
    raise exception 'cannot_remove_self';
  end if;

  if (select count(*) from public.admins) <= 1 then
    raise exception 'last_admin';
  end if;

  delete from public.admins where user_id = p_user_id;
end;
$fn$;

revoke all on function public.admin_remove_admin(uuid) from public, anon;
grant execute on function public.admin_remove_admin(uuid) to authenticated;

-- ── 10. Owner bootstrap (only when the account exists) ───────────────────────
insert into public.admins (user_id)
select id from auth.users where lower(email) = 'noobdevs007@gmail.com'
on conflict do nothing;

-- ── 11. User list with balances for the admin panel ──────────────────────────
create or replace function public.admin_user_list()
returns table (
  id uuid,
  member_no bigint,
  display_name text,
  email text,
  mobile text,
  referral_code text,
  created_at timestamptz,
  balance numeric,
  invested numeric,
  reserved numeric,
  referrals integer
)
language sql
stable
security definer
set search_path = public
as $fn$
  select
    p.id,
    p.member_no,
    p.display_name,
    p.email,
    p.mobile,
    p.referral_code,
    p.created_at,
    coalesce((select sum(l.amount) from public.ledger_entries l
               where l.user_id = p.id and l.status = 'settled'), 0) as balance,
    coalesce((select abs(sum(l.amount)) from public.ledger_entries l
               where l.user_id = p.id and l.kind = 'investment' and l.status = 'settled'), 0) as invested,
    coalesce((select sum(w.amount) from public.withdrawal_requests w
               where w.user_id = p.id and w.status in ('pending', 'approved')), 0) as reserved,
    (select count(*)::int from public.profiles c where c.referred_by = p.id) as referrals
  from public.profiles p
  where public.is_admin()
  order by p.member_no nulls last, p.created_at asc;
$fn$;

revoke all on function public.admin_user_list() from public, anon;
grant execute on function public.admin_user_list() to authenticated;

-- Verify with:
--   select public.is_admin();                                     -- as the owner
--   select count(*) from pg_policies where policyname like '%_select_admin';
--   select proname from pg_proc where proname like 'admin_%';
