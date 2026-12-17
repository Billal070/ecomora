"use client";

import { useCallback, useEffect, useState } from "react";
import Link from "next/link";
import { useLanguage } from "@/components/LanguageProvider";
import { PageHeader, EmptyState, SummaryCard, DataError } from "@/components/panel/ui";
import { GemIcon, getTierStyle } from "@/components/panel/plan-style";
import AdGateClaimButton from "@/components/panel/AdGateClaimButton";
import { useToast } from "@/components/panel/Toast";
import { createClient, isSupabaseConfigured } from "@/lib/supabase/client";
import {
  claimInvestment,
  fetchAdGateSettings,
  fetchMyInvestments,
  formatUSDT,
  toNumber,
  type ActiveInvestment,
  type AdGateSettings,
} from "@/lib/supabase/queries";

function ActiveTaskCard({
  investment,
  adSettings,
  onClaim,
}: {
  investment: ActiveInvestment;
  adSettings: AdGateSettings;
  onClaim: (investment: ActiveInvestment) => Promise<void>;
}) {
  const { t } = useLanguage();
  const tt = t.panel.tasks;

  const daily = toNumber(investment.daily_return);
  const days = Math.max(1, Math.round(toNumber(investment.duration_days) || 30));
  const credited = Math.min(days, Math.max(0, Math.round(toNumber(investment.days_credited))));
  const earned = daily * credited;
  const completed = investment.status === "completed" || credited >= days;
  const progress = Math.min(100, Math.round((credited / days) * 100));

  const expiry = investment.ends_at
    ? new Date(investment.ends_at).toLocaleDateString()
    : "—";

  return (
    <div className="rounded-[1.5rem] border border-white bg-white/90 shadow-card-elevated p-5 sm:p-6 backdrop-blur-sm">
      <div className="flex items-start justify-between gap-3 mb-4">
        <div>
          <h3 className="text-lg font-bold text-navy">{investment.plan_name}</h3>
          <p className="text-[11px] font-semibold text-slate mt-0.5">
            {tt.invested}: {formatUSDT(toNumber(investment.price_paid))}
          </p>
        </div>
        <span
          className={`inline-flex items-center gap-1.5 rounded-full px-3 py-1 text-xs font-bold shrink-0 ${
            completed ? "bg-primary/10 text-primary" : "bg-accent/10 text-accent"
          }`}
        >
          <span
            className={`h-1.5 w-1.5 rounded-full ${
              completed ? "bg-primary" : "bg-accent animate-pulse-soft"
            }`}
          />
          {completed ? tt.completed : tt.active}
        </span>
      </div>

      <div className="grid grid-cols-3 gap-3 mb-4">
        <div className="rounded-xl bg-pale/70 p-3">
          <p className="text-[11px] font-semibold text-slate mb-1">{tt.dailyEarning}</p>
          <p className="text-sm font-bold text-navy">{formatUSDT(daily)}</p>
        </div>
        <div className="rounded-xl bg-pale/70 p-3">
          <p className="text-[11px] font-semibold text-slate mb-1">{tt.totalEarned}</p>
          <p className="text-sm font-bold text-accent">{formatUSDT(earned)}</p>
        </div>
        <div className="rounded-xl bg-pale/70 p-3">
          <p className="text-[11px] font-semibold text-slate mb-1">{tt.expiry}</p>
          <p className="text-sm font-bold text-navy">{expiry}</p>
        </div>
      </div>

      <div className="mb-4">
        <div className="mb-1.5 flex items-center justify-between text-[11px] font-semibold">
          <span className="text-slate">{tt.progress}</span>
          <span className="text-navy">
            {credited} / {days} {t.panel.plans.dayUnit}
          </span>
        </div>
        <div className="h-2 w-full overflow-hidden rounded-full bg-pale">
          <div
            className="h-full rounded-full bg-gradient-to-r from-primary to-secondary transition-all"
            style={{ width: `${progress}%` }}
          />
        </div>
      </div>

      <AdGateClaimButton
        adUrl={adSettings.adUrl}
        seconds={adSettings.seconds}
        onClaim={() => onClaim(investment)}
        completed={completed}
      />
    </div>
  );
}

