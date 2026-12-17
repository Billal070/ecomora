-- ─────────────────────────────────────────────────────────────────────────────
-- Ecomora — 014_withdrawal_hardening
-- ─────────────────────────────────────────────────────────────────────────────
-- Run this FOURTEENTH, after 001–013.
--
-- Audit fixes for the withdrawal system:
--
--   * `request_withdrawal()` now rejects NaN / Infinity / negative / zero /
--     more-than-two-decimal amounts (numeric NaN used to slip past `< min`).
--   * The destination must match the payout method:
--       usdt_trc20   → a TRON base58 address (T + 33 chars)
--       binance_id   → 5–20 digits
--       binance_email→ a valid email (stored lowercase, max 254 chars)
--   * At most 3 pending/approved requests per user and a 60 second cooldown,
--     so the queue cannot be spammed.
--   * The available balance is re-checked while holding the profile lock,
--     including other pending/approved requests.
--   * `admin_review_withdrawal()` re-checks what is still available when
--     marking a payout as paid (other reservations included) and records who
--     reviewed it.
--
-- Purely additive: no existing request row is changed.
-- ─────────────────────────────────────────────────────────────────────────────

alter table public.withdrawal_requests add column if not exists reviewed_by uuid;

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
  v_pending_count integer;
  v_last timestamptz;
  v_destination text := btrim(coalesce(p_destination, ''));
  v_id uuid;
begin
  if v_user is null then
    raise exception 'not_authenticated';
  end if;

  -- NaN passes every `<` comparison in Postgres, so check it explicitly.
  if p_amount is null
     or p_amount = 'NaN'::numeric
     or p_amount <= 0
     or p_amount <> round(p_amount, 2) then
    raise exception 'invalid_amount';
  end if;
  if p_amount < 0.60 then
    raise exception 'below_minimum';
  end if;
  if p_amount > 1000000 then
    raise exception 'invalid_amount';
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

  -- Serialise requests per user so two rapid submissions cannot both pass the
  -- balance check against the same available amount.
  perform 1 from public.profiles where id = v_user for update;

  select count(*), max(created_at)
    into v_pending_count, v_last
    from public.withdrawal_requests
   where user_id = v_user and status in ('pending', 'approved');

  if v_pending_count >= 3 then
    raise exception 'too_many_pending';
  end if;
  if v_last is not null and v_last > now() - interval '60 seconds' then
    raise exception 'rate_limited';
  end if;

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

-- Admin review: marking a payout paid must not overdraw the account even when
-- several requests were approved at once.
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
  v_reserved numeric;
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
       set status = 'rejected', reviewed_at = now(), reviewed_by = auth.uid(),
           admin_note = p_note, updated_at = now()
     where id = v_req.id;
    return 'rejected';
  end if;

  if p_action = 'approve' then
    if v_req.status <> 'pending' then
      raise exception 'invalid_status';
    end if;
    update public.withdrawal_requests
       set status = 'approved', reviewed_at = now(), reviewed_by = auth.uid(),
           admin_note = p_note, updated_at = now()
     where id = v_req.id;
    return 'approved';
  end if;

  if v_req.status not in ('pending', 'approved') then
    raise exception 'invalid_status';
  end if;

  perform 1 from public.profiles where id = v_req.user_id for update;

  select coalesce(sum(amount), 0)
    into v_balance
    from public.ledger_entries
   where user_id = v_req.user_id
     and status = 'settled';

  -- Other requests already reserved are not available for this payout.
  select coalesce(sum(amount), 0)
    into v_reserved
    from public.withdrawal_requests
   where user_id = v_req.user_id
     and id <> v_req.id
     and status in ('pending', 'approved');

  if v_balance - v_reserved < v_req.amount then
    raise exception 'insufficient_balance';
  end if;

  insert into public.ledger_entries (user_id, kind, amount, reference_id, status, note)
  values (v_req.user_id, 'withdrawal', -v_req.amount, v_req.id, 'settled',
          coalesce(nullif(btrim(p_note), ''), 'Withdrawal paid'));

  update public.withdrawal_requests
     set status = 'paid', reviewed_at = now(), reviewed_by = auth.uid(),
         admin_note = p_note, updated_at = now()
   where id = v_req.id;
  return 'paid';
end;
$fn$;

revoke all on function public.admin_review_withdrawal(uuid, text, text) from public, anon;
grant execute on function public.admin_review_withdrawal(uuid, text, text) to authenticated;
