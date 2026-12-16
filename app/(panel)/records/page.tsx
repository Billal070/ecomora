"use client";

import { useEffect, useState } from "react";
import { useLanguage } from "@/components/LanguageProvider";
import { PageHeader, EmptyState, DataError } from "@/components/panel/ui";
import { createClient, isSupabaseConfigured } from "@/lib/supabase/client";
import {
  fetchSettledLedger,
  formatUSDT,
  toNumber,
  type LedgerEntry,
} from "@/lib/supabase/queries";

type Filter = "all" | "deposits" | "withdrawals" | "purchases" | "income";

const KIND_GROUPS: Record<Filter, string[] | null> = {
  all: null,
  deposits: ["deposit"],
  withdrawals: ["withdrawal"],
  purchases: ["investment"],
  income: ["earning", "commission", "reward"],
};

const kindIcon: Record<string, React.ReactNode> = {
  deposit: (
    <svg className="h-5 w-5" fill="none" viewBox="0 0 24 24" strokeWidth={1.8} stroke="currentColor">
      <path strokeLinecap="round" strokeLinejoin="round" d="M12 4.5v15m0 0l6.75-6.75M12 19.5l-6.75-6.75" />
    </svg>
  ),
  withdrawal: (
    <svg className="h-5 w-5" fill="none" viewBox="0 0 24 24" strokeWidth={1.8} stroke="currentColor">
      <path strokeLinecap="round" strokeLinejoin="round" d="M12 19.5v-15m0 0l6.75 6.75M12 4.5L5.25 11.25" />
    </svg>
  ),
  earning: (
    <svg className="h-5 w-5" fill="none" viewBox="0 0 24 24" strokeWidth={1.8} stroke="currentColor">
      <path strokeLinecap="round" strokeLinejoin="round" d="M2.25 18L9 11.25l4.306 4.307a11.95 11.95 0 015.814-5.519l2.74-1.22m0 0l-5.94-2.28m5.94 2.28l-2.28 5.941" />
    </svg>
  ),
  commission: (
    <svg className="h-5 w-5" fill="none" viewBox="0 0 24 24" strokeWidth={1.8} stroke="currentColor">
      <path strokeLinecap="round" strokeLinejoin="round" d="M15 19.128a9.38 9.38 0 002.625.372 9.337 9.337 0 004.121-.952 4.125 4.125 0 00-7.533-2.493M15 19.128v-.003c0-1.113-.285-2.16-.786-3.07M15 19.128v.106A12.318 12.318 0 018.624 21c-2.331 0-4.512-.645-6.374-1.766l-.001-.109a6.375 6.375 0 0111.964-3.07M12 6.375a3.375 3.375 0 11-6.75 0 3.375 3.375 0 016.75 0zm8.25 2.25a2.625 2.625 0 11-5.25 0 2.625 2.625 0 015.25 0z" />
    </svg>
  ),
  reward: (
    <svg className="h-5 w-5" fill="none" viewBox="0 0 24 24" strokeWidth={1.8} stroke="currentColor">
      <path strokeLinecap="round" strokeLinejoin="round" d="M21 11.25v8.25a1.5 1.5 0 01-1.5 1.5H4.5a1.5 1.5 0 01-1.5-1.5v-8.25M12 4.875A2.625 2.625 0 109.375 7.5H12m0-2.625V7.5m0-2.625A2.625 2.625 0 1114.625 7.5H12m0 0V21m-8.625-9.75h18c.621 0 1.125-.504 1.125-1.125v-1.5c0-.621-.504-1.125-1.125-1.125h-18c-.621 0-1.125.504-1.125 1.125v1.5c0 .621.504 1.125 1.125 1.125z" />
    </svg>
  ),
  adjustment: (
    <svg className="h-5 w-5" fill="none" viewBox="0 0 24 24" strokeWidth={1.8} stroke="currentColor">
      <path strokeLinecap="round" strokeLinejoin="round" d="M10.343 3.94c.09-.542.56-.94 1.11-.94h1.093c.55 0 1.02.398 1.11.94l.149.894c.07.424.384.764.78.93.398.164.855.142 1.205-.108l.737-.527a1.125 1.125 0 011.378.378l.762 1.101a1.125 1.125 0 01-.143 1.41l-.627.565a1.875 1.875 0 00-.344 2.026l.314.71c.2.45-.045.964-.523 1.062l-.884.182c-.48.099-.836.53-.836 1.02v.285c0 .621-.504 1.125-1.125 1.125h-1.093c-.55 0-1.02-.398-1.11-.94l-.149-.894a1.875 1.875 0 00-.78-.93 1.875 1.875 0 00-1.205-.108l-.738.527a1.125 1.125 0 01-1.377-.378l-.762-1.101a1.125 1.125 0 01.143-1.41l.627-.565a1.875 1.875 0 00.344-2.026l-.314-.71c-.2-.45.045-.964.523-1.062l.884-.182c.48-.099.836-.53.836-1.02V5.065c0-.621.504-1.125 1.125-1.125h.001zM12 15a3 3 0 100-6 3 3 0 000 6z" />
    </svg>
  ),
  investment: (
    <svg className="h-5 w-5" fill="none" viewBox="0 0 24 24" strokeWidth={1.8} stroke="currentColor">
      <path strokeLinecap="round" strokeLinejoin="round" d="M6 3.75h12l3 5.25-9 11.25L3 9l3-5.25zM3 9h18M9 3.75L7.5 9l4.5 11.25L16.5 9 15 3.75" />
    </svg>
  ),
};