// One premium card per purchased package, styled like the catalogue cards.
// A user can own several packages at once (the same one more than once too),
// so this is rendered in a grid.
function PurchasedPlanCard({
  investment,
  adSettings,
  onClaim,
}: {
  investment: ActiveInvestment;
  adSettings: AdGateSettings;
  onClaim: (investment: ActiveInvestment) => Promise<void>;
}) {
  const { t } = useLanguage();
  const tt = t.panel.tasks;
  const tier = getTierStyle(investment.plan_slug);

  const daily = toNumber(investment.daily_return);
  const days = Math.max(1, Math.round(toNumber(investment.duration_days) || 30));
  const credited = Math.min(days, Math.max(0, Math.round(toNumber(investment.days_credited))));
  const earned = daily * credited;
  const completed = investment.status === "completed" || credited >= days;
  const progress = Math.min(100, Math.round((credited / days) * 100));

  const started = investment.starts_at
    ? new Date(investment.starts_at).toLocaleDateString()
    : "—";
  const expiry = investment.ends_at
    ? new Date(investment.ends_at).toLocaleDateString()
    : "—";

  return (
    <article className="group relative flex flex-col overflow-hidden rounded-[1.5rem] border border-white bg-white/90 shadow-card-elevated backdrop-blur-sm transition-all duration-300 hover:-translate-y-1 hover:shadow-panel">
      <div className={`h-1.5 w-full bg-gradient-to-r ${tier.grad}`} />
      <div
        aria-hidden="true"
        className={`pointer-events-none absolute -right-10 -top-10 h-32 w-32 rounded-full ${tier.glow} blur-2xl opacity-60 transition-opacity duration-300 group-hover:opacity-90`}
      />

      <div className="relative flex flex-1 flex-col p-5">
        <div className="mb-4 flex items-start justify-between gap-2">
          <div className="flex min-w-0 items-center gap-3">
            <span
              className={`flex h-11 w-11 shrink-0 items-center justify-center rounded-2xl bg-gradient-to-br ${tier.grad} text-white shadow-md`}
            >
              {GemIcon}
            </span>
            <div className="min-w-0">
              <h3 className="truncate text-lg font-bold leading-none text-navy">
                {investment.plan_name}
              </h3>
              <p className="mt-1 text-[11px] font-semibold uppercase tracking-wider text-slate">
                {days} {t.panel.plans.dayUnit}
              </p>
            </div>
          </div>
          <span
            className={`inline-flex shrink-0 items-center gap-1.5 rounded-full px-2.5 py-1 text-[10px] font-bold ${
              completed ? "bg-primary/10 text-primary" : "bg-accent/10 text-accent"
            }`}
          >
            <span
              className={`h-1.5 w-1.5 rounded-full ${
                completed ? "bg-primary" : "bg-accent animate-pulse-soft"
              }`}
            />
            {completed ? tt.completed : tt.active}
          </span>
        </div>

        <div className="mb-3 rounded-2xl bg-pale/70 px-3.5 py-3">
          <div className="flex items-end justify-between gap-2">
            <div>
              <p className="text-[10px] font-bold uppercase tracking-wider text-slate">
                {tt.invested}
              </p>
              <p className="text-xl font-extrabold tracking-tight text-navy">
                {formatUSDT(toNumber(investment.price_paid))}
              </p>
            </div>
            <div className="text-right">
              <p className="text-[10px] font-bold uppercase tracking-wider text-slate">
                {tt.totalEarned}
              </p>
              <p className="text-xl font-extrabold tracking-tight text-accent">
                +{formatUSDT(earned)}
              </p>
            </div>
          </div>
        </div>

        <div className="mb-4 grid grid-cols-2 gap-2">
          <div className="rounded-xl border border-line/70 bg-white px-2.5 py-2">
            <p className="mb-0.5 text-[10px] font-semibold text-slate">{tt.dailyEarning}</p>
            <p className="text-sm font-extrabold text-navy">{formatUSDT(daily)}</p>
          </div>
          <div className="rounded-xl border border-line/70 bg-white px-2.5 py-2">
            <p className="mb-0.5 text-[10px] font-semibold text-slate">{tt.expiry}</p>
            <p className="truncate text-sm font-extrabold text-navy">{expiry}</p>
          </div>
        </div>

        <div className="mt-auto">
          <div className="mb-1.5 flex items-center justify-between text-[11px] font-semibold">
            <span className="text-slate">{tt.progress}</span>
            <span className="text-navy">
              {credited} / {days} {t.panel.plans.dayUnit} · {progress}%
            </span>
          </div>
          <div className="h-2 w-full overflow-hidden rounded-full bg-pale">
            <div
              className={`h-full rounded-full bg-gradient-to-r ${tier.grad} transition-all`}
              style={{ width: `${progress}%` }}
            />
          </div>
          <p className="mt-2 text-[11px] text-slate">
            {tt.started}: {started}
          </p>

          <div className="mt-4">
            <AdGateClaimButton
              adUrl={adSettings.adUrl}
              seconds={adSettings.seconds}
              onClaim={() => onClaim(investment)}
              completed={completed}
              className="btn-gradient w-full text-sm"
            />
          </div>
        </div>
      </div>
    </article>
  );
}

