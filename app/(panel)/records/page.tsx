"use client";

import { useState } from "react";
import { useLanguage } from "@/components/LanguageProvider";
import { PageHeader, EmptyState } from "@/components/panel/ui";

export default function RecordsPage() {
  const { t } = useLanguage();
  const r = t.panel.records;
  const [filter, setFilter] = useState<"all" | "deposits" | "withdrawals" | "income">("all");

  const filters = [
    { key: "all", label: r.all },
    { key: "deposits", label: r.deposits },
    { key: "withdrawals", label: r.withdrawals },
    { key: "income", label: r.income },
  ] as const;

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

      <EmptyState
        icon={
          <svg className="h-8 w-8" fill="none" viewBox="0 0 24 24" strokeWidth={1.5} stroke="currentColor">
            <path strokeLinecap="round" strokeLinejoin="round" d="M19.5 14.25v-2.625a3.375 3.375 0 00-3.375-3.375h-1.5A1.125 1.125 0 0113.5 7.125v-1.5a3.375 3.375 0 00-3.375-3.375H8.25m0 12.75h7.5m-7.5 3H12M10.5 2.25H5.625c-.621 0-1.125.504-1.125 1.125v17.25c0 .621.504 1.125 1.125 1.125h12.75c.621 0 1.125-.504 1.125-1.125V11.25a9 9 0 00-9-9z" />
          </svg>
        }
        title={r.emptyTitle}
        desc={r.emptyDesc}
      />
    </div>
  );
}