const kindTint: Record<string, string> = {
  deposit: "from-accent to-accent/70",
  withdrawal: "from-secondary to-primary",
  earning: "from-primary to-primary-dark",
  commission: "from-primary to-primary-dark",
  reward: "from-accent to-accent/70",
  adjustment: "from-navy to-[#334155]",
  investment: "from-primary to-secondary",
};

export default function RecordsPage() {
  const { t } = useLanguage();
  const r = t.panel.records;
  const [filter, setFilter] = useState<Filter>("all");
  const [entries, setEntries] = useState<LedgerEntry[] | null>(null);
  const [failed, setFailed] = useState(false);

  useEffect(() => {
    let cancelled = false;
    (async () => {
      try {
        if (!isSupabaseConfigured()) {
          if (!cancelled) setEntries([]);
          return;
        }
        const rows = await fetchSettledLedger(createClient());
        if (!cancelled) setEntries(rows);
      } catch {
        if (!cancelled) {
          setEntries([]);
          setFailed(true);
        }
      }
    })();
    return () => {
      cancelled = true;
    };
  }, []);

  const filters = [
    { key: "all", label: r.all },
    { key: "deposits", label: r.deposits },
    { key: "withdrawals", label: r.withdrawals },
    { key: "purchases", label: r.purchases },
    { key: "income", label: r.income },
  ] as const;

  const kinds = KIND_GROUPS[filter];
  const visible = (entries ?? []).filter((e) => !kinds || kinds.includes(e.kind));

  const kindLabel = (kind: string): string => {
    const map = r.kinds as Record<string, string>;
    return map[kind] ?? kind;
  };

  const statusLabel = (status: string): string => {
    const map = r.status as Record<string, string>;
    return map[status] ?? status;
  };

  return (
    <div>
      <PageHeader eyebrow={r.eyebrow} title={r.title} subtitle={r.subtitle} />

      <div className="flex gap-2 overflow-x-auto rounded-2xl border border-line/70 bg-white/70 p-1.5 mb-6 w-fit max-w-full" role="tablist" aria-label={r.title}>
        {filters.map((item) => (
          <button
            key={item.key}
            role="tab"
            aria-selected={filter === item.key}
            onClick={() => setFilter(item.key)}
            className={`rounded-xl px-5 py-2.5 text-sm font-bold whitespace-nowrap transition-all ${
              filter === item.key
                ? "bg-primary text-white shadow-md shadow-primary/25"
                : "text-slate hover:text-navy"
            }`}
          >
            {item.label}
          </button>
        ))}
      </div>

      {failed ? <DataError /> : null}

      {entries === null ? (
        <div className="space-y-3" aria-hidden="true">
          {[0, 1, 2].map((i) => (
            <div key={i} className="h-20 rounded-2xl bg-white/70 border border-white animate-pulse-soft" />
          ))}
        </div>
      ) : visible.length === 0 ? (
        <EmptyState
          icon={
            <svg className="h-8 w-8" fill="none" viewBox="0 0 24 24" strokeWidth={1.5} stroke="currentColor">
              <path strokeLinecap="round" strokeLinejoin="round" d="M19.5 14.25v-2.625a3.375 3.375 0 00-3.375-3.375h-1.5A1.125 1.125 0 0113.5 7.125v-1.5a3.375 3.375 0 00-3.375-3.375H8.25m0 12.75h7.5m-7.5 3H12M10.5 2.25H5.625c-.621 0-1.125.504-1.125 1.125v17.25c0 .621.504 1.125 1.125 1.125h12.75c.621 0 1.125-.504 1.125-1.125V11.25a9 9 0 00-9-9z" />
            </svg>
          }
          title={r.emptyTitle}
          desc={r.emptyDesc}
        />
      ) : (
        <ul className="space-y-3">
          {visible.map((entry) => {
            const amount = toNumber(entry.amount);
            return (
              <li
                key={entry.id}
                className="flex items-center gap-3.5 rounded-2xl border border-white bg-white/90 shadow-card px-4 py-3.5 backdrop-blur-sm"
              >
                <span
                  className={`flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-gradient-to-br ${kindTint[entry.kind] ?? "from-navy to-[#334155]"} text-white shadow-md`}
                >
                  {kindIcon[entry.kind] ?? kindIcon.adjustment}
                </span>
                <span className="flex-1 min-w-0">
                  <span className="block text-sm font-bold text-navy">{kindLabel(entry.kind)}</span>
                  <span className="block text-xs text-slate">
                    {new Date(entry.created_at).toLocaleDateString()} · {statusLabel(entry.status)}
                  </span>
                </span>
                <span className={`text-sm font-bold shrink-0 ${amount < 0 ? "text-navy" : "text-accent"}`}>
                  {amount < 0 ? "−" : "+"}
                  {formatUSDT(Math.abs(amount))}
                </span>
              </li>
            );
          })}
        </ul>
      )}
    </div>
  );
}