export default function TasksPage() {
  const { t } = useLanguage();
  const tt = t.panel.tasks;
  const { push } = useToast();
  const [adSettings, setAdSettings] = useState<AdGateSettings>({ adUrl: "", seconds: 10 });
  const [tab, setTab] = useState<"tasks" | "plans">("tasks");
  const [income, setIncome] = useState<{ total: number; today: number } | null>(null);
  const [incomeLoaded, setIncomeLoaded] = useState(false);
  const [incomeLoading, setIncomeLoading] = useState(false);
  const [incomeError, setIncomeError] = useState(false);

  const [investments, setInvestments] = useState<ActiveInvestment[] | null>(null);
  const [investmentsFailed, setInvestmentsFailed] = useState(false);

  // Plain totals of stored settled income rows (earning/commission/reward).
  // No rates, formulas, or projections of any kind.
  useEffect(() => {
    let cancelled = false;
    (async () => {
      try {
        const { createClient, isSupabaseConfigured } = await import("@/lib/supabase/client");
        if (!isSupabaseConfigured()) return;
        if (!cancelled) setIncomeLoading(true);
        const { fetchSettledLedger, toNumber } = await import("@/lib/supabase/queries");
        const rows = await fetchSettledLedger(createClient());
        if (cancelled) return;
        const credits = rows.filter(
          (e) => e.status === "settled" && ["earning", "commission", "reward"].includes(e.kind)
        );
        const now = new Date();
        const today = credits.filter((e) => {
          const d = new Date(e.created_at);
          return (
            d.getFullYear() === now.getFullYear() &&
            d.getMonth() === now.getMonth() &&
            d.getDate() === now.getDate()
          );
        });
        setIncome({
          total: credits.reduce((acc, e) => acc + toNumber(e.amount), 0),
          today: today.reduce((acc, e) => acc + toNumber(e.amount), 0),
        });
        setIncomeLoaded(true);
      } catch {
        if (!cancelled) setIncomeError(true);
      } finally {
        if (!cancelled) setIncomeLoading(false);
      }
    })();
    return () => {
      cancelled = true;
    };
  }, []);

  // Packages the signed-in user owns (migrations 010).
  useEffect(() => {
    let cancelled = false;
    (async () => {
      try {
        const { createClient, isSupabaseConfigured } = await import("@/lib/supabase/client");
        if (!isSupabaseConfigured()) {
          if (!cancelled) setInvestments([]);
          return;
        }
        const rows = await fetchMyInvestments(createClient());
        if (!cancelled) setInvestments(rows);
      } catch {
        if (!cancelled) {
          setInvestments([]);
          setInvestmentsFailed(true);
        }
      }
    })();
    return () => {
      cancelled = true;
    };
  }, []);

  const activeInvestments = (investments ?? []).filter((row) => row.status !== "cancelled");

  // Rewarded-ad configuration (admin editable); empty url = no gate.
  useEffect(() => {
    let cancelled = false;
    (async () => {
      try {
        if (!isSupabaseConfigured()) return;
        const settings = await fetchAdGateSettings(createClient());
        if (!cancelled) setAdSettings(settings);
      } catch {
        // The claim still works without the gate.
      }
    })();
    return () => {
      cancelled = true;
    };
  }, []);

  const handleClaim = useCallback(
    async (investment: ActiveInvestment) => {
      try {
        const supabase = createClient();
        const result = await claimInvestment(supabase, investment.id);
        push(tt.claimSuccess.replace("{amount}", formatUSDT(result.amount)), "success");
        const rows = await fetchMyInvestments(supabase);
        setInvestments(rows);
      } catch (e) {
        const message = String((e as { message?: string } | null)?.message ?? "");
        if (message.includes("already_claimed_today")) {
          push(tt.alreadyClaimed, "info");
        } else if (message.includes("completed") || message.includes("not_active")) {
          push(tt.notActive, "info");
        } else {
          push(tt.claimFailed, "error");
        }
      }
    },
    [push, tt]
  );

  return (
    <div>
      <PageHeader eyebrow={tt.title} title={tt.title} subtitle={tt.subtitle} />

      {incomeError || investmentsFailed ? <DataError /> : null}

      <div className="grid sm:grid-cols-2 gap-4 mb-6">
        <SummaryCard
          icon={
            <svg className="h-5 w-5" fill="none" viewBox="0 0 24 24" strokeWidth={1.8} stroke="currentColor">
              <path strokeLinecap="round" strokeLinejoin="round" d="M2.25 18L9 11.25l4.306 4.307a11.95 11.95 0 015.814-5.519l2.74-1.22m0 0l-5.94-2.28m5.94 2.28l-2.28 5.941" />
            </svg>
          }
          label={tt.totalIncome}
          value={incomeLoaded && !incomeError ? formatUSDT(income?.total ?? 0) : "— USDT"}
          tint="from-primary to-primary-dark shadow-primary/30"
          loading={incomeLoading && !incomeError}
        />
        <SummaryCard
          icon={
            <svg className="h-5 w-5" fill="none" viewBox="0 0 24 24" strokeWidth={1.8} stroke="currentColor">
              <path strokeLinecap="round" strokeLinejoin="round" d="M12 6v6h4.5m4.5 0a9 9 0 11-18 0 9 9 0 0118 0z" />
            </svg>
          }
          label={tt.todayEarnings}
          value={incomeLoaded && !incomeError ? formatUSDT(income?.today ?? 0) : "— USDT"}
          tint="from-accent to-accent/70 shadow-accent/30"
          loading={incomeLoading && !incomeError}
        />
      </div>

      <div className="flex gap-2 rounded-2xl border border-line/70 bg-white/70 p-1.5 mb-6 w-fit" role="tablist" aria-label={tt.title}>
        {(["tasks", "plans"] as const).map((key) => (
          <button
            key={key}
            role="tab"
            aria-selected={tab === key}
            onClick={() => setTab(key)}
            className={`rounded-xl px-6 py-2.5 text-sm font-bold transition-all ${
              tab === key
                ? "bg-primary text-white shadow-md shadow-primary/25"
                : "text-slate hover:text-navy"
            }`}
          >
            {key === "tasks"
              ? tt.tabTasks
              : activeInvestments.length > 0
                ? `${tt.tabPlans} (${activeInvestments.length})`
                : tt.tabPlans}
          </button>
        ))}
      </div>

      {tab === "tasks" ? (
        investments === null ? (
          <div className="grid gap-4" aria-hidden="true">
            {[0, 1].map((i) => (
              <div
                key={i}
                className="h-[260px] rounded-[1.5rem] border border-white bg-white/70 shadow-card animate-pulse-soft"
              />
            ))}
          </div>
        ) : activeInvestments.length === 0 ? (
          <EmptyState
            icon={
              <svg className="h-8 w-8" fill="none" viewBox="0 0 24 24" strokeWidth={1.5} stroke="currentColor">
                <path strokeLinecap="round" strokeLinejoin="round" d="M11.35 3.836c-.065.21-.1.433-.1.664 0 .414.336.75.75.75h4.5a.75.75 0 00.75-.75 2.25 2.25 0 00-.1-.664m-5.8 0A2.251 2.251 0 0113.5 2.25H15c1.012 0 1.867.668 2.15 1.586m-5.8 0c-.376.023-.75.05-1.124.08C9.095 4.01 8.25 4.973 8.25 6.108V8.25m8.9-4.414c.376.023.75.05 1.124.08 1.131.094 1.976 1.057 1.976 2.192V16.5A2.25 2.25 0 0118 18.75h-2.25m-7.5-10.5H4.875c-.621 0-1.125.504-1.125 1.125v11.25c0 .621.504 1.125 1.125 1.125h9.75c.621 0 1.125-.504 1.125-1.125V18.75m-7.5-10.5h6.375c.621 0 1.125.504 1.125 1.125v9.375" />
              </svg>
            }
            title={tt.emptyTitle}
            desc={tt.emptyDesc}
            actionLabel={tt.explorePlans}
            actionHref="/plans"
          />
        ) : (
          <div className="grid gap-4">
            {activeInvestments.map((investment) => (
              <ActiveTaskCard
                key={investment.id}
                investment={investment}
                adSettings={adSettings}
                onClaim={handleClaim}
              />
            ))}
          </div>
        )
      ) : investments === null ? (
        <div className="grid gap-4 sm:grid-cols-2" aria-hidden="true">
          {[0, 1].map((i) => (
            <div
              key={i}
              className="h-[220px] rounded-[1.5rem] border border-white bg-white/70 shadow-card animate-pulse-soft"
            />
          ))}
        </div>
      ) : activeInvestments.length === 0 ? (
        <div className="rounded-[1.75rem] border border-white bg-white/90 shadow-card-elevated px-6 py-12 sm:py-14 backdrop-blur-sm text-center">
          <span className="mx-auto mb-4 flex h-14 w-14 items-center justify-center rounded-2xl bg-primary/10 text-primary">
            <svg className="h-7 w-7" fill="none" viewBox="0 0 24 24" strokeWidth={1.6} stroke="currentColor">
              <path
                strokeLinecap="round"
                strokeLinejoin="round"
                d="M21 7.5l-9-5.25L3 7.5m18 0l-9 5.25m9-5.25v9l-9 5.25M3 7.5l9 5.25M3 7.5v9l9 5.25m0-9v9"
              />
            </svg>
          </span>
          <h2 className="text-lg font-bold text-navy">{tt.noPlansTitle}</h2>
          <p className="mx-auto mt-1 max-w-sm text-sm text-slate">{tt.noPlansDesc}</p>
          <Link href="/plans" className="btn-gradient mt-6 inline-flex">
            {tt.viewPlans}
          </Link>
        </div>
      ) : (
        <>
          <div className="mb-4 flex flex-wrap items-end justify-between gap-3">
            <div>
              <h2 className="text-lg font-bold text-navy">{tt.purchasedTitle}</h2>
              <p className="text-sm text-slate">{tt.purchasedDesc}</p>
            </div>
            <Link href="/plans" className="btn-secondary text-sm">
              {tt.buyMore}
            </Link>
          </div>

          <div className="mb-4 grid grid-cols-3 gap-2 sm:gap-3">
            {[
              { label: tt.ownedCount, value: String(activeInvestments.length) },
              {
                label: tt.totalInvested,
                value: formatUSDT(
                  activeInvestments.reduce((acc, row) => acc + toNumber(row.price_paid), 0)
                ),
              },
              {
                label: tt.dailyIncome,
                value: formatUSDT(
                  activeInvestments.reduce((acc, row) => acc + toNumber(row.daily_return), 0)
                ),
              },
            ].map((stat) => (
              <div
                key={stat.label}
                className="rounded-2xl border border-line/60 bg-white/80 px-3 py-2.5 backdrop-blur-sm"
              >
                <p className="text-[10px] font-bold uppercase tracking-wider text-slate">
                  {stat.label}
                </p>
                <p className="mt-0.5 truncate text-sm font-extrabold text-navy">{stat.value}</p>
              </div>
            ))}
          </div>

          <div className="grid gap-4 sm:grid-cols-2">
            {activeInvestments.map((investment) => (
              <PurchasedPlanCard
                key={investment.id}
                investment={investment}
                adSettings={adSettings}
                onClaim={handleClaim}
              />
            ))}
          </div>
        </>
      )}
    </div>
  );
}
