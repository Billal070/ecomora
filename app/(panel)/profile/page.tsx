"use client";

import { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useLanguage } from "@/components/LanguageProvider";
import { PageHeader, DataError, AmountSkeleton } from "@/components/panel/ui";
import { useToast } from "@/components/panel/Toast";
import { copyText } from "@/components/panel/copy";
import { useAccountSummary } from "@/components/panel/use-account";
import { formatUSDT } from "@/lib/supabase/queries";

const menuIcons = {
  recharge: (
    <svg className="h-5 w-5" fill="none" viewBox="0 0 24 24" strokeWidth={1.5} stroke="currentColor">
      <path strokeLinecap="round" strokeLinejoin="round" d="M3.75 13.5l10.5-11.25L12 10.5h8.25L9.75 21.75 12 13.5H3.75z" />
    </svg>
  ),
  withdraw: (
    <svg className="h-5 w-5" fill="none" viewBox="0 0 24 24" strokeWidth={1.5} stroke="currentColor">
      <path strokeLinecap="round" strokeLinejoin="round" d="M12 6v12m-3-2.818l.879.659c1.171.879 3.07.879 4.242 0 1.172-.879 1.172-2.303 0-3.182C13.536 12.219 12.768 12 12 12c-.725 0-1.45-.22-2.003-.659-1.106-.879-1.106-2.303 0-3.182s2.9-.879 4.006 0l.415.33M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
    </svg>
  ),
  records: (
    <svg className="h-5 w-5" fill="none" viewBox="0 0 24 24" strokeWidth={1.5} stroke="currentColor">
      <path strokeLinecap="round" strokeLinejoin="round" d="M19.5 14.25v-2.625a3.375 3.375 0 00-3.375-3.375h-1.5A1.125 1.125 0 0113.5 7.125v-1.5a3.375 3.375 0 00-3.375-3.375H8.25m0 12.75h7.5m-7.5 3H12M10.5 2.25H5.625c-.621 0-1.125.504-1.125 1.125v17.25c0 .621.504 1.125 1.125 1.125h12.75c.621 0 1.125-.504 1.125-1.125V11.25a9 9 0 00-9-9z" />
    </svg>
  ),
  bank: (
    <svg className="h-5 w-5" fill="none" viewBox="0 0 24 24" strokeWidth={1.5} stroke="currentColor">
      <path strokeLinecap="round" strokeLinejoin="round" d="M2.25 8.25h19.5M2.25 9h19.5m-16.5 5.25h6m-6 2.25h3m-3.75 3h15a2.25 2.25 0 002.25-2.25V6.75A2.25 2.25 0 0019.5 4.5h-15a2.25 2.25 0 00-2.25 2.25v10.5A2.25 2.25 0 004.5 19.5z" />
    </svg>
  ),
  password: (
    <svg className="h-5 w-5" fill="none" viewBox="0 0 24 24" strokeWidth={1.5} stroke="currentColor">
      <path strokeLinecap="round" strokeLinejoin="round" d="M16.5 10.5V6.75a4.5 4.5 0 10-9 0v3.75m-.75 11.25h10.5a2.25 2.25 0 002.25-2.25v-6.75a2.25 2.25 0 00-2.25-2.25H6.75a2.25 2.25 0 00-2.25 2.25v6.75a2.25 2.25 0 002.25 2.25z" />
    </svg>
  ),
  logout: (
    <svg className="h-5 w-5" fill="none" viewBox="0 0 24 24" strokeWidth={1.5} stroke="currentColor">
      <path strokeLinecap="round" strokeLinejoin="round" d="M15.75 9V5.25A2.25 2.25 0 0013.5 3h-6a2.25 2.25 0 00-2.25 2.25v13.5A2.25 2.25 0 007.5 21h6a2.25 2.25 0 002.25-2.25V15m3 0l3-3m0 0l-3-3m3 3H9" />
    </svg>
  ),
  chevron: (
    <svg className="h-5 w-5" fill="none" viewBox="0 0 24 24" strokeWidth={1.5} stroke="currentColor">
      <path strokeLinecap="round" strokeLinejoin="round" d="M8.25 4.5l7.5 7.5-7.5 7.5" />
    </svg>
  ),
};

