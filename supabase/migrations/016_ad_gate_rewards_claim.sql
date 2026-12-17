-- ─────────────────────────────────────────────────────────────────────────────
-- Ecomora — 016_ad_gate_rewards_claim
-- ─────────────────────────────────────────────────────────────────────────────
-- Run this SIXTEENTH, after 001–015.
--
-- Adds the rewarded-ad claim gate, real package claims and configurable
-- rewards:
--
--   * `platform_settings` holds public configuration the admin edits, e.g.
--     `ad_gate_url` (Adsterra direct link) and `ad_gate_seconds` (how long the
--     claim button stays locked after the ad opens).
--   * `user_investments.last_claimed_at` + `claim_investment()` credit one
--     daily return per package per calendar day into the ledger and complete
--     the package after its term.
--   * `rewards` gains amount (USDT), link, sort order and admin-managed
--     catalogue policies. `claim_reward()` records a single claim per user
--     per reward and credits the reward amount.
--
-- Purely additive.
-- ─────────────────────────────────────────────────────────────────────────────

-- ── 1. Public settings (admin-managed) ──────────────────────────────────────
create table if not exists public.platform_settings (
  key text primary key,
  value text not null default '',
  updated_at timestamptz not null default now()
);

insert into public.platform_settings (key, value) values
  ('ad_gate_url', ''),
  ('ad_gate_seconds', '10')
on conflict (key) do nothing;

alter table public.platform_settings enable row level security;

drop policy if exists platform_settings_select on public.platform_settings;
create policy platform_settings_select on public.platform_settings
  for select to authenticated using (true);

drop policy if exists platform_settings_admin_write on public.platform_settings;
create policy platform_settings_admin_write on public.platform_settings
  for all to authenticated using (public.is_admin()) with check (public.is_admin());

grant select, insert, update, delete on public.platform_settings to authenticated;

-- ── 2. Package claims ──────────────────────────────────────────────────────
alter table public.user_investments add column if not exists last_claimed_at timestamptz;

create or replace function public.claim_investment(p_id uuid)
returns jsonb
language plpgsql
security definer
set search_path = public
as $$
declare
  v_uid uuid := auth.uid();
  v_inv public.user_investments%rowtype;
  v_days integer;
  v_credited integer;
  v_amount numeric;
begin
  if v_uid is null then
    raise exception 'not_authenticated';
  end if;

  select * into v_inv
    from public.user_investments
   where id = p_id and user_id = v_uid
   for update;
  if not found then
    raise exception 'investment_not_found';
  end if;
  if v_inv.status <> 'active' then
    raise exception 'not_active';
  end if;

  v_days := greatest(1, coalesce(v_inv.duration_days, 30));
  v_credited := greatest(0, coalesce(v_inv.days_credited, 0));
  if v_credited >= v_days then
    raise exception 'completed';
  end if;
  if v_inv.last_claimed_at is not null and v_inv.last_claimed_at::date = current_date then
    raise exception 'already_claimed_today';
  end if;

  v_amount := round(coalesce(v_inv.daily_return, 0), 2);
  if v_amount <= 0 then
    raise exception 'nothing_to_claim';
  end if;

  insert into public.ledger_entries (user_id, kind, amount, reference_id, status, note)
  values (v_uid, 'earning', v_amount, v_inv.id, 'settled', 'Daily package return');

  update public.user_investments
     set days_credited = v_credited + 1,
         last_claimed_at = now(),
         status = case when v_credited + 1 >= v_days then 'completed' else status end
   where id = v_inv.id;

  return jsonb_build_object(
    'amount', v_amount,
    'days_credited', v_credited + 1,
    'duration_days', v_days,
    'completed', v_credited + 1 >= v_days
  );
end;
$$;

revoke all on function public.claim_investment(uuid) from public, anon;
grant execute on function public.claim_investment(uuid) to authenticated;

-- ── 3. Rewards catalogue ──────────────────────────────────────────────────
alter table public.rewards
  add column if not exists amount numeric not null default 0,
  add column if not exists link text,
  add column if not exists sort_order integer not null default 0,
  add column if not exists updated_at timestamptz not null default now();

alter table public.rewards drop constraint if exists rewards_amount_chk;
alter table public.rewards add constraint rewards_amount_chk check (amount >= 0);

drop policy if exists rewards_select_admin on public.rewards;
create policy rewards_select_admin on public.rewards
  for select to authenticated using (public.is_admin());

drop policy if exists rewards_insert_admin on public.rewards;
create policy rewards_insert_admin on public.rewards
  for insert to authenticated with check (public.is_admin());

drop policy if exists rewards_update_admin on public.rewards;
create policy rewards_update_admin on public.rewards
  for update to authenticated using (public.is_admin()) with check (public.is_admin());

drop policy if exists rewards_delete_admin on public.rewards;
create policy rewards_delete_admin on public.rewards
  for delete to authenticated using (public.is_admin());

grant select, insert, update, delete on public.rewards to authenticated;

-- Claims: one per user per reward, read own (and admins read all).
create unique index if not exists reward_claims_user_reward_uidx
  on public.reward_claims (user_id, reward_id)
  where reward_id is not null;

drop policy if exists reward_claims_select_admin on public.reward_claims;
create policy reward_claims_select_admin on public.reward_claims
  for select to authenticated using (public.is_admin());

revoke insert, update, delete on public.reward_claims from anon, authenticated;
grant select on public.reward_claims to authenticated;

create or replace function public.claim_reward(p_reward_id uuid)
returns numeric
language plpgsql
security definer
set search_path = public
as $$
declare
  v_uid uuid := auth.uid();
  v_reward public.rewards%rowtype;
  v_amount numeric;
begin
  if v_uid is null then
    raise exception 'not_authenticated';
  end if;

  perform 1 from public.profiles where id = v_uid for update;

  select * into v_reward
    from public.rewards
   where id = p_reward_id and is_active
   for share;
  if not found then
    raise exception 'reward_unavailable';
  end if;

  if exists (
    select 1 from public.reward_claims
     where user_id = v_uid and reward_id = p_reward_id
  ) then
    raise exception 'already_claimed';
  end if;

  v_amount := round(greatest(0, coalesce(v_reward.amount, 0)), 2);

  insert into public.reward_claims (user_id, reward_id, amount, status)
  values (v_uid, p_reward_id, v_amount, 'approved');

  if v_amount > 0 then
    insert into public.ledger_entries (user_id, kind, amount, reference_id, status, note)
    values (v_uid, 'reward', v_amount, p_reward_id, 'settled', coalesce(v_reward.name, 'Reward'));
  end if;

  return v_amount;
exception
  when unique_violation then
    raise exception 'already_claimed';
end;
$$;

revoke all on function public.claim_reward(uuid) from public, anon;
grant execute on function public.claim_reward(uuid) to authenticated;
