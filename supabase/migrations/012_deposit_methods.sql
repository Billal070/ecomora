-- ─────────────────────────────────────────────────────────────────────────────
-- Ecomora — 012_deposit_methods
-- ─────────────────────────────────────────────────────────────────────────────
-- Run this TWELFTH, after 001–011.
--
-- Makes the deposit system configurable from the admin panel and hardens the
-- user-side recharge flow:
--
--   * `deposit_methods` — admin-managed deposit channels (label, asset,
--     network, address, instructions, min/max amount, active flag, order).
--     Regular users can only read active methods; admins manage them.
--   * `deposit_requests.method_id` / `reviewed_by` audit columns and a
--     GLOBAL unique index on the transaction hash (case/space insensitive),
--     so the same tx id can never be submitted twice, by anyone.
--   * `request_deposit(method_id, amount, tx_hash)` is now the ONLY way a
--     customer can create a deposit request. It validates the method is
--     active, the amount is a positive 2-decimal value inside the method's
--     min/max, the tx hash format, duplicate hashes, at most 3 pending
--     requests per user, and a 60 second cooldown. The direct INSERT policy
--     and INSERT/UPDATE/DELETE grants are removed from the table.
--
-- Purely additive for existing data. No customer rows are changed.
-- ─────────────────────────────────────────────────────────────────────────────

-- ── 1. Deposit methods (admin-managed configuration) ─────────────────────────
create table if not exists public.deposit_methods (
  id uuid primary key default gen_random_uuid(),
  label text not null,
  asset text not null,
  network text not null,
  address text not null,
  instructions text,
  min_amount numeric not null default 1 check (min_amount > 0),
  max_amount numeric check (max_amount is null or max_amount >= min_amount),
  is_active boolean not null default true,
  sort_order integer not null default 0,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  constraint deposit_methods_label_len check (char_length(btrim(label)) between 2 and 60),
  constraint deposit_methods_asset_len check (char_length(btrim(asset)) between 2 and 16),
  constraint deposit_methods_network_len check (char_length(btrim(network)) between 2 and 32),
  constraint deposit_methods_address_len check (char_length(btrim(address)) between 10 and 128)
);

create unique index if not exists deposit_methods_label_uidx
  on public.deposit_methods (lower(btrim(label)));
create index if not exists deposit_methods_active_idx
  on public.deposit_methods (is_active, sort_order);

alter table public.deposit_methods enable row level security;

drop policy if exists deposit_methods_select_active on public.deposit_methods;
create policy deposit_methods_select_active on public.deposit_methods
  for select to authenticated using (is_active);

drop policy if exists deposit_methods_select_admin on public.deposit_methods;
create policy deposit_methods_select_admin on public.deposit_methods
  for select to authenticated using (public.is_admin());

drop policy if exists deposit_methods_insert_admin on public.deposit_methods;
create policy deposit_methods_insert_admin on public.deposit_methods
  for insert to authenticated with check (public.is_admin());

drop policy if exists deposit_methods_update_admin on public.deposit_methods;
create policy deposit_methods_update_admin on public.deposit_methods
  for update to authenticated using (public.is_admin()) with check (public.is_admin());

drop policy if exists deposit_methods_delete_admin on public.deposit_methods;
create policy deposit_methods_delete_admin on public.deposit_methods
  for delete to authenticated using (public.is_admin());

grant select, insert, update, delete on public.deposit_methods to authenticated;

-- ── 2. Deposit request audit columns ─────────────────────────────────────────
alter table public.deposit_requests
  add column if not exists method_id uuid references public.deposit_methods (id) on delete set null;
alter table public.deposit_requests
  add column if not exists reviewed_by uuid;

-- Assets/networks now come from the configured method, so the old hard-coded
-- USDT/TRX + TRON restrictions are replaced by length checks.
alter table public.deposit_requests drop constraint if exists deposit_requests_asset_check;
alter table public.deposit_requests drop constraint if exists deposit_requests_network_check;
do $$
begin
  if not exists (select 1 from pg_constraint where conname = 'deposit_requests_asset_len') then
    alter table public.deposit_requests
      add constraint deposit_requests_asset_len check (char_length(btrim(asset)) between 2 and 16);
  end if;
  if not exists (select 1 from pg_constraint where conname = 'deposit_requests_network_len') then
    alter table public.deposit_requests
      add constraint deposit_requests_network_len check (char_length(btrim(network)) between 2 and 32);
  end if;
end $$;

create index if not exists deposit_requests_user_created_idx
  on public.deposit_requests (user_id, created_at desc);

