import type { SupabaseClient } from "@supabase/supabase-js";

export interface ProfileRow {
  id: string;
  email: string | null;
  mobile: string | null;
  display_name: string | null;
  referral_code: string;
  referred_by: string | null;
  created_at: string;
}

export interface LedgerEntry {
  id: string;
  kind: string;
  amount: number | string;
  currency: string;
  status: string;
  created_at: string;
}

export interface TeamLevelStat {
  level: number;
  member_count: number | string;
  commission_total: number | string;
}

export interface TeamMember {
  member_id: string;
  // Present only after migration 004 is applied; otherwise undefined and the
  // UI falls back to the previous identifier display.
  member_no?: number | string | null;
  display_name: string | null;
  joined_at: string;
  commission_total: number | string;
}

export interface PlanRow {
  id: string;
  slug: string | null;
  name: string;
  description: string | null;
  price: number | string | null;
  daily_return: number | string | null;
  duration_days: number | string | null;
  currency: string | null;
  sort_order: number | string | null;
}

export type WithdrawalMethod = "usdt_trc20" | "binance_id" | "binance_email";

export type WithdrawalStatus = "pending" | "approved" | "rejected" | "paid";

export interface WithdrawalRequest {
  id: string;
  amount: number | string;
  method: WithdrawalMethod;
  destination: string;
  status: WithdrawalStatus;
  admin_note: string | null;
  created_at: string;
}

// A package the signed-in user owns (migration 010 snapshot fields included).
export interface ActiveInvestment {
  id: string;
  plan_name: string;
  plan_slug: string | null;
  price_paid: number | string | null;
  daily_return: number | string | null;
  duration_days: number | string | null;
  days_credited: number | string | null;
  status: string;
  starts_at: string | null;
  ends_at: string | null;
  created_at: string;
  last_claimed_at?: string | null;
}


export function toNumber(value: number | string | null | undefined): number {
  const n = typeof value === "number" ? value : Number(value);
  return Number.isFinite(n) ? n : 0;
}

export function formatUSDT(value: number): string {
  return `${value.toFixed(2)} USDT`;
}

export async function fetchMyProfile(
  supabase: SupabaseClient
): Promise<{ profile: ProfileRow | null; userId: string | null }> {
  const {
    data: { user },
  } = await supabase.auth.getUser();
  if (!user) return { profile: null, userId: null };
  const { data, error } = await supabase
    .from("profiles")
    .select("id, email, mobile, display_name, referral_code, referred_by, created_at")
    .eq("id", user.id)
    .maybeSingle();
  if (error) throw error;
  return { profile: (data as ProfileRow | null) ?? null, userId: user.id };
}

export async function fetchSettledLedger(supabase: SupabaseClient): Promise<LedgerEntry[]> {
  const {
    data: { user },
  } = await supabase.auth.getUser();
  if (!user) return [];
  const { data, error } = await supabase
    .from("ledger_entries")
    .select("id, kind, amount, currency, status, created_at")
    .eq("user_id", user.id)
    .order("created_at", { ascending: false });
  if (error) throw error;
  return (data ?? []) as LedgerEntry[];
}

// Best-effort numeric member number (migration 004). Returns null when the
// user is signed out OR when the column does not exist yet remotely, so the
// app keeps working against the currently deployed schema.
export async function fetchMyMemberNo(supabase: SupabaseClient): Promise<number | null> {
  try {
    const {
      data: { user },
    } = await supabase.auth.getUser();
    if (!user) return null;
    const { data, error } = await supabase
      .from("profiles")
      .select("member_no")
      .eq("id", user.id)
      .maybeSingle();
    if (error) return null;
    const n = Number((data as { member_no?: unknown } | null)?.member_no);
    return Number.isFinite(n) && n > 0 ? n : null;
  } catch {
    return null;
  }
}

export async function fetchTeamOverview(supabase: SupabaseClient): Promise<TeamLevelStat[]> {
  const { data, error } = await supabase.rpc("my_team_overview");
  if (error) throw error;
  return (data ?? []) as TeamLevelStat[];
}

export async function fetchTeamMembers(
  supabase: SupabaseClient,
  level: number
): Promise<TeamMember[]> {
  const { data, error } = await supabase.rpc("my_team_members", { p_level: level });
  if (error) throw error;
  return (data ?? []) as TeamMember[];
}

export interface DepositMethodRow {
  id: string;
  label: string;
  asset: string;
  network: string;
  address: string;
  instructions: string | null;
  min_amount: number | string;
  max_amount: number | string | null;
  sort_order: number | string;
  method_type: "crypto" | "binance";
  binance_id: string | null;
  binance_email: string | null;
}

