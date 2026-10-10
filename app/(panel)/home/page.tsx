"use client";

import Link from "next/link";
import { useLanguage } from "@/components/LanguageProvider";

const quickIcons = {
  recharge: (
    <svg className="h-6 w-6" fill="none" viewBox="0 0 24 24" strokeWidth={1.5} stroke="currentColor">
      <path strokeLinecap="round" strokeLinejoin="round" d="M3.75 13.5l10.5-11.25L12 10.5h8.25L9.75 21.75 12 13.5H3.75z" />
    </svg>
  ),
  withdraw: (
    <svg className="h-6 w-6" fill="none" viewBox="0 0 24 24" strokeWidth={1.5} stroke="currentColor">
      <path strokeLinecap="round" strokeLinejoin="round" d="M2.25 18.75a60.68 60.68 0 0121.75 0M2.25 18.75a60.68 60.68 0 0121.75 0M2.25 18.75V6.375c0-.621.504-1.125 1.125-1.125h19.5c.621 0 1.125.504 1.125 1.125v12.375m-21.75 0a48.774 48.774 0 0110.125-2.25m2.625 2.25a48.774 48.774 0 0010.125-2.25M12 15.75h.007v.008H12v-.008z" />
    </svg>
  ),
  rewards: (
    <svg className="h-6 w-6" fill="none" viewBox="0 0 24 24" strokeWidth={1.5} stroke="currentColor">
      <path strokeLinecap="round" strokeLinejoin="round" d="M21 11.25v8.25a1.5 1.5 0 01-1.5 1.5H4.5a1.5 1.5 0 01-1.5-1.5v-8.25M12 4.875A2.625 2.625 0 109.375 7.5H12m0-2.625V7.5m0-2.625A2.625 2.625 0 1114.625 7.5H12m0 0V21m-8.625-9.75h18c.621 0 1.125-.504 1.125-1.125v-1.5c0-.621-.504-1.125-1.125-1.125h-18c-.621 0-1.125.504-1.125 1.125v1.5c0 .621.504 1.125 1.125 1.125z" />
    </svg>
  ),
  support: (
    <svg className="h-6 w-6" fill="none" viewBox="0 0 24 24" strokeWidth={1.5} stroke="currentColor">
      <path strokeLinecap="round" strokeLinejoin="round" d="M8.625 12a.375.375 0 11-.75 0 .375.375 0 01.75 0zm0 0H8.25m4.125 0a.375.375 0 11-.75 0 .375.375 0 01.75 0zm0 0H12m4.125 0a.375.375 0 11-.75 0 .375.375 0 01.75 0zm0 0h-.375M21 12c0 4.556-4.03 8.25-9 8.25a9.764 9.764 0 01-2.555-.337A5.972 5.972 0 015.41 20.97a5.969 5.969 0 01-.474-.065 4.48 4.48 0 00.978-2.025c.09-.457-.133-.901-.467-1.226C3.93 16.178 3 14.189 3 12c0-4.556 4.03-8.25 9-8.25s9 3.694 9 8.25z" />
    </svg>
  ),
};

