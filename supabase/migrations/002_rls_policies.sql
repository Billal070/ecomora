-- ─────────────────────────────────────────────────────────────────────────────
-- Ecomora RLS + grants — 002_rls_policies
-- ─────────────────────────────────────────────────────────────────────────────
-- Run this file SECOND, after 001_core_schema.sql. See supabase/README.md.
--
-- Access model (least privilege):
--   * Private rows (profiles, investments, deposits, ledger, claims,
--     commissions, support): the owner only (auth.uid() = user id / earner).
--   * Catalogue rows (plans, rewards): published/active rows are readable by
--     any signed-in user; nothing is client-writable.
--   * Financial writes by ordinary users: deposit_requests + support_requests
--     INSERT only (own rows, forced pending/open). Ledger, commissions,
--     earnings, investments and statuses are NEVER client-writable — those
--     writes happen later via service-role backend or the SQL dashboard.
--   * `admins` has NO client policies at all: only service_role (which
--     bypasses RLS) and dashboard SQL can read or change it.
--   * RPC functions are locked down with explicit REVOKE + GRANT.
-- ─────────────────────────────────────────────────────────────────────────────

-- ── Enable RLS everywhere ────────────────────────────────────────────────────
alter table public.profiles enable row level security;
alter table public.plans enable row level security;
alter table public.user_investments enable row level security;
alter table public.deposit_requests enable row level security;
alter table public.ledger_entries enable row level security;
alter table public.earning_claims enable row level security;
alter table public.referral_commissions enable row level security;
alter table public.rewards enable row level security;
alter table public.reward_claims enable row level security;
alter table public.support_requests enable row level security;
alter table public.admins enable row level security;

-- ── profiles: read/update own row only (inserts happen via trigger) ──────────
drop policy if exists profiles_select_own on public.profiles;
create policy profiles_select_own on public.profiles
  for select to authenticated
  using (auth.uid() = id);

drop policy if exists profiles_update_own on public.profiles;
create policy profiles_update_own on public.profiles
  for update to authenticated
  using (auth.uid() = id)
  with check (auth.uid() = id);
-- NOTE: referral_code / referred_by edits are additionally blocked by the
-- lock_profile_fields() trigger from 001, so profile updates can only touch
-- display_name, mobile and email.

-- ── plans: published rows readable, nothing client-writable ──────────────────
drop policy if exists plans_select_published on public.plans;
create policy plans_select_published on public.plans
  for select to authenticated
  using (is_published = true);

-- ── user_investments: read own only ───────────────────────────────────────────
drop policy if exists user_investments_select_own on public.user_investments;
create policy user_investments_select_own on public.user_investments
  for select to authenticated
  using (auth.uid() = user_id);

-- ── deposit_requests: read own + insert own pending requests ─────────────────
drop policy if exists deposit_requests_select_own on public.deposit_requests;
create policy deposit_requests_select_own on public.deposit_requests
  for select to authenticated
  using (auth.uid() = user_id);

drop policy if exists deposit_requests_insert_own on public.deposit_requests;
create policy deposit_requests_insert_own on public.deposit_requests
  for insert to authenticated
  with check (auth.uid() = user_id and status = 'pending');

-- ── ledger / claims / commissions: read own only, never client-written ────────
drop policy if exists ledger_entries_select_own on public.ledger_entries;
create policy ledger_entries_select_own on public.ledger_entries
  for select to authenticated
  using (auth.uid() = user_id);

drop policy if exists earning_claims_select_own on public.earning_claims;
create policy earning_claims_select_own on public.earning_claims
  for select to authenticated
  using (auth.uid() = user_id);

drop policy if exists referral_commissions_select_own on public.referral_commissions;
create policy referral_commissions_select_own on public.referral_commissions
  for select to authenticated
  using (auth.uid() = earner_id);

-- ── rewards catalogue + claims ───────────────────────────────────────────────
drop policy if exists rewards_select_active on public.rewards;
create policy rewards_select_active on public.rewards
  for select to authenticated
  using (is_active = true);

drop policy if exists reward_claims_select_own on public.reward_claims;
create policy reward_claims_select_own on public.reward_claims
  for select to authenticated
  using (auth.uid() = user_id);

-- ── support_requests: read own + open own tickets ─────────────────────────────
drop policy if exists support_requests_select_own on public.support_requests;
create policy support_requests_select_own on public.support_requests
  for select to authenticated
  using (auth.uid() = user_id);

drop policy if exists support_requests_insert_own on public.support_requests;
create policy support_requests_insert_own on public.support_requests
  for insert to authenticated
  with check (auth.uid() = user_id and status = 'open');

-- ── admins: intentionally NO policies (service_role + dashboard SQL only) ────
-- Do NOT add client policies here. Granting admin rights happens with a
-- manual SQL insert (see README) and is enforced server-side later.

-- ── RPC lockdown: callable by signed-in users only ────────────────────────────
revoke all on function public.link_referral(text) from public, anon;
grant execute on function public.link_referral(text) to authenticated;

revoke all on function public.my_team_overview() from public, anon;
grant execute on function public.my_team_overview() to authenticated;

revoke all on function public.my_team_members(int) from public, anon;
grant execute on function public.my_team_members(int) to authenticated;