-- ── 3. One transaction hash, once, for the whole platform ────────────────────
-- Guards repeat submissions of the same tx id even across different accounts.
do $$
begin
  if exists (
    select 1 from (
      select lower(btrim(tx_hash)) as h
        from public.deposit_requests
       where tx_hash is not null and btrim(tx_hash) <> ''
       group by 1 having count(*) > 1
    ) dup
  ) then
    raise exception 'Duplicate transaction hashes exist; clean them before applying 012.';
  end if;
end $$;

create unique index if not exists deposit_requests_tx_hash_uidx
  on public.deposit_requests (lower(btrim(tx_hash)))
  where tx_hash is not null and btrim(tx_hash) <> '';

-- ── 4. Close direct writes: only request_deposit() may insert ───────────────
drop policy if exists deposit_requests_insert_own on public.deposit_requests;
revoke insert, update, delete on public.deposit_requests from authenticated;
revoke insert, update, delete on public.deposit_requests from anon;
grant select on public.deposit_requests to authenticated;

-- ── 5. Validated deposit request RPC ─────────────────────────────────────────
create or replace function public.request_deposit(
  p_method_id uuid,
  p_amount numeric,
  p_tx_hash text
)
returns uuid
language plpgsql
security definer
set search_path = public
as $fn$
declare
  v_uid uuid := auth.uid();
  v_method public.deposit_methods%rowtype;
  v_tx text := lower(btrim(coalesce(p_tx_hash, '')));
  v_pending integer;
  v_last timestamptz;
  v_id uuid;
begin
  if v_uid is null then
    raise exception 'not_authenticated';
  end if;

  -- Serialise per account so the pending count and cooldown cannot race.
  perform 1 from public.profiles where id = v_uid for update;
  if not found then
    raise exception 'not_authenticated';
  end if;

  select * into v_method
    from public.deposit_methods
   where id = p_method_id and is_active
   for share;
  if not found then
    raise exception 'method_unavailable';
  end if;

  if p_amount is null or p_amount <= 0 or p_amount <> round(p_amount, 2) then
    raise exception 'invalid_amount';
  end if;
  if p_amount > 1000000 then
    raise exception 'invalid_amount';
  end if;
  if p_amount < v_method.min_amount then
    raise exception 'amount_below_min';
  end if;
  if v_method.max_amount is not null and p_amount > v_method.max_amount then
    raise exception 'amount_above_max';
  end if;

  if v_tx = '' then
    raise exception 'tx_hash_required';
  end if;
  if v_tx !~ '^[a-z0-9]{16,128}$' then
    raise exception 'invalid_tx_hash';
  end if;

  if exists (
    select 1 from public.deposit_requests d
     where lower(btrim(d.tx_hash)) = v_tx
  ) then
    raise exception 'duplicate_tx_hash';
  end if;

  select count(*), max(created_at)
    into v_pending, v_last
    from public.deposit_requests
   where user_id = v_uid and status = 'pending';

  if v_pending >= 3 then
    raise exception 'too_many_pending';
  end if;
  if v_last is not null and v_last > now() - interval '60 seconds' then
    raise exception 'rate_limited';
  end if;

  insert into public.deposit_requests
    (user_id, method_id, asset, network, amount, tx_hash, status)
  values
    (v_uid, v_method.id, btrim(v_method.asset), btrim(v_method.network),
     round(p_amount, 2), v_tx, 'pending')
  returning id into v_id;

  return v_id;
exception
  when unique_violation then
    raise exception 'duplicate_tx_hash';
end;
$fn$;

revoke all on function public.request_deposit(uuid, numeric, text) from public, anon;
grant execute on function public.request_deposit(uuid, numeric, text) to authenticated;

-- ── 6. Audit who reviewed a deposit ──────────────────────────────────────────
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
       set status = 'approved', reviewed_at = now(), reviewed_by = auth.uid(), admin_note = p_note
     where id = v_req.id;
    return 'approved';
  end if;

  update public.deposit_requests
     set status = 'rejected', reviewed_at = now(), reviewed_by = auth.uid(), admin_note = p_note
   where id = v_req.id;
  return 'rejected';
end;
$fn$;

revoke all on function public.admin_review_deposit(uuid, boolean, text) from public, anon;
grant execute on function public.admin_review_deposit(uuid, boolean, text) to authenticated;

-- Verify with:
--   select * from public.deposit_methods;                 -- empty until an admin adds one
--   select public.request_deposit('<method-id>', 10, 'abc123...');  -- as a user
--   \d public.deposit_requests                            -- tx hash unique index
