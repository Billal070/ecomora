"use client";

import { useLanguage } from "../LanguageProvider";

// DEMO-AUTH: temporary demo indicator. Delete with the demo-auth cleanup.
export default function DemoBanner({ email }: { email: string }) {
  const { t } = useLanguage();

  return (
    <div
      role="status"
      className="mb-5 flex items-start gap-3 rounded-2xl border border-yellow-500/40 bg-yellow-500/[0.08] px-4 py-3"
    >
      <span className="mt-1.5 h-2 w-2 shrink-0 rounded-full bg-yellow-500 animate-pulse-soft" />
      <p className="text-sm leading-relaxed text-navy">
        <strong>{t.panel.demoBanner.title}</strong>
        <span className="text-slate"> ({email})</span> — {t.panel.demoBanner.desc}
      </p>
    </div>
  );
}
