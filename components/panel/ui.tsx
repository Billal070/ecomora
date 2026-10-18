"use client";

import Link from "next/link";
import type { ReactNode } from "react";
import { useLanguage } from "../LanguageProvider";

export function PageHeader({
  eyebrow,
  title,
  subtitle,
}: {
  eyebrow: string;
  title: string;
  subtitle?: string;
}) {
  return (
    <div className="mb-5 sm:mb-6">
      <p className="inline-flex items-center rounded-full bg-primary/10 border border-primary/10 px-3.5 py-1 text-xs font-bold uppercase tracking-wider text-primary mb-2.5">
        {eyebrow}
      </p>
      <h1 className="text-[22px] sm:text-3xl font-bold text-navy tracking-tight">{title}</h1>
      {subtitle ? <p className="mt-2 text-slate leading-relaxed">{subtitle}</p> : null}
    </div>
  );
}

export function EmptyState({
  icon,
  title,
  desc,
  actionLabel,
  actionHref,
}: {
  icon: ReactNode;
  title: string;
  desc: string;
  actionLabel?: string;
  actionHref?: string;
}) {
  return (
    <div className="rounded-[1.75rem] border border-white bg-white/90 shadow-card-elevated px-6 py-10 text-center backdrop-blur-sm relative overflow-hidden">
      <div className="absolute inset-x-10 top-0 h-px bg-gradient-to-r from-transparent via-primary/40 to-transparent" />
      <div className="mx-auto mb-5 flex h-16 w-16 items-center justify-center rounded-2xl bg-gradient-to-br from-primary/15 to-secondary/10 text-primary">
        {icon}
      </div>
      <h2 className="text-lg font-bold text-navy mb-2">{title}</h2>
      <p className="text-slate leading-relaxed max-w-sm mx-auto mb-6">{desc}</p>
      {actionLabel && actionHref ? (
        <Link href={actionHref} className="btn-gradient">
          {actionLabel}
        </Link>
      ) : null}
    </div>
  );
}

export function ComingSoon({ compact = false }: { compact?: boolean }) {
  const { t } = useLanguage();
  return (
    <div
      className={`relative overflow-hidden rounded-[1.75rem] border border-white bg-gradient-to-br from-white via-pale/60 to-[#DBEAFE]/50 shadow-card-elevated text-center backdrop-blur-sm ${
        compact ? "px-6 py-10" : "px-6 py-12"
      }`}
    >
      <div className="absolute -top-16 left-1/2 -translate-x-1/2 h-48 w-96 rounded-full bg-primary/10 blur-3xl" />
      <div className="relative">
        <div className="mx-auto mb-5 flex h-16 w-16 items-center justify-center rounded-2xl bg-gradient-to-br from-primary to-primary-dark text-white shadow-lg shadow-primary/30 animate-float">
          <svg className="h-8 w-8" fill="none" viewBox="0 0 24 24" strokeWidth={1.5} stroke="currentColor">
            <path strokeLinecap="round" strokeLinejoin="round" d="M12 6v6h4.5m4.5 0a9 9 0 11-18 0 9 9 0 0118 0z" />
          </svg>
        </div>
        <h2 className="text-xl font-bold text-navy mb-2">{t.panel.comingSoon}</h2>
        <p className="text-slate leading-relaxed max-w-md mx-auto">{t.panel.comingSoonDesc}</p>
      </div>
    </div>
  );
}

export function DataError() {
  const { t } = useLanguage();
  return (
    <p
      role="alert"
      className="rounded-2xl border border-red-500/30 bg-red-500/[0.06] px-4 py-3 text-sm font-medium text-red-600 mb-4"
    >
      {t.panel.common.loadError}
    </p>
  );
}

export function AmountSkeleton({ dark = false }: { dark?: boolean }) {
  const { t } = useLanguage();
  return (
    <span role="status" aria-label={t.panel.common.loading}>
      <span
        aria-hidden="true"
        className={`inline-block h-7 w-28 rounded-lg animate-pulse ${
          dark ? "bg-white/15" : "bg-line/60"
        }`}
      />
    </span>
  );
}

export function SummaryCard({
  icon,
  label,
  value,
  sub,
  tint,
  loading = false,
  compact = false,
}: {
  icon: ReactNode;
  label: string;
  value: string;
  sub?: string;
  tint: string;
  loading?: boolean;
  compact?: boolean;
}) {
  return (
    <div
      className={`relative overflow-hidden rounded-[1.5rem] border border-white bg-white/90 shadow-card-elevated backdrop-blur-sm ${
        compact ? "p-3.5 sm:p-4" : "p-4 sm:p-5"
      }`}
    >
      <div className="absolute inset-x-6 top-0 h-px bg-gradient-to-r from-transparent via-primary/40 to-transparent" />
      <div
        className={`flex items-center justify-center rounded-xl bg-gradient-to-br ${tint} text-white shadow-md ${
          compact ? "h-9 w-9 mb-2" : "h-10 w-10 mb-3"
        }`}
      >
        {icon}
      </div>
      <p className="text-[11px] font-bold uppercase tracking-wider text-slate mb-1">{label}</p>
      {loading ? (
        <AmountSkeleton />
      ) : (
        <p className={`font-bold text-navy ${compact ? "text-base sm:text-lg" : "text-lg sm:text-xl"}`}>
          {value}
        </p>
      )}
      {sub ? <p className="mt-1 text-xs text-slate">{sub}</p> : null}
    </div>
  );
}
