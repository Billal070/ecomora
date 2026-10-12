"use client";

import { useEffect, useState } from "react";
import { createClient, isSupabaseConfigured } from "@/lib/supabase/client";
import { fetchMyMemberNo, fetchMyProfile, fetchSettledLedger, toNumber } from "@/lib/supabase/queries";

export interface AccountSummary {
  name: string | null;
  memberNo: number | null;
  email: string | null;
  mobile: string | null;
  code: string | null;
  hasRows: boolean;
  balance: number | null;
  totalRecharge: number | null;
  totalWithdrawn: number | null;
  loading: boolean;
  loaded: boolean;
  error: boolean;
}

// Live account data when Supabase is configured and signed in; every field
// stays null (placeholder UI) otherwise. Displayed sums are plain totals of
// stored settled ledger rows — no earning logic of any kind.
export function useAccountSummary(): AccountSummary {
  const [state, setState] = useState<Omit<AccountSummary, "loading" | "loaded" | "error">>({
    name: null,
    memberNo: null,
    email: null,
    mobile: null,
    code: null,
    hasRows: false,
    balance: null,
    totalRecharge: null,
    totalWithdrawn: null,
  });
  const [loading, setLoading] = useState(true);
  const [loaded, setLoaded] = useState(false);
  const [error, setError] = useState(false);

  useEffect(() => {
    let cancelled = false;
    (async () => {
      try {
        if (!isSupabaseConfigured()) return;
        const supabase = createClient();
        const {
          data: { user },
        } = await supabase.auth.getUser();
        if (!user || cancelled) return;

        // Each fetch is isolated: a missing table or failed query blanks only
        // its own fields, never the profile identity (code, mobile, name).
        let profile: Awaited<ReturnType<typeof fetchMyProfile>>["profile"] = null;
        try {
          ({ profile } = await fetchMyProfile(supabase));
        } catch {
          if (!cancelled) setError(true);
        }

        let entries: Awaited<ReturnType<typeof fetchSettledLedger>> = [];
        try {
          entries = await fetchSettledLedger(supabase);
        } catch {
          if (!cancelled) setError(true);
        }

        // Best-effort by design: null when the column does not exist yet.
        const memberNo = await fetchMyMemberNo(supabase);

        if (cancelled) return;
        const settled = entries.filter((e) => e.status === "settled");
        const sum = (kind: string) =>
          settled.filter((e) => e.kind === kind).reduce((acc, e) => acc + toNumber(e.amount), 0);
        const balance = settled.reduce((acc, e) => acc + toNumber(e.amount), 0);
        setLoaded(true);
        setState({
          name: profile?.display_name ?? null,
          memberNo,
          email: user.email ?? profile?.email ?? null,
          mobile: profile?.mobile ?? null,
          code: profile?.referral_code ?? null,
          hasRows: settled.length > 0,
          balance: settled.length > 0 ? balance : null,
          totalRecharge: settled.some((e) => e.kind === "deposit") ? sum("deposit") : null,
          totalWithdrawn:
            settled.some((e) => e.kind === "withdrawal") ? Math.abs(sum("withdrawal")) : null,
        });
      } catch {
        if (!cancelled) setError(true);
      } finally {
        if (!cancelled) setLoading(false);
      }
    })();
    return () => {
      cancelled = true;
    };
  }, []);

  return { ...state, loading, loaded, error };
}
