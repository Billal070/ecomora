"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { useLanguage } from "@/components/LanguageProvider";
import { PageHeader, EmptyState, DataError } from "@/components/panel/ui";
import { useToast } from "@/components/panel/Toast";
import { useAccountSummary } from "@/components/panel/use-account";
import { createClient, isSupabaseConfigured } from "@/lib/supabase/client";
import {
  fetchPublishedPlans,
  formatUSDT,
  purchasePlan,
  toNumber,
  type PlanRow,
} from "@/lib/supabase/queries";

interface TierStyle {
  grad: string;
  chip: string;
  glow: string;
}

// Static Tailwind class strings (JIT-safe): each tier keeps the blue theme but
// carries its own subtle accent.
const TIER_STYLES: Record<string, TierStyle> = {
  bronze: {
    grad: "from-[#b45309] to-[#7c2d12]",
    chip: "bg-[#b45309]/10 text-[#b45309]",
    glow: "bg-[#b45309]/20",
  },
  copper: {
    grad: "from-[#c2410c] to-[#9a3412]",
    chip: "bg-[#c2410c]/10 text-[#c2410c]",
    glow: "bg-[#c2410c]/20",
  },
  silver: {
    grad: "from-[#64748b] to-[#475569]",
    chip: "bg-[#64748b]/10 text-[#475569]",
    glow: "bg-[#64748b]/20",
  },
  gold: {
    grad: "from-[#ca8a04] to-[#a16207]",
    chip: "bg-[#ca8a04]/10 text-[#a16207]",
    glow: "bg-[#ca8a04]/20",
  },
  elite: {
    grad: "from-primary to-primary-dark",
    chip: "bg-primary/10 text-primary",
    glow: "bg-primary/20",
  },
  pro: {
    grad: "from-secondary to-primary",
    chip: "bg-secondary/15 text-primary",
    glow: "bg-secondary/25",
  },
  master: {
    grad: "from-accent to-[#0d9488]",
    chip: "bg-accent/10 text-[#0d9488]",
    glow: "bg-accent/20",
  },
  legend: {
    grad: "from-navy to-[#334155]",
    chip: "bg-navy/10 text-navy",
    glow: "bg-navy/20",
  },
};

const FALLBACK_STYLE: TierStyle = {
  grad: "from-primary to-primary-dark",
  chip: "bg-primary/10 text-primary",
  glow: "bg-primary/20",
};

const GemIcon = (
  <svg className="h-5 w-5" fill="none" viewBox="0 0 24 24" strokeWidth={1.6} stroke="currentColor">
    <path
      strokeLinecap="round"
      strokeLinejoin="round"
      d="M6 3.75h12l3 5.25-9 11.25L3 9l3-5.25zM3 9h18M9 3.75L7.5 9l4.5 11.25L16.5 9 15 3.75"
    />
  </svg>
);

function formatAmount(value: number): string {
  return `$${value.toFixed(2)}`;
}

