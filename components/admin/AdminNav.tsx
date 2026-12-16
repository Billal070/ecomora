"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";

const LINKS = [
  { href: "/admin", label: "Dashboard" },
  { href: "/admin/users", label: "Users" },
  { href: "/admin/deposits", label: "Deposits" },
  { href: "/admin/withdrawals", label: "Withdrawals" },
  { href: "/admin/investments", label: "Investments" },
  { href: "/admin/plans", label: "Packages" },
  { href: "/admin/admins", label: "Admins" },
];

export default function AdminNav({ email }: { email: string }) {
  const pathname = usePathname();

  const isActive = (href: string) =>
    href === "/admin" ? pathname === "/admin" : pathname.startsWith(href);

  return (
    <header className="fixed inset-x-0 top-0 z-50 border-b border-line/70 bg-surface/95 backdrop-blur-md">
      <div className="mx-auto flex h-16 max-w-7xl items-center justify-between gap-3 px-4 sm:px-6">
        <Link href="/admin" className="flex items-center gap-2" aria-label="Admin dashboard">
          <svg width="28" height="28" viewBox="0 0 32 32" fill="none" aria-hidden="true">
            <rect width="32" height="32" rx="8" fill="#0F172A" />
            <path
              d="M8 20.5L13 12l4 5.5L21 10l3 4.5"
              stroke="white"
              strokeWidth="2.5"
              strokeLinecap="round"
              strokeLinejoin="round"
            />
            <circle cx="24" cy="20" r="2" fill="#38BDF8" />
          </svg>
          <span className="text-lg font-bold tracking-tight text-navy">Ecomora</span>
          <span className="rounded-full bg-navy px-2 py-0.5 text-[10px] font-bold uppercase tracking-wider text-white">
            Admin
          </span>
        </Link>

        <nav className="hidden items-center gap-1 md:flex" aria-label="Admin navigation">
          {LINKS.map((link) => {
            const active = isActive(link.href);
            return (
              <Link
                key={link.href}
                href={link.href}
                aria-current={active ? "page" : undefined}
                className={`rounded-full px-3.5 py-2 text-sm font-semibold transition-all ${
                  active
                    ? "bg-navy text-white shadow-md shadow-navy/25"
                    : "text-slate hover:bg-pale hover:text-navy"
                }`}
              >
                {link.label}
              </Link>
            );
          })}
        </nav>

        <div className="flex items-center gap-2">
          <Link
            href="/home"
            className="hidden rounded-full border border-line bg-white px-3 py-1.5 text-xs font-bold text-navy transition-colors hover:border-primary/40 hover:text-primary sm:inline-flex"
          >
            User panel
          </Link>
          <span
            className="flex h-9 w-9 items-center justify-center rounded-full bg-gradient-to-br from-navy to-[#334155] text-xs font-bold uppercase text-white"
            title={email}
          >
            {email.slice(0, 1)}
          </span>
        </div>
      </div>

      <nav
        className="flex gap-1 overflow-x-auto border-t border-line/60 px-3 py-2 md:hidden"
        aria-label="Admin navigation mobile"
      >
        {LINKS.map((link) => {
          const active = isActive(link.href);
          return (
            <Link
              key={link.href}
              href={link.href}
              aria-current={active ? "page" : undefined}
              className={`whitespace-nowrap rounded-full px-3 py-1.5 text-xs font-bold transition-all ${
                active ? "bg-navy text-white" : "bg-white/70 text-slate"
              }`}
            >
              {link.label}
            </Link>
          );
        })}
      </nav>
    </header>
  );
}
