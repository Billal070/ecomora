"use client";

import Link from "next/link";
import { useLanguage } from "./LanguageProvider";
import LanguageToggle from "./LanguageToggle";

export default function Footer() {
  const { t } = useLanguage();
  const year = new Date().getFullYear();

  const exploreLinks = [
    { href: "#about", label: t.footer.about },
    { href: "#how-it-works", label: t.footer.howItWorks },
    { href: "#features", label: t.footer.features },
    { href: "#faq", label: t.footer.faq },
  ];

  return (
    <footer className="bg-gradient-to-br from-navy via-navy to-[#1e3a8a] border-t border-white/10">
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 py-14">
        <div className="grid gap-10 md:grid-cols-[1.5fr_1fr_1fr_auto] text-center md:text-left">
          <div className="flex flex-col items-center md:items-start gap-4">
            <Link href="/" className="flex items-center gap-2.5" aria-label="Ecomora home">
              <svg width="30" height="30" viewBox="0 0 32 32" fill="none" aria-hidden="true">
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
              <span className="text-xl font-bold text-white tracking-tight">Ecomora</span>
            </Link>
            <p className="text-sm text-slate-400 leading-relaxed max-w-sm">{t.footer.description}</p>
          </div>

          <nav aria-label="Explore Ecomora">
            <h3 className="text-sm font-bold uppercase tracking-wider text-white mb-4">
              {t.footer.exploreHeading}
            </h3>
            <ul className="space-y-2.5">
              {exploreLinks.map((link) => (
                <li key={link.href}>
                  <a
                    href={link.href}
                    className="text-sm text-slate-400 hover:text-white hover:pl-1 transition-all"
                  >
                    {link.label}
                  </a>
                </li>
              ))}
              <li>
                <Link
                  href="/register"
                  className="text-sm font-semibold text-secondary hover:text-white hover:pl-1 transition-all"
                >
                  {t.footer.getStarted}
                </Link>
              </li>
            </ul>
          </nav>

          <div>
            <h3 className="text-sm font-bold uppercase tracking-wider text-white mb-4">
              {t.footer.supportHeading}
            </h3>
            <ul className="space-y-2.5">
              <li>
                <a
                  href="#faq"
                  className="text-sm text-slate-400 hover:text-white hover:pl-1 transition-all"
                >
                  {t.footer.help}
                </a>
              </li>
              <li className="flex flex-col items-center md:items-start gap-1">
                <span className="text-sm text-slate-400">{t.footer.contact}</span>
                <span className="text-xs text-slate-500 italic">{t.footer.contactSoon}</span>
              </li>
            </ul>
          </div>

          <div className="flex flex-col items-center md:items-end gap-3">
            <span className="text-sm font-bold uppercase tracking-wider text-white">{t.footer.language}</span>
            <LanguageToggle />
          </div>
        </div>

        <div className="mt-12 pt-6 border-t border-white/10 flex flex-col sm:flex-row items-center justify-center gap-3">
          <svg width="18" height="18" viewBox="0 0 32 32" fill="none" aria-hidden="true">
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
          <p className="text-sm text-slate-500">
            &copy; {year} Ecomora. {t.footer.rights}
          </p>
        </div>
      </div>
    </footer>
  );
}