export interface DepositRequestRow {
  id: string;
  amount: number | string;
  asset: string;
  network: string;
  tx_hash: string | null;
  status: "pending" | "approved" | "rejected";
  admin_note: string | null;
  reviewed_at: string | null;
  created_at: string;
  method_id: string | null;
  destination_type: string | null;
  destination_value: string | null;
}

// Active deposit channels configured by an admin (migration 012). Addresses
// are shown exactly as stored; the RPC is what validates a submission.
export async function fetchDepositMethods(supabase: SupabaseClient): Promise<DepositMethodRow[]> {
  const { data, error } = await supabase
    .from("deposit_methods")
    .select(
      "id, label, asset, network, address, instructions, min_amount, max_amount, sort_order, method_type, binance_id, binance_email"
    )
    .eq("is_active", true)
    .order("sort_order", { ascending: true })
    .order("created_at", { ascending: true });
  if (error) throw error;
  return (data ?? []) as DepositMethodRow[];
}

export async function fetchMyDepositRequests(
  supabase: SupabaseClient,
  limit = 20
): Promise<DepositRequestRow[]> {
  const { data, error } = await supabase
    .from("deposit_requests")
    .select(
      "id, amount, asset, network, tx_hash, status, admin_note, reviewed_at, created_at, method_id, destination_type, destination_value"
    )
    .order("created_at", { ascending: false })
    .limit(limit);
  if (error) throw error;
  return (data ?? []) as DepositRequestRow[];
}

// The only client path that creates a deposit request: the database validates
// the method, destination, amount, tx hash format, duplicates, pending limit
// and cooldown.
export async function requestDeposit(
  supabase: SupabaseClient,
  input: {
    methodId: string;
    amount: number;
    txHash: string;
    destinationType?: "binance_id" | "binance_email" | null;
  }
): Promise<string> {
  const { data, error } = await supabase.rpc("request_deposit", {
    p_method_id: input.methodId,
    p_amount: input.amount,
    p_tx_hash: input.txHash.trim(),
    p_destination_type: input.destinationType ?? null,
  });
  if (error) throw error;
  return String(data);
}

// Published package catalogue (migration 008). RLS already restricts rows to
// `is_published = true`; the explicit filter keeps the intent obvious.
export async function fetchPublishedPlans(supabase: SupabaseClient): Promise<PlanRow[]> {
  const { data, error } = await supabase
    .from("plans")
    .select("id, slug, name, description, price, daily_return, duration_days, currency, sort_order")
    .eq("is_published", true)
    .order("sort_order", { ascending: true });
  if (error) throw error;
  return (data ?? []) as PlanRow[];
}

// The signed-in user's own withdrawal requests (migration 009).
export async function fetchMyWithdrawalRequests(
  supabase: SupabaseClient
): Promise<WithdrawalRequest[]> {
  const {
    data: { user },
  } = await supabase.auth.getUser();
  if (!user) return [];
  const { data, error } = await supabase
    .from("withdrawal_requests")
    .select("id, amount, method, destination, status, admin_note, created_at")
    .eq("user_id", user.id)
    .order("created_at", { ascending: false });
  if (error) throw error;
  return (data ?? []) as WithdrawalRequest[];
}

export interface PayoutAccountRow {
  id: string;
  method: WithdrawalMethod;
  destination: string;
  created_at: string;
}

// Saved payout destinations (migration 015). Clients can only read their own;
// saving and deleting go through the validated RPCs.
export async function fetchMyPayoutAccounts(
  supabase: SupabaseClient
): Promise<PayoutAccountRow[]> {
  const { data, error } = await supabase
    .from("payout_accounts")
    .select("id, method, destination, created_at")
    .order("created_at", { ascending: true });
  if (error) throw error;
  return (data ?? []) as PayoutAccountRow[];
}

export async function savePayoutAccount(
  supabase: SupabaseClient,
  method: WithdrawalMethod,
  destination: string
): Promise<string> {
  const { data, error } = await supabase.rpc("save_payout_account", {
    p_method: method,
    p_destination: destination.trim(),
  });
  if (error) throw error;
  return String(data);
}

export async function deletePayoutAccount(
  supabase: SupabaseClient,
  id: string
): Promise<void> {
  const { error } = await supabase.rpc("delete_payout_account", { p_id: id });
  if (error) throw error;
}

