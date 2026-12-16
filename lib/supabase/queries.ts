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

export async function submitDepositRequest(
  supabase: SupabaseClient,
  input: { asset: "USDT" | "TRX"; amount: number; txHash: string }
): Promise<void> {
  const {
    data: { user },
  } = await supabase.auth.getUser();
  if (!user) throw new Error("not-authenticated");
  const { error } = await supabase.from("deposit_requests").insert({
    user_id: user.id,
    asset: input.asset,
    network: "TRON",
    amount: input.amount,
    tx_hash: input.txHash.trim() || null,
    status: "pending",
  });
  if (error) throw error;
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