export default function PlansPage() {
  const { t } = useLanguage();
  const p = t.panel.plans;
  const { push } = useToast();
  const router = useRouter();
  const account = useAccountSummary();

  const [plans, setPlans] = useState<PlanRow[] | null>(null);
  const [failed, setFailed] = useState(false);

  // Purchase confirmation
  const [selected, setSelected] = useState<PlanRow | null>(null);
  const [buying, setBuying] = useState(false);
  const [buyError, setBuyError] = useState<string | null>(null);

  useEffect(() => {
    let cancelled = false;
    (async () => {
      try {
        if (!isSupabaseConfigured()) {
          if (!cancelled) setPlans([]);
          return;
        }
        const rows = await fetchPublishedPlans(createClient());
        if (!cancelled) setPlans(rows);
      } catch {
        if (!cancelled) {
          setPlans([]);
          setFailed(true);
        }
      }
    })();
    return () => {
      cancelled = true;
    };
  }, []);

  // Escape closes the confirmation sheet.
  useEffect(() => {
    if (!selected) return;
    const onKey = (event: KeyboardEvent) => {
      if (event.key === "Escape" && !buying) closeDialog();
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [selected, buying]);

  function closeDialog() {
    setSelected(null);
    setBuyError(null);
  }

  const selectedPrice = selected ? toNumber(selected.price) : 0;
  const selectedDaily = selected ? toNumber(selected.daily_return) : 0;
  const selectedDays = selected ? Math.round(toNumber(selected.duration_days) || 30) : 30;
  const balance = account.balance ?? 0;
  const enoughBalance = balance + 1e-9 >= selectedPrice;

  async function handleBuy() {
    if (!selected) return;
    setBuyError(null);
    setBuying(true);
    try {
      if (!isSupabaseConfigured()) {
        setBuyError(p.purchaseFailed);
        return;
      }
      await purchasePlan(createClient(), selected.id);
      setSelected(null);
      push(p.purchaseSuccess, "success");
      router.push("/tasks");
    } catch (e) {
      const message = String((e as { message?: string } | null)?.message ?? "");
      if (message.includes("insufficient_balance")) {
        setBuyError(p.insufficient);
      } else if (message.includes("plan_not_found") || message.includes("plan_unavailable")) {
        setBuyError(p.unavailable);
      } else {
        setBuyError(p.purchaseFailed);
      }
    } finally {
      setBuying(false);
    }
  }

  const loading = plans === null;

  return (
    <div>
      <PageHeader eyebrow={p.eyebrow} title={p.title} subtitle={p.subtitle} />

      {failed ? <DataError /> : null}

      {/* Hero summary */}
      <div className="relative overflow-hidden rounded-[1.75rem] bg-gradient-to-br from-[#1e3a8a] via-navy to-[#0b1120] shadow-panel px-5 py-6 sm:px-7 sm:py-7 mb-5">
        <div className="absolute inset-0 bg-gradient-to-tr from-primary/30 via-transparent to-secondary/25" />
        <div className="absolute -top-20 -right-20 h-56 w-56 rounded-full bg-gradient-to-bl from-primary/50 to-transparent blur-3xl" />
        <div className="absolute inset-0 dot-grid-light opacity-20 [mask-image:radial-gradient(ellipse_70%_60%_at_50%_20%,black,transparent)]" />
        <div className="absolute inset-x-8 bottom-0 h-px bg-gradient-to-r from-transparent via-secondary/50 to-transparent" />
        <div className="relative">
          <h2 className="text-lg sm:text-2xl font-extrabold text-white tracking-tight">{p.howTitle}</h2>
          <p className="mt-1.5 text-[13px] sm:text-sm text-slate-300/90 max-w-xl leading-relaxed">
            {p.howDesc}
          </p>
          <div className="mt-5 grid grid-cols-3 gap-2 sm:gap-3 max-w-lg">
            {[
              { label: p.statPackages, value: loading ? "—" : String(plans?.length ?? 0) },
              { label: p.statTerm, value: p.days },
              { label: p.statPayout, value: p.dailyPayout },
            ].map((stat) => (
              <div
                key={stat.label}
                className="rounded-2xl border border-white/10 bg-white/[0.06] px-3 py-2.5 backdrop-blur-sm"
              >
                <p className="text-[10px] font-bold uppercase tracking-wider text-slate-300/80">
                  {stat.label}
                </p>
                <p className="mt-0.5 text-sm sm:text-base font-extrabold text-white">{stat.value}</p>
              </div>
            ))}
          </div>
        </div>
      </div>

      {loading ? (
        <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-4" aria-hidden="true">
          {Array.from({ length: 8 }).map((_, i) => (
            <div
              key={i}
              className="h-[320px] rounded-[1.5rem] border border-white bg-white/70 shadow-card animate-pulse-soft"
            />
          ))}
        </div>
      ) : plans && plans.length > 0 ? (
        <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-4">
          {plans.map((plan) => {
            const slug = plan.slug ?? "";
            const tier = TIER_STYLES[slug] ?? FALLBACK_STYLE;
            const price = toNumber(plan.price);
            const daily = toNumber(plan.daily_return);
            const days = Math.round(toNumber(plan.duration_days) || 30);
            const total = daily * days;
            const tagline =
              (p.tierTaglines as Record<string, string>)[slug] ?? plan.description ?? "";

            return (
              <article
                key={plan.id}
                className="group relative flex flex-col overflow-hidden rounded-[1.5rem] border border-white bg-white/90 shadow-card-elevated backdrop-blur-sm transition-all duration-300 hover:-translate-y-1 hover:shadow-panel"
              >
                <div className={`h-1.5 w-full bg-gradient-to-r ${tier.grad}`} />
                <div
                  aria-hidden="true"
                  className={`pointer-events-none absolute -right-10 -top-10 h-32 w-32 rounded-full ${tier.glow} blur-2xl opacity-60 transition-opacity duration-300 group-hover:opacity-90`}
                />

                <div className="relative flex flex-1 flex-col p-5">
                  <div className="mb-4 flex items-start justify-between gap-2">
                    <div className="flex items-center gap-3">
                      <span
                        className={`flex h-11 w-11 items-center justify-center rounded-2xl bg-gradient-to-br ${tier.grad} text-white shadow-md`}
                      >
                        {GemIcon}
                      </span>
                      <div>
                        <h3 className="text-lg font-bold text-navy leading-none">{plan.name}</h3>
                        <p className="mt-1 text-[11px] font-semibold uppercase tracking-wider text-slate">
                          {days} {p.dayUnit}
                        </p>
                      </div>
                    </div>
                    {slug === "gold" ? (
                      <span className={`shrink-0 rounded-full px-2.5 py-1 text-[10px] font-bold ${tier.chip}`}>
                        {p.popular}
                      </span>
                    ) : null}
                  </div>

                  <div className="rounded-2xl bg-pale/70 px-3.5 py-3 mb-3">
                    <p className="text-[10px] font-bold uppercase tracking-wider text-slate mb-0.5">
                      {p.price}
                    </p>
                    <p className="flex items-baseline gap-1.5 text-navy">
                      <span className="text-2xl font-extrabold tracking-tight">
                        {formatAmount(price)}
                      </span>
                      <span className="text-[11px] font-bold text-slate">
                        {plan.currency ?? "USDT"}
                      </span>
                    </p>
                  </div>

                  <div className="grid grid-cols-2 gap-2 mb-3">
                    <div className="rounded-xl border border-line/70 bg-white px-2.5 py-2">
                      <p className="text-[10px] font-semibold text-slate mb-0.5">{p.dailyReturn}</p>
                      <p className="text-sm font-extrabold text-accent">+{formatAmount(daily)}</p>
                    </div>
                    <div className="rounded-xl border border-line/70 bg-white px-2.5 py-2">
                      <p className="text-[10px] font-semibold text-slate mb-0.5">{p.totalReturn}</p>
                      <p className="text-sm font-extrabold text-primary">+{formatAmount(total)}</p>
                    </div>
                  </div>

                  <p className="mb-4 text-[11px] leading-relaxed text-slate">{tagline}</p>

                  <button
                    type="button"
                    onClick={() => {
                      setSelected(plan);
                      setBuyError(null);
                    }}
                    disabled={price <= 0}
                    className="btn-gradient mt-auto w-full disabled:cursor-not-allowed disabled:opacity-60"
                  >
                    {p.buy}
                  </button>
                </div>
              </article>
            );
          })}
        </div>
      ) : (
        <EmptyState
          icon={
            <svg className="h-8 w-8" fill="none" viewBox="0 0 24 24" strokeWidth={1.5} stroke="currentColor">
              <path
                strokeLinecap="round"
                strokeLinejoin="round"
                d="M21 7.5l-9-5.25L3 7.5m18 0l-9 5.25m9-5.25v9l-9 5.25M3 7.5l9 5.25M3 7.5v9l9 5.25m0-9v9"
              />
            </svg>
          }
          title={p.emptyTitle}
          desc={p.emptyDesc}
        />
      )}

      <p className="mt-5 text-center text-xs leading-relaxed text-slate/80 max-w-2xl mx-auto">
        {p.footnote}
      </p>

      {/* Purchase confirmation */}
      {selected ? (
        <div
          className="fixed inset-0 z-[70] flex items-end sm:items-center justify-center bg-navy/45 p-4 backdrop-blur-sm"
          onClick={() => {
            if (!buying) closeDialog();
          }}
        >
          <div
            role="dialog"
            aria-modal="true"
            aria-labelledby="purchase-title"
            onClick={(event) => event.stopPropagation()}
            className="w-full max-w-md overflow-hidden rounded-[1.75rem] border border-white bg-white shadow-panel"
          >
            <div className="relative overflow-hidden bg-gradient-to-br from-[#1e3a8a] via-navy to-[#0b1120] px-5 py-4">
              <div className="absolute -top-16 -right-16 h-40 w-40 rounded-full bg-gradient-to-bl from-primary/50 to-transparent blur-2xl" />
              <div className="relative flex items-center gap-3">
                <span className="flex h-10 w-10 items-center justify-center rounded-xl bg-white/10 text-white">
                  {GemIcon}
                </span>
                <div>
                  <h2 id="purchase-title" className="text-base font-extrabold text-white">
                    {p.confirmTitle}
                  </h2>
                  <p className="text-[11px] text-slate-300">{selected.name}</p>
                </div>
              </div>
            </div>

            <div className="p-5">
              <p className="text-[13px] text-slate leading-relaxed mb-4">{p.confirmDesc}</p>

              <dl className="space-y-2 rounded-2xl bg-pale/70 p-3.5 mb-4">
                {[
                  { label: p.price, value: formatUSDT(selectedPrice) },
                  { label: p.dailyReturn, value: `+${formatUSDT(selectedDaily)}` },
                  { label: p.statTerm, value: `${selectedDays} ${p.dayUnit}` },
                  { label: p.totalReturn, value: `+${formatUSDT(selectedDaily * selectedDays)}` },
                  { label: p.balanceLabel, value: formatUSDT(balance) },
                ].map((row) => (
                  <div key={row.label} className="flex items-center justify-between gap-3">
                    <dt className="text-xs font-semibold text-slate">{row.label}</dt>
                    <dd className="text-sm font-bold text-navy">{row.value}</dd>
                  </div>
                ))}
              </dl>

              {!enoughBalance && !account.loading ? (
                <p className="mb-3 rounded-xl border border-amber-500/30 bg-amber-500/[0.08] px-3.5 py-2.5 text-xs font-medium text-amber-700">
                  {p.insufficient}
                </p>
              ) : null}

              {buyError ? (
                <p
                  role="alert"
                  className="mb-3 rounded-xl border border-red-500/30 bg-red-500/[0.06] px-3.5 py-2.5 text-sm font-medium text-red-600"
                >
                  {buyError}
                </p>
              ) : null}

              <div className="flex gap-2.5">
                <button
                  type="button"
                  onClick={closeDialog}
                  disabled={buying}
                  className="btn-secondary flex-1 disabled:opacity-60"
                >
                  {p.cancel}
                </button>
                <button
                  type="button"
                  onClick={handleBuy}
                  disabled={buying || (!enoughBalance && !account.loading)}
                  className="btn-gradient flex-1 whitespace-nowrap text-sm disabled:cursor-not-allowed disabled:opacity-60"
                >
                  {buying ? p.processing : p.confirmBuy}
                </button>
              </div>
            </div>
          </div>
        </div>
      ) : null}
    </div>
  );
}
