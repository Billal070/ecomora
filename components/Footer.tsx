"use client";

import Link from "next/link";
import { useLanguage } from "./LanguageProvider";
import LanguageToggle from "./LanguageToggle";

export default function Footer() {
  const { t } = useLanguage();
  const year = new Date().getFullYear();

  const navLinks = [
    { href: "#about", label: t.nav.about },
    { href: "#how-it-works", label: t.nav.howItWorks },
    { href: "#features", label: t.nav.features },
    { href: "#faq", label: t.nav.faq },
  ];

  return (
    <footer className="bg-navy border-t border-white/10">
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 py-12">
        <div className="flex flex-col md:flex-row items-center justify-between gap-8">
          <div className="flex flex-col items-center md:items-start gap-3">
            <Link href="/" className="flex items-center gap-2.5" aria-label="Ecomora home">
              <svg width="28" height="28" viewBox="0 0 32 32" fill="none" aria-hidden="true">
                <rect width="32" height="32" rx="8" fill="#2563EB" />
                <path
                  d="M8 20.5L13 12l4 5.5L21 10l3 4.5"
                  stroke="white"
                  strokeWidth="2.5"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                />
                <circle cx="24" cy="20" r="2" fill="#38BDF8" />
              </svg>
              <span className="text-lg font-bold text-white tracking-tight">Ecomora</span>
            </Link>
            <p className="text-sm text-slate-400">{t.footer.tagline}</p>
          </div>

          <nav className="flex flex-wrap items-center justify-center gap-6" aria-label="Footer navigation">
            {navLinks.map((link) => (
              <a
                key={link.href}
                href={link.href}
                className="text-sm text-slate-400 hover:text-white transition-colors"
              >
                {link.label}
              </a>
            ))}
          </nav>

          <div className="flex flex-col items-center md:items-end gap-3">
            <span className="text-xs text-slate-500 uppercase tracking-wider">{t.footer.language}</span>
            <LanguageToggle />
          </div>
        </div>

        <div className="mt-10 pt-8 border-t border-white/10 text-center">
          <p className="text-sm text-slate-500">
            &copy; {year} Ecomora. {t.footer.rights}
          </p>
        </div>
      </div>
    </footer>
  );
}
