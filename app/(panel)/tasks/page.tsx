"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { useLanguage } from "@/components/LanguageProvider";
import { PageHeader, EmptyState, SummaryCard, DataError } from "@/components/panel/ui";
import { useToast } from "@/components/panel/Toast";
import { formatUSDT } from "@/lib/supabase/queries";

interface FutureTask {
  id: string;
  planName: string;
  dailyEarning: string;
  totalEarned: string;
  expiry: string;
}

const activeTasks: FutureTask[] = [];

function ActiveTaskCard({ task }: { task: FutureTask }) {
  const { t } = useLanguage();
  const { push } = useToast();
  const tt = t.panel.tasks;

  return (
    <div className="rounded-[1.5rem] border border-white bg-white/90 shadow-card-elevated p-5 sm:p-6 backdrop-blur-sm">
      <div className="flex items-start justify-between gap-3 mb-4">
        <h3 className="text-lg font-bold text-navy">{task.planName}</h3>
        <span className="inline-flex items-center gap-1.5 rounded-full bg-accent/10 px-3 py-1 text-xs font-bold text-accent shrink-0">
          <span className="h-1.5 w-1.5 rounded-full bg-accent animate-pulse-soft" />
          {tt.active}
        </span>
      </div>
      <div className="grid grid-cols-3 gap-3 mb-5">
        <div className="rounded-xl bg-pale/70 p-3">
          <p className="text-[11px] font-semibold text-slate mb-1">{tt.dailyEarning}</p>
          <p className="text-sm font-bold text-navy">{task.dailyEarning}</p>
        </div>
        <div className="rounded-xl bg-pale/70 p-3">
          <p className="text-[11px] font-semibold text-slate mb-1">{tt.totalEarned}</p>
          <p className="text-sm font-bold text-navy">{task.totalEarned}</p>
        </div>
        <div className="rounded-xl bg-pale/70 p-3">
          <p className="text-[11px] font-semibold text-slate mb-1">{tt.expiry}</p>
          <p className="text-sm font-bold text-navy">{task.expiry}</p>
        </div>
      </div>
      <button
        type="button"
        onClick={() => push(tt.claimPending, "info")}
        className="btn-gradient w-full"
      >
        {tt.claim}
      </button>
    </div>
  );
}

export default function TasksPage() {
  const { t } = useLanguage();
  const tt = t.panel.tasks;
  const [tab, setTab] = useState<"tasks" | "plans">("tasks");
  const [income, setIncome] = useState<{ total: number; today: number } | null>(null);
  const [incomeLoaded, setIncomeLoaded] = useState(false);
  const [incomeLoading, setIncomeLoading] = useState(false);
  const [incomeError, setIncomeError] = useState(false);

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

  return (
    <div>
      <PageHeader eyebrow={tt.title} title={tt.title} subtitle={tt.subtitle} />

      {incomeError ? <DataError /> : null}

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
            {key === "tasks" ? tt.tabTasks : tt.tabPlans}
          </button>
        ))}
      </div>

      {tab === "tasks" ? (
        activeTasks.length === 0 ? (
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
            {activeTasks.map((task) => (
              <ActiveTaskCard key={task.id} task={task} />
            ))}
          </div>
        )
      ) : (
        <div className="rounded-[1.75rem] border border-white bg-white/90 shadow-card-elevated p-6 sm:p-8 backdrop-blur-sm relative overflow-hidden">
          <div className="absolute inset-x-10 top-0 h-px bg-gradient-to-r from-transparent via-primary/40 to-transparent" />
          <h2 className="text-xl font-bold text-navy mb-1">{tt.plansTabTitle}</h2>
          <p className="text-slate mb-5">{tt.plansTabDesc}</p>
          <Link href="/plans" className="btn-secondary">
            {tt.viewPlans}
          </Link>
        </div>
      )}
    </div>
  );
}
