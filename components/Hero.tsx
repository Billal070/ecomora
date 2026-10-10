"use client";

import { useLanguage } from "./LanguageProvider";

export default function Hero() {
  const { t } = useLanguage();

  return (
    <section className="relative overflow-hidden pt-24 pb-16 sm:pt-28 sm:pb-20 lg:pt-32 lg:pb-24">
      <div className="absolute inset-0 bg-gradient-to-br from-[#EFF4FF] via-[#F8FAFF] to-[#EFF6FF]" />
      <div className="absolute top-0 right-0 w-[800px] h-[800px] rounded-full bg-gradient-to-br from-primary/10 via-secondary/5 to-transparent blur-3xl -translate-y-1/3 translate-x-1/4" />
      <div className="absolute bottom-0 left-0 w-[600px] h-[600px] rounded-full bg-gradient-to-tr from-primary/8 via-primary/4 to-transparent blur-3xl translate-y-1/3 -translate-x-1/4" />
      <div className="absolute top-1/3 left-1/2 -translate-x-1/2 w-[1000px] h-[400px] rounded-full bg-gradient-to-r from-secondary/5 via-primary/5 to-secondary/5 blur-3xl" />

      <div className="relative mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <div className="grid lg:grid-cols-2 gap-12 lg:gap-16 items-center">
          <div className="max-w-xl">
            <div className="inline-flex items-center rounded-full bg-surface/80 border border-line shadow-sm px-4 py-2 mb-8">
              <span className="mr-2.5 h-2 w-2 rounded-full bg-primary animate-pulse-soft" />
              <span className="text-sm font-medium text-navy">{t.hero.eyebrow}</span>
            </div>
            <h1 className="text-4xl sm:text-5xl lg:text-[3.5rem] font-bold text-navy leading-[1.1] tracking-tight">
              {t.hero.title}
            </h1>
            <p className="mt-6 text-lg text-slate leading-relaxed max-w-lg">
              {t.hero.subtitle}
            </p>
            <div className="mt-8 flex flex-col sm:flex-row gap-4">
              <a
                href="/register"
                className="btn-white text-base px-8 py-3.5"
              >
                {t.nav.getStarted}
                <svg className="ml-2 h-4 w-4" fill="none" viewBox="0 0 24 24" strokeWidth={2} stroke="currentColor">
                  <path strokeLinecap="round" strokeLinejoin="round" d="M13.5 4.5L21 12m0 0l-7.5 7.5M21 12H3" />
                </svg>
              </a>
              <a
                href="#how-it-works"
                className="btn-secondary text-base px-8 py-3.5"
              >
                {t.nav.howItWorks}
              </a>
            </div>
          </div>
          <div className="relative lg:pl-8">
            <div className="absolute -inset-4 rounded-[2rem] bg-gradient-to-br from-primary/5 to-secondary/5 blur-2xl" />
            <div className="relative">
              <HeroVisual />
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}

function HeroVisual() {
  const { t } = useLanguage();

  return (
    <div className="relative mx-auto max-w-lg" aria-hidden="true">
      <div className="absolute -top-6 -right-6 h-32 w-32 rounded-full bg-gradient-to-br from-secondary/20 to-primary/20 blur-2xl animate-float" />
      <div className="absolute -bottom-8 -left-8 h-40 w-40 rounded-full bg-gradient-to-tr from-primary/15 to-accent/15 blur-2xl animate-float-delayed" />

      <div className="relative rounded-[1.75rem] bg-surface border border-line shadow-auth p-6 sm:p-8 overflow-hidden">
        <div className="absolute inset-0 rounded-[1.75rem] bg-gradient-to-br from-primary/[0.04] via-transparent to-secondary/[0.05] pointer-events-none" />

        <div className="relative">
          <div className="flex items-center gap-3 mb-6">
            <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-gradient-to-br from-primary to-primary-dark shadow-md shadow-primary/25">
              <svg className="h-5 w-5 text-white" fill="none" viewBox="0 0 24 24" strokeWidth={1.5} stroke="currentColor">
                <path strokeLinecap="round" strokeLinejoin="round" d="M13.5 21v-7.5a.75.75 0 01.75-.75h3a.75.75 0 01.75.75V21m-4.5 0H2.36m11.14 0H18m0 0h3.64m-1.39 0V9.349m-16.5 11.65V9.35m0 0a3.001 3.001 0 003.75-.615A2.993 2.993 0 009.75 9.75c.896 0 1.7-.393 2.25-1.016a2.993 2.993 0 002.25 1.016c.896 0 1.7-.393 2.25-1.015a3.001 3.001 0 003.75.614m-16.5 0a3.004 3.004 0 01-.621-4.72L4.318 3.44A1.5 1.5 0 015.378 3h13.243a1.5 1.5 0 011.06.44l1.19 1.189a3 3 0 01-.621 4.72m-13.5 8.65h3.75a.75.75 0 00.75-.75V13.5a.75.75 0 00-.75-.75H6.75a.75.75 0 00-.75.75v3.75c0 .414.336.75.75.75z" />
              </svg>
            </div>
            <div className="h-3 w-32 rounded-full bg-pale" />
            <div className="ml-auto flex gap-1.5">
              <div className="h-2.5 w-2.5 rounded-full bg-line" />
              <div className="h-2.5 w-2.5 rounded-full bg-line" />
              <div className="h-2.5 w-2.5 rounded-full bg-primary/40" />
            </div>
          </div>

          <svg viewBox="0 0 320 190" fill="none" className="w-full h-auto" role="img">
            <defs>
              <linearGradient id="ecomora-sky" x1="0" y1="0" x2="320" y2="190" gradientUnits="userSpaceOnUse">
                <stop stopColor="#EFF4FF" />
                <stop offset="1" stopColor="#FFFFFF" />
              </linearGradient>
              <linearGradient id="ecomora-awning" x1="0" y1="0" x2="0" y2="30" gradientUnits="userSpaceOnUse">
                <stop stopColor="#3B82F6" />
                <stop offset="1" stopColor="#2563EB" />
              </linearGradient>
              <linearGradient id="ecomora-box" x1="0" y1="0" x2="0" y2="44" gradientUnits="userSpaceOnUse">
                <stop stopColor="#DBEAFE" />
                <stop offset="1" stopColor="#BFDBFE" />
              </linearGradient>
            </defs>

            <rect x="8" y="8" width="304" height="174" rx="20" fill="url(#ecomora-sky)" stroke="#E2E8F0" />
            <circle cx="272" cy="40" r="18" fill="#38BDF8" opacity="0.12" />
            <circle cx="48" cy="150" r="12" fill="#2563EB" opacity="0.08" />

            <rect x="96" y="52" width="128" height="100" rx="10" fill="#FFFFFF" stroke="#E2E8F0" strokeWidth="2" />
            <rect x="96" y="52" width="128" height="26" rx="10" fill="url(#ecomora-awning)" />
            <rect x="96" y="68" width="128" height="10" fill="#1D4ED8" opacity="0.25" />
            <g fill="#FFFFFF" opacity="0.85">
              <path d="M108 52l6 16h12l-6-16z" />
              <path d="M132 52l6 16h12l-6-16z" />
              <path d="M156 52l6 16h12l-6-16z" />
              <path d="M180 52l6 16h12l-6-16z" />
            </g>
            <rect x="116" y="96" width="34" height="56" rx="4" fill="#EFF4FF" stroke="#BFDBFE" strokeWidth="2" />
            <rect x="170" y="96" width="34" height="34" rx="4" fill="#EFF4FF" stroke="#BFDBFE" strokeWidth="2" />
            <circle cx="187" cy="113" r="5" fill="#38BDF8" opacity="0.6" />

            <g>
              <rect x="228" y="112" width="52" height="40" rx="6" fill="url(#ecomora-box)" stroke="#93C5FD" strokeWidth="2" />
              <path d="M254 112v40" stroke="#93C5FD" strokeWidth="2" />
              <path d="M228 126h52" stroke="#93C5FD" strokeWidth="2" opacity="0.6" />
            </g>
            <g>
              <rect x="40" y="118" width="44" height="34" rx="6" fill="#FFFFFF" stroke="#E2E8F0" strokeWidth="2" />
              <path d="M62 118v34" stroke="#E2E8F0" strokeWidth="2" />
              <rect x="52" y="130" width="20" height="6" rx="3" fill="#BFDBFE" />
            </g>

            <g>
              <circle cx="256" cy="52" r="22" fill="#FFFFFF" stroke="#BFDBFE" strokeWidth="2" />
              <ellipse cx="256" cy="52" rx="10" ry="22" stroke="#38BDF8" strokeWidth="2" />
              <path d="M234 52h44" stroke="#38BDF8" strokeWidth="2" />
              <path d="M239 40h34M239 64h34" stroke="#BFDBFE" strokeWidth="2" />
            </g>

            <g fill="#2563EB" opacity="0.35">
              <circle cx="70" cy="60" r="3" />
              <circle cx="88" cy="44" r="2" />
              <circle cx="230" cy="160" r="2.5" />
            </g>
            <path d="M60 84l4 4 8-8" stroke="#14B8A6" strokeWidth="3" strokeLinecap="round" strokeLinejoin="round" />
          </svg>

          <div className="grid grid-cols-3 gap-3 mt-6">
            <div className="rounded-xl border border-line/60 bg-pale/60 p-3">
              <div className="h-6 w-6 rounded-lg bg-gradient-to-br from-primary/20 to-primary/5 mb-2" />
              <div className="h-2 w-full rounded-full bg-line/70" />
            </div>
            <div className="rounded-xl border border-line/60 bg-pale/60 p-3">
              <div className="h-6 w-6 rounded-lg bg-gradient-to-br from-secondary/25 to-secondary/5 mb-2" />
              <div className="h-2 w-full rounded-full bg-line/70" />
            </div>
            <div className="rounded-xl border border-line/60 bg-pale/60 p-3">
              <div className="h-6 w-6 rounded-lg bg-gradient-to-br from-accent/20 to-accent/5 mb-2" />
              <div className="h-2 w-full rounded-full bg-line/70" />
            </div>
          </div>
        </div>
      </div>

      <div className="absolute -top-3 -right-2 sm:-right-6 rounded-2xl bg-surface border border-line shadow-card-hover px-4 py-3 animate-float">
        <div className="flex items-center gap-2.5">
          <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-gradient-to-br from-primary/15 to-primary/5">
            <svg className="h-5 w-5 text-primary" fill="none" viewBox="0 0 24 24" strokeWidth={1.5} stroke="currentColor">
              <path strokeLinecap="round" strokeLinejoin="round" d="M12 21a9.004 9.004 0 008.716-6.747M12 21a9.004 9.004 0 01-8.716-6.747M12 21c2.485 0 4.5-4.03 4.5-9S14.485 3 12 3m0 18c-2.485 0-4.5-4.03-4.5-9S9.515 3 12 3m0 0a8.997 8.997 0 017.843 4.582M12 3a8.997 8.997 0 00-7.843 4.582m15.686 0A11.953 11.953 0 0112 10.5c-2.998 0-5.74-1.1-7.843-2.918m15.686 0A8.959 8.959 0 0121 12c0 .778-.099 1.533-.284 2.253m0 0A17.919 17.919 0 0112 16.5c-3.162 0-6.133-.815-8.716-2.247m0 0A9.015 9.015 0 013 12c0-1.605.42-3.113 1.157-4.418" />
            </svg>
          </div>
          <div>
            <p className="text-xs font-semibold text-navy leading-tight">{t.features.items[0].title}</p>
            <div className="h-1.5 w-20 rounded-full bg-line mt-1.5" />
          </div>
        </div>
      </div>

      <div className="absolute -bottom-5 -left-2 sm:-left-6 rounded-2xl bg-surface border border-line shadow-card-hover px-4 py-3 animate-float-delayed">
        <div className="flex items-center gap-2.5">
          <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-gradient-to-br from-accent/20 to-accent/5">
            <svg className="h-5 w-5 text-accent" fill="none" viewBox="0 0 24 24" strokeWidth={1.5} stroke="currentColor">
              <path strokeLinecap="round" strokeLinejoin="round" d="M19.5 14.25v-2.625a3.375 3.375 0 00-3.375-3.375h-1.5A1.125 1.125 0 0113.5 7.125v-1.5a3.375 3.375 0 00-3.375-3.375H8.25m0 12.75h7.5m-7.5 3H12M10.5 2.25H5.625c-.621 0-1.125.504-1.125 1.125v17.25c0 .621.504 1.125 1.125 1.125h12.75c.621 0 1.125-.504 1.125-1.125V11.25a9 9 0 00-9-9z" />
            </svg>
          </div>
          <div>
            <p className="text-xs font-semibold text-navy leading-tight">{t.features.items[1].title}</p>
            <div className="h-1.5 w-16 rounded-full bg-line mt-1.5" />
          </div>
        </div>
      </div>
    </div>
  );
}