export default function PanelHomePage() {
  const { t } = useLanguage();
  const h = t.panel.home;

  const quickActions = [
    { href: "/recharge", label: h.recharge, icon: quickIcons.recharge, tint: "from-primary to-primary-dark shadow-primary/30" },
    { href: "/withdraw", label: h.withdraw, icon: quickIcons.withdraw, tint: "from-secondary to-primary shadow-secondary/30" },
    { href: "/rewards", label: h.rewards, icon: quickIcons.rewards, tint: "from-accent to-accent/70 shadow-accent/30" },
    { href: "/support", label: h.support, icon: quickIcons.support, tint: "from-navy to-[#334155] shadow-navy/30" },
  ];

  return (
    <div>
      <p className="inline-flex items-center rounded-full bg-primary/10 border border-primary/10 px-3.5 py-1 text-xs font-bold uppercase tracking-wider text-primary mb-4">
        <span className="mr-2 h-1.5 w-1.5 rounded-full bg-primary animate-pulse-soft" />
        {h.eyebrow}
      </p>

      <div className="relative overflow-hidden rounded-[2rem] bg-gradient-to-br from-[#1e3a8a] via-navy to-[#0b1120] shadow-panel animate-float-slow mb-6">
        <div className="absolute inset-0 bg-gradient-to-tr from-primary/30 via-transparent to-secondary/25" />
        <div className="absolute -top-20 -right-20 h-64 w-64 rounded-full bg-gradient-to-bl from-primary/50 to-transparent blur-3xl" />
        <div className="absolute -bottom-24 -left-16 h-64 w-64 rounded-full bg-gradient-to-tr from-secondary/30 to-transparent blur-3xl" />
        <div className="absolute inset-0 dot-grid-light opacity-20 [mask-image:radial-gradient(ellipse_70%_70%_at_50%_30%,black,transparent)]" />
        <div className="relative px-6 py-8 sm:px-10 sm:py-10">
          <p className="text-sm font-semibold uppercase tracking-wider text-slate-300 mb-2">
            {h.balanceLabel}
          </p>
          <p className="text-4xl sm:text-5xl font-extrabold text-white tracking-tight">
            — <span className="text-xl sm:text-2xl font-bold text-secondary">USDT</span>
          </p>
          <p className="mt-4 text-sm text-slate-300/90 max-w-md">{h.balanceHint}</p>
        </div>
        <div className="absolute inset-x-8 bottom-0 h-px bg-gradient-to-r from-transparent via-secondary/50 to-transparent" />
      </div>

      <h2 className="text-base font-bold text-navy mb-3">{h.quickTitle}</h2>
      <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 sm:gap-4 mb-6">
        {quickActions.map((action) => (
          <Link
            key={action.href}
            href={action.href}
            className="group rounded-[1.5rem] border border-white bg-white/90 shadow-card-elevated p-4 sm:p-5 backdrop-blur-sm transition-all duration-300 hover:shadow-panel hover:-translate-y-1"
          >
            <div className={`flex h-12 w-12 items-center justify-center rounded-2xl bg-gradient-to-br ${action.tint} text-white shadow-md mb-3`}>
              {action.icon}
            </div>
            <p className="text-sm font-bold text-navy group-hover:text-primary transition-colors">
              {action.label}
            </p>
          </Link>
        ))}
      </div>

      <div className="grid sm:grid-cols-2 gap-4 mb-8">
        <div className="relative overflow-hidden rounded-[1.75rem] bg-gradient-to-br from-primary to-primary-dark shadow-card-elevated p-6 text-white">
          <div className="absolute -top-12 -right-12 h-40 w-40 rounded-full bg-white/15 blur-2xl" />
          <div className="relative">
            <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-white/20 mb-4">
              <svg className="h-6 w-6" fill="none" viewBox="0 0 24 24" strokeWidth={1.5} stroke="currentColor">
                <path strokeLinecap="round" strokeLinejoin="round" d="M15 19.128a9.38 9.38 0 002.625.372 9.337 9.337 0 004.121-.952 4.125 4.125 0 00-7.533-2.493M15 19.128v-.003c0-1.113-.285-2.16-.786-3.07M15 19.128v.106A12.318 12.318 0 018.624 21c-2.331 0-4.512-.645-6.374-1.766l-.001-.109a6.375 6.375 0 0111.964-3.07M12 6.375a3.375 3.375 0 11-6.75 0 3.375 3.375 0 016.75 0zm8.25 2.25a2.625 2.625 0 11-5.25 0 2.625 2.625 0 015.25 0z" />
              </svg>
            </div>
            <h3 className="text-lg font-bold mb-1">{h.inviteTitle}</h3>
            <p className="text-sm text-white/80 leading-relaxed mb-4">{h.inviteDesc}</p>
            <Link
              href="/team"
              className="inline-flex items-center justify-center rounded-full bg-white px-5 py-2.5 text-sm font-bold text-navy shadow-md hover:bg-pale transition-colors"
            >
              {h.inviteButton}
            </Link>
          </div>
        </div>

        <div className="relative overflow-hidden rounded-[1.75rem] border border-white bg-gradient-to-br from-white via-pale/60 to-[#DBEAFE]/50 shadow-card-elevated p-6">
          <div className="absolute -top-12 -right-12 h-40 w-40 rounded-full bg-secondary/15 blur-2xl" />
          <div className="relative">
            <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-gradient-to-br from-accent to-accent/70 text-white shadow-md shadow-accent/30 mb-4">
              {quickIcons.rewards}
            </div>
            <h3 className="text-lg font-bold text-navy mb-1">{h.rewardsTitle}</h3>
            <p className="text-sm text-slate leading-relaxed mb-4">{h.rewardsDesc}</p>
            <Link href="/rewards" className="btn-primary !py-2.5">
              {h.rewardsButton}
            </Link>
          </div>
        </div>
      </div>

      <div className="rounded-[1.75rem] border border-white bg-white/90 shadow-card-elevated p-6 sm:p-8 backdrop-blur-sm relative overflow-hidden">
        <div className="absolute inset-x-10 top-0 h-px bg-gradient-to-r from-transparent via-primary/40 to-transparent" />
        <div className="flex flex-col sm:flex-row sm:items-center gap-4 justify-between">
          <div>
            <h2 className="text-xl font-bold text-navy mb-1">{h.plansTitle}</h2>
            <p className="text-slate">{h.plansDesc}</p>
          </div>
          <Link href="/plans" className="btn-secondary shrink-0">
            {h.viewPlans}
          </Link>
        </div>
      </div>
    </div>
  );
}
