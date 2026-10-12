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
