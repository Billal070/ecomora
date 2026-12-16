-- ─────────────────────────────────────────────────────────────────────────────
-- Ecomora — 013_deposit_binance
-- ─────────────────────────────────────────────────────────────────────────────
-- Run this THIRTEENTH, after 001–012.
--
-- Adds a Binance deposit channel next to the crypto-address channels:
--
--   * `deposit_methods.method_type` ('crypto' | 'binance') plus optional
--     `binance_id` and `binance_email`. A crypto method needs an address; a
--     Binance method needs at least one of the two Binance destinations.
--   * `deposit_requests.destination_type` / `destination_value` snapshot the
--     exact destination the customer was shown (address, Binance ID or
--     Binance email) so admins can verify a transfer later.
--   * `request_deposit(...)` takes the chosen destination, requires it to be
--     valid for the method, and keeps every 012 guard (duplicate tx hash,
--     amount limits, pending cap, cooldown).
--
-- Purely additive for existing data.
-- ─────────────────────────────────────────────────────────────────────────────

-- ── 1. Method configuration ─────────────────────────────────────────────────
alter table public.deposit_methods
  add column if not exists method_type text not null default 'crypto',
  add column if not exists binance_id text,
  add column if not exists binance_email text;

alter table public.deposit_methods alter column address drop not null;
alter table public.deposit_methods alter column address set default '';

alter table public.deposit_methods drop constraint if exists deposit_methods_address_len;
alter table public.deposit_methods drop constraint if exists deposit_methods_method_type_chk;
alter table public.deposit_methods drop constraint if exists deposit_methods_address_len2;
alter table public.deposit_methods drop constraint if exists deposit_methods_destination_chk;
alter table public.deposit_methods drop constraint if exists deposit_methods_binance_len;

alter table public.deposit_methods
  add constraint deposit_methods_method_type_chk check (method_type in ('crypto', 'binance'));
alter table public.deposit_methods
  add constraint deposit_methods_address_len2
  check (btrim(address) = '' or char_length(btrim(address)) between 10 and 128);
alter table public.deposit_methods
  add constraint deposit_methods_destination_chk check (
    (method_type = 'crypto' and btrim(address) <> '')
    or (method_type = 'binance'
        and (nullif(btrim(binance_id), '') is not null
             or nullif(btrim(binance_email), '') is not null))
  );
alter table public.deposit_methods
  add constraint deposit_methods_binance_len check (
    (binance_id is null or char_length(btrim(binance_id)) between 2 and 64)
    and (binance_email is null or char_length(btrim(binance_email)) between 5 and 128)
  );

-- ── 2. Request snapshot ─────────────────────────────────────────────────────
alter table public.deposit_requests
  add column if not exists destination_type text,
  add column if not exists destination_value text;

alter table public.deposit_requests drop constraint if exists deposit_requests_destination_type_chk;
alter table public.deposit_requests
  add constraint deposit_requests_destination_type_chk
  check (destination_type is null or destination_type in ('address', 'binance_id', 'binance_email'));

-- ── 3. RPC with an explicit destination ─────────────────────────────────────
drop function if exists public.request_deposit(uuid, numeric, text);

create or replace function public.request_deposit(
  p_method_id uuid,
  p_amount numeric,
  p_tx_hash text,
  p_destination_type text default null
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
  v_dest_type text;
  v_dest_value text;
  v_id uuid;
begin
  if v_uid is null then
    raise exception 'not_authenticated';
  end if;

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

  -- Pick and validate the destination for this method.
  if v_method.method_type = 'binance' then
    if p_destination_type is null or p_destination_type not in ('binance_id', 'binance_email') then
      raise exception 'destination_required';
    end if;

    if p_destination_type = 'binance_id' then
      v_dest_value := nullif(btrim(v_method.binance_id), '');
    else
      v_dest_value := nullif(btrim(v_method.binance_email), '');
    end if;

    if v_dest_value is null then
      raise exception 'destination_unavailable';
    end if;
    v_dest_type := p_destination_type;
  else
    if p_destination_type is not null and p_destination_type <> 'address' then
      raise exception 'invalid_destination';
    end if;
    v_dest_type := 'address';
    v_dest_value := btrim(v_method.address);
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
    (user_id, method_id, asset, network, amount, tx_hash, status,
     destination_type, destination_value)
  values
    (v_uid, v_method.id, btrim(v_method.asset), btrim(v_method.network),
     round(p_amount, 2), v_tx, 'pending', v_dest_type, v_dest_value)
  returning id into v_id;

  return v_id;
exception
  when unique_violation then
    raise exception 'duplicate_tx_hash';
end;
$fn$;

revoke all on function public.request_deposit(uuid, numeric, text, text) from public, anon;
grant execute on function public.request_deposit(uuid, numeric, text, text) to authenticated;

-- Verify with:
--   select method_type, binance_id, binance_email from public.deposit_methods;
--   select destination_type, destination_value from public.deposit_requests;
