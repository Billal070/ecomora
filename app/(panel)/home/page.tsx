"use client";

import Link from "next/link";
import { useLanguage } from "@/components/LanguageProvider";
import { useAccountSummary } from "@/components/panel/use-account";
import { AmountSkeleton } from "@/components/panel/ui";
import { formatUSDT } from "@/lib/supabase/queries";

const quickIcons = {
  recharge: (
    <svg className="h-5 w-5" fill="none" viewBox="0 0 24 24" strokeWidth={1.8} stroke="currentColor">
      <path strokeLinecap="round" strokeLinejoin="round" d="M3.75 13.5l10.5-11.25L12 10.5h8.25L9.75 21.75 12 13.5H3.75z" />
    </svg>
  ),
  withdraw: (
    <svg className="h-5 w-5" fill="none" viewBox="0 0 24 24" strokeWidth={1.8} stroke="currentColor">
      <path strokeLinecap="round" strokeLinejoin="round" d="M12 6v12m-3-2.818l.879.659c1.171.879 3.07.879 4.242 0 1.172-.879 1.172-2.303 0-3.182C13.536 12.219 12.768 12 12 12c-.725 0-1.45-.22-2.003-.659-1.106-.879-1.106-2.303 0-3.182s2.9-.879 4.006 0l.415.33M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
    </svg>
  ),
  rewards: (
    <svg className="h-5 w-5" fill="none" viewBox="0 0 24 24" strokeWidth={1.8} stroke="currentColor">
      <path strokeLinecap="round" strokeLinejoin="round" d="M21 11.25v8.25a1.5 1.5 0 01-1.5 1.5H4.5a1.5 1.5 0 01-1.5-1.5v-8.25M12 4.875A2.625 2.625 0 109.375 7.5H12m0-2.625V7.5m0-2.625A2.625 2.625 0 1114.625 7.5H12m0 0V21m-8.625-9.75h18c.621 0 1.125-.504 1.125-1.125v-1.5c0-.621-.504-1.125-1.125-1.125h-18c-.621 0-1.125.504-1.125 1.125v1.5c0 .621.504 1.125 1.125 1.125z" />
    </svg>
  ),
  support: (
    <svg className="h-5 w-5" fill="none" viewBox="0 0 24 24" strokeWidth={1.8} stroke="currentColor">
      <path strokeLinecap="round" strokeLinejoin="round" d="M8.625 12a.375.375 0 11-.75 0 .375.375 0 01.75 0zm0 0H8.25m4.125 0a.375.375 0 11-.75 0 .375.375 0 01.75 0zm0 0H12m4.125 0a.375.375 0 11-.75 0 .375.375 0 01.75 0zm0 0h-.375M21 12c0 4.556-4.03 8.25-9 8.25a9.764 9.764 0 01-2.555-.337A5.972 5.972 0 015.41 20.97a5.969 5.969 0 01-.474-.065 4.48 4.48 0 00.978-2.025c.09-.457-.133-.901-.467-1.226C3.93 16.178 3 14.189 3 12c0-4.556 4.03-8.25 9-8.25s9 3.694 9 8.25z" />
    </svg>
  ),
  chevron: (
    <svg className="h-4 w-4 shrink-0" fill="none" viewBox="0 0 24 24" strokeWidth={2} stroke="currentColor">
      <path strokeLinecap="round" strokeLinejoin="round" d="M8.25 4.5l7.5 7.5-7.5 7.5" />
    </svg>
  ),
};

