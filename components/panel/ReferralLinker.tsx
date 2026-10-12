"use client";

import { useEffect } from "react";
import { createClient, isSupabaseConfigured } from "@/lib/supabase/client";

// Silently attributes a stored invite code (?ref=) to the signed-in user
// exactly once, via the one-time link_referral() database function.
// Best-effort only: missing tables or functions fail silently and the
// placeholder UI is unchanged.
export default function ReferralLinker() {
  useEffect(() => {
    (async () => {
      try {
        const code = localStorage.getItem("ecomora_pending_ref");
        if (!code || !isSupabaseConfigured()) return;
        const supabase = createClient();
        const {
          data: { user },
        } = await supabase.auth.getUser();
        if (!user) return;
        const { data: profile } = await supabase
          .from("profiles")
          .select("referred_by")
          .eq("id", user.id)
          .maybeSingle();
        if (!profile || (profile as { referred_by: string | null }).referred_by) {
          localStorage.removeItem("ecomora_pending_ref");
          return;
        }
        const { error } = await supabase.rpc("link_referral", {
          p_code: code.trim().toUpperCase(),
        });
        if (!error) {
          localStorage.removeItem("ecomora_pending_ref");
        }
      } catch {
        // Best-effort only.
      }
    })();
  }, []);

  return null;
}