// Creates a pending request through the server-side RPC, which validates the
// minimum, the payout method, and the available balance. The request never
// moves money by itself.
export async function submitWithdrawalRequest(
  supabase: SupabaseClient,
  input: { amount: number; method: WithdrawalMethod; destination: string }
): Promise<string> {
  const { data, error } = await supabase.rpc("request_withdrawal", {
    p_amount: input.amount,
    p_method: input.method,
    p_destination: input.destination.trim(),
  });
  if (error) throw error;
  return String(data);
}

// Packages owned by the signed-in user, newest first (migration 010).
// The embedded `plans` row supplies the display name; snapshot columns keep
// the original price/return even if the catalogue changes later.
export async function fetchMyInvestments(
  supabase: SupabaseClient
): Promise<ActiveInvestment[]> {
  const {
    data: { user },
  } = await supabase.auth.getUser();
  if (!user) return [];
  const { data, error } = await supabase
    .from("user_investments")
    .select(
      "id, status, starts_at, ends_at, created_at, price_paid, daily_return, duration_days, days_credited, last_claimed_at, plans(name, slug)"
    )
    .eq("user_id", user.id)
    .order("created_at", { ascending: false });
  if (error) throw error;

  type JoinedPlan = { name: string | null; slug: string | null } | null;
  type Row = Omit<ActiveInvestment, "plan_name" | "plan_slug"> & { plans?: JoinedPlan };

  return ((data ?? []) as unknown as Row[]).map((row) => ({
    id: row.id,
    status: row.status,
    starts_at: row.starts_at,
    ends_at: row.ends_at,
    created_at: row.created_at,
    price_paid: row.price_paid,
    daily_return: row.daily_return,
    duration_days: row.duration_days,
    days_credited: row.days_credited,
    last_claimed_at: row.last_claimed_at ?? null,
    plan_name: row.plans?.name ?? "Package",
    plan_slug: row.plans?.slug ?? null,
  }));
}

// ── Ad gate, package claims and rewards (migration 016) ──────────────────────

export interface AdGateSettings {
  adUrl: string;
  seconds: number;
}

export async function fetchAdGateSettings(supabase: SupabaseClient): Promise<AdGateSettings> {
  const { data, error } = await supabase
    .from("platform_settings")
    .select("key, value")
    .in("key", ["ad_gate_url", "ad_gate_seconds"]);
  if (error) throw error;
  const map = Object.fromEntries((data ?? []).map((row) => [row.key, row.value]));
  const seconds = Number(map.ad_gate_seconds);
  return {
    adUrl: (map.ad_gate_url ?? "").trim(),
    seconds: Number.isFinite(seconds) ? Math.min(120, Math.max(3, Math.round(seconds))) : 10,
  };
}

export interface ClaimResult {
  amount: number;
  days_credited: number;
  duration_days: number;
  completed: boolean;
}

export async function claimInvestment(
  supabase: SupabaseClient,
  investmentId: string
): Promise<ClaimResult> {
  const { data, error } = await supabase.rpc("claim_investment", { p_id: investmentId });
  if (error) throw error;
  const row = data as { amount: number | string; days_credited: number; duration_days: number; completed: boolean };
  return {
    amount: toNumber(row.amount),
    days_credited: toNumber(row.days_credited),
    duration_days: toNumber(row.duration_days),
    completed: Boolean(row.completed),
  };
}

export interface RewardRow {
  id: string;
  name: string;
  description: string | null;
  amount: number | string;
  link: string | null;
  sort_order: number | string;
}

export async function fetchActiveRewards(supabase: SupabaseClient): Promise<RewardRow[]> {
  const { data, error } = await supabase
    .from("rewards")
    .select("id, name, description, amount, link, sort_order")
    .eq("is_active", true)
    .order("sort_order", { ascending: true })
    .order("created_at", { ascending: true });
  if (error) throw error;
  return (data ?? []) as RewardRow[];
}

export async function fetchMyRewardClaimIds(supabase: SupabaseClient): Promise<string[]> {
  const { data, error } = await supabase.from("reward_claims").select("reward_id");
  if (error) throw error;
  return (data ?? [])
    .map((row) => row.reward_id as string | null)
    .filter((id): id is string => Boolean(id));
}

export async function claimReward(
  supabase: SupabaseClient,
  rewardId: string
): Promise<number> {
  const { data, error } = await supabase.rpc("claim_reward", { p_reward_id: rewardId });
  if (error) throw error;
  return toNumber(data as number | string);
}

// Buys a package through `purchase_plan()`, which checks the available
// balance server-side and writes the investment plus its ledger debit.
export async function purchasePlan(
  supabase: SupabaseClient,
  planId: string
): Promise<string> {
  const { data, error } = await supabase.rpc("purchase_plan", { p_plan_id: planId });
  if (error) throw error;
  return String(data);
}