export default function PanelHomePage() {
  const { t } = useLanguage();
  const h = t.panel.home;
  const account = useAccountSummary();

  const quickActions = [
    { href: "/recharge", label: h.recharge, icon: quickIcons.recharge, tint: "from-primary to-primary-dark shadow-primary/30" },
    { href: "/withdraw", label: h.withdraw, icon: quickIcons.withdraw, tint: "from-secondary to-primary shadow-secondary/30" },
    { href: "/rewards", label: h.rewards, icon: quickIcons.rewards, tint: "from-accent to-accent/70 shadow-accent/30" },
    { href: "/support", label: h.support, icon: quickIcons.support, tint: "from-navy to-[#334155] shadow-navy/30" },
  ];

  const shortcuts = [
    {
      href: "/team",
      title: h.inviteTitle,
      action: h.inviteButton,
      icon: (
        <svg className="h-5 w-5" fill="none" viewBox="0 0 24 24" strokeWidth={1.8} stroke="currentColor">
          <path strokeLinecap="round" strokeLinejoin="round" d="M15 19.128a9.38 9.38 0 002.625.372 9.337 9.337 0 004.121-.952 4.125 4.125 0 00-7.533-2.493M15 19.128v-.003c0-1.113-.285-2.16-.786-3.07M15 19.128v.106A12.318 12.318 0 018.624 21c-2.331 0-4.512-.645-6.374-1.766l-.001-.109a6.375 6.375 0 0111.964-3.07M12 6.375a3.375 3.375 0 11-6.75 0 3.375 3.375 0 016.75 0zm8.25 2.25a2.625 2.625 0 11-5.25 0 2.625 2.625 0 015.25 0z" />
        </svg>
      ),
      tint: "from-primary to-primary-dark shadow-primary/30",
    },
    {
      href: "/rewards",
      title: h.rewardsTitle,
      action: h.rewardsButton,
      icon: quickIcons.rewards,
      tint: "from-accent to-accent/70 shadow-accent/30",
    },
  ];

  return (
    <div>
      <p className="inline-flex items-center rounded-full bg-primary/10 border border-primary/10 px-3.5 py-1 text-xs font-bold uppercase tracking-wider text-primary mb-3">
        <span className="mr-2 h-1.5 w-1.5 rounded-full bg-primary animate-pulse-soft" />
        {h.eyebrow}
      </p>

      <div className="relative overflow-hidden rounded-[1.75rem] bg-gradient-to-br from-[#1e3a8a] via-navy to-[#0b1120] shadow-panel animate-float-slow mb-4">
        <div className="absolute inset-0 bg-gradient-to-tr from-primary/30 via-transparent to-secondary/25" />
        <div className="absolute -top-20 -right-20 h-56 w-56 rounded-full bg-gradient-to-bl from-primary/50 to-transparent blur-3xl" />
        <div className="absolute inset-0 dot-grid-light opacity-20 [mask-image:radial-gradient(ellipse_70%_70%_at_50%_30%,black,transparent)]" />
        <div className="relative px-5 py-6 sm:px-7 sm:py-7">
          <p className="text-xs font-semibold uppercase tracking-wider text-slate-300 mb-1.5">
            {h.balanceLabel}
          </p>
          <p className="text-3xl sm:text-4xl font-extrabold text-white tracking-tight">
            {account.loading && !account.error ? (
              <AmountSkeleton dark />
            ) : account.error || !account.loaded ? (
              <>— <span className="text-lg sm:text-xl font-bold text-secondary">USDT</span></>
            ) : (
              <>{formatUSDT(account.balance ?? 0)}</>
            )}
          </p>
          <p className="mt-3 text-[13px] text-slate-300/90 max-w-md leading-relaxed">{h.balanceHint}</p>
        </div>
        <div className="absolute inset-x-8 bottom-0 h-px bg-gradient-to-r from-transparent via-secondary/50 to-transparent" />
      </div>

      <h2 className="text-sm font-bold uppercase tracking-wider text-slate mb-2">{h.quickTitle}</h2>
      <div className="grid grid-cols-4 gap-2 sm:gap-3 mb-4">
        {quickActions.map((action) => (
          <Link
            key={action.href}
            href={action.href}
            className="group flex flex-col items-center gap-2 rounded-2xl border border-white bg-white/90 shadow-card px-1 py-3.5 backdrop-blur-sm transition-all duration-300 hover:shadow-card-hover hover:-translate-y-0.5"
          >
            <span className={`flex h-10 w-10 items-center justify-center rounded-xl bg-gradient-to-br ${action.tint} text-white shadow-md`}>
              {action.icon}
            </span>
            <span className="text-[11px] sm:text-xs font-bold text-navy text-center leading-tight group-hover:text-primary transition-colors">
              {action.label}
            </span>
          </Link>
        ))}
      </div>

      <div className="grid grid-cols-2 gap-2.5 sm:gap-3 mb-4">
        {shortcuts.map((card) => (
          <Link
            key={card.href}
            href={card.href}
            className="group relative rounded-2xl border border-white bg-white/90 shadow-card p-3.5 backdrop-blur-sm transition-all duration-300 hover:shadow-card-hover hover:-translate-y-0.5"
          >
            <span className="absolute top-3 right-3 text-slate/40 group-hover:text-primary group-hover:translate-x-0.5 transition-all">
              {quickIcons.chevron}
            </span>
            <span className={`flex h-9 w-9 items-center justify-center rounded-xl bg-gradient-to-br ${card.tint} text-white shadow-md mb-2.5`}>
              {card.icon}
            </span>
            <span className="block text-[13px] sm:text-sm font-bold text-navy leading-tight pr-4">{card.title}</span>
            <span className="block text-[11px] sm:text-xs font-semibold text-primary mt-0.5">{card.action}</span>
          </Link>
        ))}
      </div>

      <Link
        href="/plans"
        className="group flex items-center gap-3 rounded-2xl border border-white bg-gradient-to-r from-white via-pale/50 to-[#DBEAFE]/40 shadow-card p-4 backdrop-blur-sm transition-all duration-300 hover:shadow-card-hover"
      >
        <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-gradient-to-br from-secondary to-primary text-white shadow-md shadow-secondary/25">
          <svg className="h-5 w-5" fill="none" viewBox="0 0 24 24" strokeWidth={1.8} stroke="currentColor">
            <path strokeLinecap="round" strokeLinejoin="round" d="M12 6v6h4.5m4.5 0a9 9 0 11-18 0 9 9 0 0118 0z" />
          </svg>
        </span>
        <span className="flex-1 min-w-0">
          <span className="block text-sm font-bold text-navy">{h.plansTitle}</span>
          <span className="block text-xs text-slate truncate">{h.plansDesc}</span>
        </span>
        <span className="rounded-full bg-primary/10 px-3 py-1 text-[11px] font-bold text-primary shrink-0">
          {t.panel.comingSoon}
        </span>
        <span className="text-slate/50 group-hover:text-primary group-hover:translate-x-0.5 transition-all">
          {quickIcons.chevron}
        </span>
      </Link>
    </div>
  );
}
