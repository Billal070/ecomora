"use client";

import Link from "next/link";
import { useLanguage } from "@/components/LanguageProvider";
import { PageHeader } from "@/components/panel/ui";

export default function WithdrawPage() {
  const { t } = useLanguage();

  return (
    <div>
      <PageHeader
        eyebrow={t.panel.withdraw.eyebrow}
        title={t.panel.withdraw.title}
        subtitle={t.panel.withdraw.subtitle}
      />
      <div className="relative overflow-hidden rounded-[1.75rem] border border-white bg-gradient-to-br from-white via-pale/60 to-[#DBEAFE]/50 shadow-card-elevated text-center px-6 py-14 backdrop-blur-sm">
        <div className="absolute -top-16 left-1/2 -translate-x-1/2 h-48 w-96 rounded-full bg-primary/10 blur-3xl" />
        <div className="relative">
          <div className="mx-auto mb-5 flex h-16 w-16 items-center justify-center rounded-2xl bg-gradient-to-br from-navy to-[#334155] text-white shadow-lg animate-float">
            <svg className="h-8 w-8" fill="none" viewBox="0 0 24 24" strokeWidth={1.5} stroke="currentColor">
              <path strokeLinecap="round" strokeLinejoin="round" d="M2.25 18.75a60.68 60.68 0 0121.75 0M2.25 18.75a60.68 60.68 0 0121.75 0M2.25 18.75V6.375c0-.621.504-1.125 1.125-1.125h19.5c.621 0 1.125.504 1.125 1.125v12.375m-21.75 0a48.774 48.774 0 0110.125-2.25m2.625 2.25a48.774 48.774 0 0010.125-2.25" />
            </svg>
          </div>
          <h2 className="text-xl font-bold text-navy mb-2">{t.panel.comingSoon}</h2>
          <p className="text-slate leading-relaxed max-w-md mx-auto mb-6">{t.panel.comingSoonDesc}</p>
          <Link href="/home" className="btn-secondary">
            {t.panel.backToHome}
          </Link>
        </div>
      </div>
    </div>
  );
}