export default function ProfilePage() {
  const { t } = useLanguage();
  const router = useRouter();
  const { push } = useToast();
  const p = t.panel.profile;
  const [confirming, setConfirming] = useState(false);
  const account = useAccountSummary();
  const inviteCode = account.code;

  const menu = [
    { href: "/recharge", label: p.menuRecharge, icon: menuIcons.recharge },
    { href: "/withdraw", label: p.menuWithdraw, icon: menuIcons.withdraw },
    { href: "/records", label: p.menuRecords, icon: menuIcons.records },
    { href: "/bank-account", label: p.menuBank, icon: menuIcons.bank },
    { href: "/password", label: p.menuPassword, icon: menuIcons.password },
  ];

  const contactRows = [
    {
      label: p.email,
      value: account.email,
      icon: (
        <svg className="h-4 w-4" fill="none" viewBox="0 0 24 24" strokeWidth={1.8} stroke="currentColor">
          <path strokeLinecap="round" strokeLinejoin="round" d="M21.75 6.75v10.5a2.25 2.25 0 01-2.25 2.25h-15a2.25 2.25 0 01-2.25-2.25V6.75m19.5 0A2.25 2.25 0 0019.5 4.5h-15a2.25 2.25 0 00-2.25 2.25m19.5 0v.243a2.25 2.25 0 01-1.07 1.916l-7.5 4.615a2.25 2.25 0 01-2.36 0L3.32 8.91a2.25 2.25 0 01-1.07-1.916V6.75" />
        </svg>
      ),
    },
    {
      label: p.mobile,
      value: account.mobile,
      icon: (
        <svg className="h-4 w-4" fill="none" viewBox="0 0 24 24" strokeWidth={1.8} stroke="currentColor">
          <path strokeLinecap="round" strokeLinejoin="round" d="M10.5 1.5H8.25A2.25 2.25 0 006 3.75v16.5a2.25 2.25 0 002.25 2.25h7.5A2.25 2.25 0 0018 20.25V3.75a2.25 2.25 0 00-2.25-2.25H13.5m-3 0V3h3V1.5m-3 0h3m-3 18.75h3" />
        </svg>
      ),
    },
  ];

  const handleInviteCopy = async () => {
    if (!inviteCode) return;
    const ok = await copyText(inviteCode);
    push(ok ? t.panel.toast.copied : t.panel.toast.copyFailed, ok ? "success" : "error");
  };

  return (
    <div>
      <PageHeader eyebrow={p.eyebrow} title={p.title} />

      {account.error ? <DataError /> : null}

      <div
        aria-label={p.accountTitle}
        className="relative rounded-[1.5rem] border border-white bg-gradient-to-b from-white to-pale/60 shadow-card-elevated backdrop-blur-sm p-4 sm:p-5 mb-4 overflow-hidden"
      >
        <div className="absolute inset-x-8 top-0 h-px bg-gradient-to-r from-transparent via-primary/40 to-transparent" />
        <div className="flex items-center gap-3.5 pb-3.5 border-b border-line/60">
          <span className="flex h-12 w-12 shrink-0 items-center justify-center rounded-2xl bg-gradient-to-br from-primary to-secondary text-white shadow-md shadow-primary/25 ring-2 ring-white">
            <svg className="h-6 w-6" fill="none" viewBox="0 0 24 24" strokeWidth={1.8} stroke="currentColor">
              <path strokeLinecap="round" strokeLinejoin="round" d="M15.75 6a3.75 3.75 0 11-7.5 0 3.75 3.75 0 017.5 0zM4.501 20.118a7.5 7.5 0 0114.998 0A17.933 17.933 0 0112 21.75c-2.676 0-5.216-.584-7.499-1.632z" />
            </svg>
          </span>
          <span className="flex-1 min-w-0">
            <span className="block text-[15px] font-bold text-navy leading-tight truncate">
              {p.userName}: {account.name ?? p.notAvailable}
            </span>
            <span className="block text-xs text-slate font-mono mt-0.5">
              {p.userId} · {account.memberNo ?? p.notAvailable}
            </span>
          </span>
        </div>
        <dl>
          {contactRows.map((row) => (
            <div
              key={row.label}
              className="flex items-center gap-3 py-2.5 border-b border-line/60 last:border-0 last:pb-0"
            >
              <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg bg-primary/10 text-primary">
                {row.icon}
              </span>
              <dt className="flex-1 text-sm text-slate">{row.label}</dt>
              <dd className="text-sm font-semibold text-slate/60 truncate max-w-[200px]">
                {row.value ?? p.notAvailable}
              </dd>
            </div>
          ))}
        </dl>
      </div>

      <div className="relative overflow-hidden rounded-[1.75rem] bg-gradient-to-br from-[#1e3a8a] via-navy to-[#0b1120] shadow-panel p-5 sm:p-6 mb-4">
        <div className="absolute inset-0 bg-gradient-to-tr from-primary/30 via-transparent to-secondary/25" />
        <div className="absolute -top-20 -right-20 h-56 w-56 rounded-full bg-gradient-to-bl from-primary/50 to-transparent blur-3xl" />
        <div className="relative">
          <div className="flex flex-col sm:flex-row sm:items-center gap-3 justify-between mb-5">
            <div>
              <p className="text-xs font-semibold uppercase tracking-wider text-slate-300 mb-1">
                {p.balance}
              </p>
              <p className="text-3xl sm:text-4xl font-extrabold text-white tracking-tight">
                {account.loading && !account.error ? (
                  <AmountSkeleton dark />
                ) : account.error || !account.loaded ? (
                  <>— <span className="text-lg font-bold text-secondary">USDT</span></>
                ) : (
                  <>{formatUSDT(account.balance ?? 0)}</>
                )}
              </p>
            </div>
            <Link
              href="/recharge"
              className="inline-flex items-center justify-center rounded-full bg-white px-6 py-2.5 text-sm font-bold text-navy shadow-pill hover:bg-pale transition-colors shrink-0"
            >
              {p.menuRecharge}
            </Link>
          </div>

          <div className="grid grid-cols-3 gap-2.5 pt-4 border-t border-white/10">
            <div>
              <p className="text-[11px] font-semibold uppercase tracking-wider text-slate-300 mb-1">
                {p.totalRecharge}
              </p>
              <p className="text-sm sm:text-base font-bold text-white">
                {account.loading && !account.error ? (
                  <span className="inline-block h-5 w-20 rounded bg-white/15 animate-pulse" aria-hidden="true" />
                ) : account.error || !account.loaded ? (
                  "— USDT"
                ) : (
                  formatUSDT(account.totalRecharge ?? 0)
                )}
              </p>
            </div>
            <div>
              <p className="text-[11px] font-semibold uppercase tracking-wider text-slate-300 mb-1">
                {p.totalWithdrawn}
              </p>
              <p className="text-sm sm:text-base font-bold text-white">
                {account.loading && !account.error ? (
                  <span className="inline-block h-5 w-20 rounded bg-white/15 animate-pulse" aria-hidden="true" />
                ) : account.error || !account.loaded ? (
                  "— USDT"
                ) : (
                  formatUSDT(account.totalWithdrawn ?? 0)
                )}
              </p>
            </div>
            <div>
              <p className="text-[11px] font-semibold uppercase tracking-wider text-slate-300 mb-1">
                {p.inviteCode}
              </p>
              <p className="flex items-center gap-1.5 text-sm sm:text-base font-bold text-white font-mono min-w-0">
                <span className="truncate">{inviteCode ?? p.notAvailable}</span>
                <button
                  type="button"
                  onClick={handleInviteCopy}
                  disabled={!inviteCode}
                  title={t.panel.team.copy}
                  aria-label={`${t.panel.team.copy} ${p.inviteCode}`}
                  className="flex h-7 w-7 shrink-0 items-center justify-center rounded-lg bg-white/10 text-white transition-all hover:bg-white/25 disabled:cursor-not-allowed disabled:opacity-40 disabled:hover:bg-white/10"
                >
                  <svg className="h-3.5 w-3.5" fill="none" viewBox="0 0 24 24" strokeWidth={1.8} stroke="currentColor">
                    <path strokeLinecap="round" strokeLinejoin="round" d="M15.75 17.25v3.375c0 .621-.504 1.125-1.125 1.125h-9.75a1.125 1.125 0 01-1.125-1.125V7.875c0-.621.504-1.125 1.125-1.125H6.75a9.06 9.06 0 011.5.124m7.5 10.376h3.375c.621 0 1.125-.504 1.125-1.125V11.25c0-4.46-3.243-8.161-7.5-8.876a9.06 9.06 0 00-1.5-.124H9.375c-.621 0-1.125.504-1.125 1.125v3.5m7.5 10.375H9.375a1.125 1.125 0 01-1.125-1.125v-9.25" />
                  </svg>
                </button>
              </p>
            </div>
          </div>
        </div>
      </div>

      <nav className="rounded-[1.5rem] border border-white bg-white/90 shadow-card-elevated backdrop-blur-sm overflow-hidden" aria-label={p.title}>
        {menu.map((item, i) => (
          <Link
            key={item.href}
            href={item.href}
            className={`flex items-center gap-3.5 px-4 sm:px-5 py-3 transition-colors hover:bg-pale/60 ${i > 0 ? "border-t border-line/60" : ""}`}
          >
            <span className="flex h-9 w-9 items-center justify-center rounded-xl bg-gradient-to-br from-primary/15 to-secondary/10 text-primary shrink-0">
              {item.icon}
            </span>
            <span className="flex-1 text-[15px] font-semibold text-navy">{item.label}</span>
            <span className="text-slate/60">{menuIcons.chevron}</span>
          </Link>
        ))}
        <button
          type="button"
          onClick={() => setConfirming(true)}
          className="flex w-full items-center gap-3.5 px-4 sm:px-5 py-3 transition-colors hover:bg-red-50 border-t border-line/60"
        >
          <span className="flex h-9 w-9 items-center justify-center rounded-xl bg-red-500/10 text-red-500 shrink-0">
            {menuIcons.logout}
          </span>
          <span className="flex-1 text-left text-[15px] font-semibold text-red-500">{p.menuLogout}</span>
          <span className="text-red-300">{menuIcons.chevron}</span>
        </button>
      </nav>

      {confirming && (
        <div
          className="fixed inset-0 z-[70] flex items-end sm:items-center justify-center bg-navy/60 backdrop-blur-sm p-4 animate-fade-in"
          onClick={() => setConfirming(false)}
          role="alertdialog"
          aria-modal="true"
          aria-label={p.logoutTitle}
        >
          <div
            className="w-full max-w-sm rounded-[1.75rem] border border-white bg-surface shadow-panel p-6 text-center animate-fade-up"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="mx-auto mb-4 flex h-12 w-12 items-center justify-center rounded-2xl bg-red-500/10 text-red-500">
              {menuIcons.logout}
            </div>
            <h2 className="text-lg font-bold text-navy mb-1">{p.logoutTitle}</h2>
            <p className="text-sm text-slate leading-relaxed mb-5">{p.logoutDesc}</p>
            <div className="grid grid-cols-2 gap-3">
              <button type="button" onClick={() => setConfirming(false)} className="btn-secondary">
                {p.cancel}
              </button>
              <button
                type="button"
                onClick={async () => {
                  try {
                    // Terminates the real Supabase session when one exists.
                    const { createClient, isSupabaseConfigured } = await import(
                      "@/lib/supabase/client"
                    );
                    if (isSupabaseConfigured()) {
                      await createClient().auth.signOut();
                    }
                  } catch {
                    // Logout proceeds regardless; failures are non-blocking.
                  } finally {
                    try {
                      // DEMO-AUTH: clears the temporary demo session. Delete with the demo-auth cleanup.
                      await fetch("/api/auth/demo-logout", { method: "POST" });
                    } catch {
                      // Logout proceeds regardless; there is no server state to protect.
                    } finally {
                      router.push("/login");
                    }
                  }
                }}
                className="inline-flex items-center justify-center rounded-xl bg-red-500 px-6 py-3 text-sm font-semibold text-white hover:bg-red-600 transition-all focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-red-500 active:scale-[0.98]"
              >
                {p.confirmLogout}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
