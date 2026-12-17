"use client";

import { useCallback, useEffect, useState } from "react";
import { useLanguage } from "@/components/LanguageProvider";
import { PageHeader, DataError } from "@/components/panel/ui";
import { useToast } from "@/components/panel/Toast";
import { createClient, isSupabaseConfigured } from "@/lib/supabase/client";
import {
  claimReward,
  fetchActiveRewards,
  fetchMyRewardClaimIds,
  formatUSDT,
  toNumber,
  type RewardRow,
} from "@/lib/supabase/queries";

export default function RewardsPage() {
  const { t } = useLanguage();
  const r = t.panel.rewards;
  const { push } = useToast();

  const [rewards, setRewards] = useState<RewardRow[] | null>(null);
  const [claimed, setClaimed] = useState<Set<string>>(new Set());
  const [failed, setFailed] = useState(false);
  const [claiming, setClaiming] = useState<string | null>(null);

  const load = useCallback(async () => {
    if (!isSupabaseConfigured()) {
      setRewards([]);
      return;
    }
    try {
      const supabase = createClient();
      const [rows, claimIds] = await Promise.all([
        fetchActiveRewards(supabase),
        fetchMyRewardClaimIds(supabase),
      ]);
      setRewards(rows);
      setClaimed(new Set(claimIds));
      setFailed(false);
    } catch {
      setRewards([]);
      setFailed(true);
    }
  }, []);

  useEffect(() => {
    load();
  }, [load]);

  async function handleClaim(reward: RewardRow) {
    setClaiming(reward.id);
    try {
      const amount = await claimReward(createClient(), reward.id);
      push(r.claimSuccess.replace("{amount}", formatUSDT(amount)), "success");
      await load();
    } catch (e) {
      const message = String((e as { message?: string } | null)?.message ?? "");
      if (message.includes("already_claimed")) {
        push(r.alreadyClaimed, "info");
        await load();
      } else if (message.includes("reward_unavailable")) {
        push(r.rewardUnavailable, "error");
        await load();
      } else {
        push(r.claimFailed, "error");
      }
    } finally {
      setClaiming(null);
    }
  }

  return (
    <div>
      <PageHeader eyebrow={r.eyebrow} title={r.title} subtitle={r.subtitle} />

      {failed ? <DataError /> : null}

      <div className="relative overflow-hidden rounded-[1.75rem] bg-gradient-to-br from-primary to-primary-dark shadow-panel p-5 sm:p-6 mb-5 text-white">
        <div className="absolute -top-14 -right-14 h-52 w-52 rounded-full bg-white/15 blur-3xl" />
        <div className="absolute -bottom-16 -left-10 h-52 w-52 rounded-full bg-secondary/30 blur-3xl" />
        <div className="relative">
          <div className="mb-4 flex h-12 w-12 items-center justify-center rounded-2xl bg-white/20">
            <svg className="h-6 w-6" fill="none" viewBox="0 0 24 24" strokeWidth={1.5} stroke="currentColor">
              <path strokeLinecap="round" strokeLinejoin="round" d="M21 11.25v8.25a1.5 1.5 0 01-1.5 1.5H4.5a1.5 1.5 0 01-1.5-1.5v-8.25M12 4.875A2.625 2.625 0 109.375 7.5H12m0-2.625V7.5m0-2.625A2.625 2.625 0 1114.625 7.5H12m0 0V21m-8.625-9.75h18c.621 0 1.125-.504 1.125-1.125v-1.5c0-.621-.504-1.125-1.125-1.125h-18c-.621 0-1.125.504-1.125 1.125v1.5c0 .621.504 1.125 1.125 1.125z" />
            </svg>
          </div>
          <h2 className="mb-1 text-xl font-bold">{r.dailyTitle}</h2>
          <p className="text-sm leading-relaxed text-white/80">{r.dailyDesc}</p>
        </div>
      </div>

      <div className="mb-3 flex items-end justify-between gap-3">
        <div>
          <h2 className="text-base font-bold text-navy">{r.availableTitle}</h2>
          <p className="text-[11px] text-slate">{r.availableEmptyDesc}</p>
        </div>
        {rewards && rewards.length > 0 ? (
          <span className="rounded-full bg-primary/10 px-2.5 py-1 text-[11px] font-bold text-primary">
            {rewards.length}
          </span>
        ) : null}
      </div>

      {rewards === null ? (
        <div className="grid gap-3 sm:grid-cols-2" aria-hidden="true">
          {[0, 1].map((i) => (
            <div key={i} className="h-44 rounded-[1.5rem] bg-white/70 shadow-card animate-pulse-soft" />
          ))}
        </div>
      ) : rewards.length === 0 ? (
        <div className="rounded-[1.5rem] border border-dashed border-line bg-white/60 px-6 py-10 text-center">
          <p className="text-sm font-bold text-navy">{r.availableEmpty}</p>
          <p className="mt-1 text-xs text-slate">{r.availableEmptyDesc}</p>
        </div>
      ) : (
        <div className="grid gap-3 sm:grid-cols-2">
          {rewards.map((reward) => {
            const isClaimed = claimed.has(reward.id);
            return (
              <article
                key={reward.id}
                className="relative flex flex-col overflow-hidden rounded-[1.5rem] border border-white bg-white/90 shadow-card-elevated backdrop-blur-sm"
              >
                <div className="h-1.5 w-full bg-gradient-to-r from-accent to-primary" />
                <div className="flex flex-1 flex-col p-5">
                  <div className="mb-3 flex items-start justify-between gap-2">
                    <div className="flex min-w-0 items-center gap-3">
                      <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-2xl bg-gradient-to-br from-accent to-[#0d9488] text-white shadow-md">
                        <svg className="h-5 w-5" fill="none" viewBox="0 0 24 24" strokeWidth={1.6} stroke="currentColor">
                          <path strokeLinecap="round" strokeLinejoin="round" d="M21 11.25v8.25a1.5 1.5 0 01-1.5 1.5H4.5a1.5 1.5 0 01-1.5-1.5v-8.25M12 4.875A2.625 2.625 0 109.375 7.5H12m0-2.625V7.5m0-2.625A2.625 2.625 0 1114.625 7.5H12m0 0V21m-8.625-9.75h18c.621 0 1.125-.504 1.125-1.125v-1.5c0-.621-.504-1.125-1.125-1.125h-18c-.621 0-1.125.504-1.125 1.125v1.5c0 .621.504 1.125 1.125 1.125z" />
                        </svg>
                      </span>
                      <div className="min-w-0">
                        <h3 className="truncate text-base font-bold text-navy">{reward.name}</h3>
                        <p className="text-[11px] font-bold uppercase tracking-wider text-accent">
                          +{formatUSDT(toNumber(reward.amount))}
                        </p>
                      </div>
                    </div>
                    {isClaimed ? (
                      <span className="shrink-0 rounded-full bg-accent/10 px-2.5 py-1 text-[10px] font-bold text-accent">
                        {r.claimed}
                      </span>
                    ) : null}
                  </div>

                  {reward.description ? (
                    <p className="mb-4 text-xs leading-relaxed text-slate">{reward.description}</p>
                  ) : null}

                  <div className="mt-auto flex gap-2">
                    {reward.link ? (
                      <a
                        href={reward.link}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="btn-secondary flex-1 text-sm"
                      >
                        {r.openLink}
                      </a>
                    ) : null}
                    <button
                      type="button"
                      onClick={() => handleClaim(reward)}
                      disabled={isClaimed || claiming === reward.id}
                      className="btn-gradient flex-1 whitespace-nowrap text-sm disabled:cursor-not-allowed disabled:opacity-60"
                    >
                      {isClaimed ? r.claimed : claiming === reward.id ? r.claiming : r.claim}
                    </button>
                  </div>
                </div>
              </article>
            );
          })}
        </div>
      )}
    </div>
  );
}
