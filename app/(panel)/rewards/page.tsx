"use client";

import { useLanguage } from "@/components/LanguageProvider";
import { PageHeader, ComingSoon, EmptyState } from "@/components/panel/ui";

export default function RewardsPage() {
  const { t } = useLanguage();
  const r = t.panel.rewards;

  return (
    <div>
      <PageHeader eyebrow={r.eyebrow} title={r.title} subtitle={r.subtitle} />

      <div className="relative overflow-hidden rounded-[1.75rem] bg-gradient-to-br from-primary to-primary-dark shadow-panel p-6 sm:p-8 mb-5 text-white">
        <div className="absolute -top-14 -right-14 h-52 w-52 rounded-full bg-white/15 blur-3xl" />
        <div className="absolute -bottom-16 -left-10 h-52 w-52 rounded-full bg-secondary/30 blur-3xl" />
        <div className="relative">
          <div className="flex h-12 w-12 items-center justify-center rounded-2xl bg-white/20 mb-4">
            <svg className="h-6 w-6" fill="none" viewBox="0 0 24 24" strokeWidth={1.5} stroke="currentColor">
              <path strokeLinecap="round" strokeLinejoin="round" d="M21 11.25v8.25a1.5 1.5 0 01-1.5 1.5H4.5a1.5 1.5 0 01-1.5-1.5v-8.25M12 4.875A2.625 2.625 0 109.375 7.5H12m0-2.625V7.5m0-2.625A2.625 2.625 0 1114.625 7.5H12m0 0V21m-8.625-9.75h18c.621 0 1.125-.504 1.125-1.125v-1.5c0-.621-.504-1.125-1.125-1.125h-18c-.621 0-1.125.504-1.125 1.125v1.5c0 .621.504 1.125 1.125 1.125z" />
            </svg>
          </div>
          <h2 className="text-xl font-bold mb-1">{r.dailyTitle}</h2>
          <p className="text-sm text-white/80 leading-relaxed">{r.dailyDesc}</p>
        </div>
      </div>

      <h2 className="text-base font-bold text-navy mb-3">{r.historyTitle}</h2>
      <EmptyState
        icon={
          <svg className="h-8 w-8" fill="none" viewBox="0 0 24 24" strokeWidth={1.5} stroke="currentColor">
            <path strokeLinecap="round" strokeLinejoin="round" d="M12 6v6h4.5m4.5 0a9 9 0 11-18 0 9 9 0 0118 0z" />
          </svg>
        }
        title={r.historyEmpty}
        desc={r.historyEmptyDesc}
      />
      <div className="mt-5">
        <ComingSoon compact />
      </div>
    </div>
  );
}
