"use client";

import { useLanguage } from "./LanguageProvider";

const CANDLES: {
  x: number;
  bodyY: number;
  bodyH: number;
  wickTop: number;
  wickBottom: number;
  up: boolean;
  delay: string;
}[] = [
  { x: 30, bodyY: 120, bodyH: 30, wickTop: 108, wickBottom: 158, up: true, delay: "0s" },
  { x: 56, bodyY: 100, bodyH: 34, wickTop: 88, wickBottom: 142, up: true, delay: "0.2s" },
  { x: 82, bodyY: 112, bodyH: 26, wickTop: 102, wickBottom: 148, up: false, delay: "0.4s" },
  { x: 108, bodyY: 92, bodyH: 36, wickTop: 80, wickBottom: 136, up: true, delay: "0.6s" },
  { x: 134, bodyY: 104, bodyH: 24, wickTop: 94, wickBottom: 138, up: false, delay: "0.8s" },
  { x: 160, bodyY: 82, bodyH: 38, wickTop: 70, wickBottom: 128, up: true, delay: "1s" },
  { x: 186, bodyY: 94, bodyH: 26, wickTop: 84, wickBottom: 130, up: false, delay: "1.2s" },
  { x: 212, bodyY: 72, bodyH: 36, wickTop: 60, wickBottom: 116, up: true, delay: "1.4s" },
  { x: 238, bodyY: 84, bodyH: 28, wickTop: 74, wickBottom: 120, up: true, delay: "1.6s" },
  { x: 264, bodyY: 62, bodyH: 38, wickTop: 50, wickBottom: 108, up: true, delay: "1.8s" },
];

export default function Hero() {
  const { t } = useLanguage();

  return (
    <section className="relative overflow-hidden pt-24 pb-16 sm:pt-28 sm:pb-20 lg:pt-32 lg:pb-24">
      <div className="absolute inset-0 bg-gradient-to-br from-[#93C5FD] via-[#BFDBFE] to-[#EFF6FF]" />
      <div className="absolute inset-0 bg-gradient-to-tl from-primary/25 via-transparent to-secondary/30" />
      <div className="absolute -top-32 -left-32 h-[480px] w-[480px] rounded-full bg-gradient-to-br from-primary/40 to-secondary/20 blur-3xl" />
      <div className="absolute top-1/3 -right-40 h-[560px] w-[560px] rounded-full bg-gradient-to-bl from-primary/35 via-primary/15 to-transparent blur-3xl" />
      <div className="absolute bottom-0 left-1/3 h-[380px] w-[680px] rounded-full bg-gradient-to-t from-white/70 to-transparent blur-3xl" />
      <div className="absolute inset-0 dot-grid opacity-40 [mask-image:radial-gradient(ellipse_70%_60%_at_50%_40%,black,transparent)]" />

      <div className="relative mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <div className="grid lg:grid-cols-2 gap-12 lg:gap-14 items-center">
          <div className="max-w-xl">
            <div className="inline-flex items-center rounded-full bg-white/85 border border-white shadow-pill px-4 py-2 mb-8 backdrop-blur-sm">
              <span className="mr-2.5 h-2 w-2 rounded-full bg-primary animate-pulse-soft" />
              <span className="text-sm font-semibold text-navy">{t.hero.eyebrow}</span>
            </div>
            <h1 className="text-4xl sm:text-5xl lg:text-[3.6rem] font-extrabold text-navy leading-[1.05] tracking-tight drop-shadow-sm">
              {t.hero.title}
            </h1>
            <p className="mt-6 text-lg text-navy/70 leading-relaxed max-w-lg font-medium">
              {t.hero.subtitle}
            </p>
            <div className="mt-9 flex flex-col sm:flex-row gap-4">
              <a
                href="/register"
                className="inline-flex items-center justify-center rounded-full bg-white px-8 py-4 text-base font-bold text-navy shadow-pill hover:shadow-panel hover:-translate-y-0.5 transition-all duration-200 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-white active:translate-y-0"
              >
                {t.nav.getStarted}
                <svg className="ml-2 h-4 w-4 text-primary" fill="none" viewBox="0 0 24 24" strokeWidth={2.5} stroke="currentColor">
                  <path strokeLinecap="round" strokeLinejoin="round" d="M13.5 4.5L21 12m0 0l-7.5 7.5M21 12H3" />
                </svg>
              </a>
              <a
                href="#how-it-works"
                className="inline-flex items-center justify-center rounded-full border-2 border-navy/15 bg-white/40 px-8 py-4 text-base font-bold text-navy backdrop-blur-sm hover:bg-white/70 hover:border-navy/25 transition-all duration-200 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-navy"
              >
                {t.nav.howItWorks}
              </a>
            </div>
          </div>

          <div className="relative">
            <div className="absolute -inset-6 rounded-[2.5rem] bg-gradient-to-br from-white/50 via-white/10 to-transparent blur-2xl" />
            <div className="relative">
              <HeroVisual />
            </div>
          </div>
        </div>
      </div>

      <svg className="absolute bottom-0 left-0 w-full text-surface" viewBox="0 0 1440 70" preserveAspectRatio="none" aria-hidden="true">
        <path d="M0,40 C360,80 1080,0 1440,45 L1440,70 L0,70 Z" fill="currentColor" />
      </svg>
    </section>
  );
}

function HeroVisual() {
  const { t } = useLanguage();

  return (
    <div className="relative mx-auto max-w-lg" aria-hidden="true">
      <div className="absolute -top-8 -right-8 h-36 w-36 rounded-full bg-white/60 blur-2xl animate-float" />
      <div className="absolute -bottom-10 -left-10 h-44 w-44 rounded-full bg-primary/25 blur-2xl animate-float-delayed" />

      <div className="relative rounded-[2rem] bg-white/95 border border-white shadow-panel p-6 sm:p-7 backdrop-blur-sm overflow-hidden">
        <div className="absolute inset-x-0 top-0 h-24 bg-gradient-to-b from-primary/[0.08] to-transparent pointer-events-none" />
        <div className="absolute inset-x-6 top-0 h-px bg-gradient-to-r from-transparent via-primary/40 to-transparent" />

        <div className="relative">
          <div className="flex items-center gap-3 mb-5">
            <div className="flex h-11 w-11 items-center justify-center rounded-2xl bg-gradient-to-br from-primary to-primary-dark shadow-lg shadow-primary/30">
              <svg className="h-5 w-5 text-white" width="22" height="22" fill="none" viewBox="0 0 24 24" strokeWidth={1.8} stroke="currentColor">
                <path strokeLinecap="round" strokeLinejoin="round" d="M2.25 18L9 11.25l4.306 4.307a11.95 11.95 0 015.814-5.519l2.74-1.22m0 0l-5.94-2.28m5.94 2.28l-2.28 5.941" />
              </svg>
            </div>
            <div className="flex-1">
              <div className="h-3 w-2/3 rounded-full bg-gradient-to-r from-navy/25 to-navy/10" />
              <div className="h-2 w-1/3 rounded-full bg-line mt-2" />
            </div>
            <div className="flex items-center gap-1.5 rounded-full bg-accent/10 px-2.5 py-1">
              <span className="h-1.5 w-1.5 rounded-full bg-accent" />
              <div className="h-1.5 w-8 rounded-full bg-accent/40" />
            </div>
          </div>

          <div className="rounded-2xl border border-line/70 bg-gradient-to-b from-pale/80 to-white p-4 sm:p-5 shadow-inner">
            <svg viewBox="0 0 300 180" fill="none" className="w-full h-auto" role="img">
              <defs>
                <linearGradient id="trend-glow" x1="0" y1="0" x2="300" y2="0" gradientUnits="userSpaceOnUse">
                  <stop stopColor="#2563EB" stopOpacity="0.25" />
                  <stop offset="1" stopColor="#14B8A6" stopOpacity="0.25" />
                </linearGradient>
                <linearGradient id="trend-line" x1="0" y1="0" x2="300" y2="0" gradientUnits="userSpaceOnUse">
                  <stop stopColor="#2563EB" />
                  <stop offset="1" stopColor="#14B8A6" />
                </linearGradient>
                <linearGradient id="candle-up" x1="0" y1="0" x2="0" y2="1" gradientUnits="objectBoundingBox">
                  <stop stopColor="#3B82F6" />
                  <stop offset="1" stopColor="#1D4ED8" />
                </linearGradient>
              </defs>

              <g stroke="#E2E8F0" strokeWidth="1">
                <line x1="16" y1="30" x2="292" y2="30" />
                <line x1="16" y1="65" x2="292" y2="65" />
                <line x1="16" y1="100" x2="292" y2="100" />
                <line x1="16" y1="135" x2="292" y2="135" />
                <line x1="16" y1="165" x2="292" y2="165" />
              </g>

              {CANDLES.map((c, i) => (
                <g key={i} className="candle" style={{ animationDelay: c.delay }}>
                  <line
                    x1={c.x + 7}
                    y1={c.wickTop}
                    x2={c.x + 7}
                    y2={c.wickBottom}
                    stroke={c.up ? "#2563EB" : "#94A3B8"}
                    strokeWidth="2"
                    strokeLinecap="round"
                    opacity={c.up ? 0.8 : 0.6}
                  />
                  <rect
                    x={c.x}
                    y={c.bodyY}
                    width="14"
                    height={c.bodyH}
                    rx="3.5"
                    fill={c.up ? "url(#candle-up)" : "#CBD5E1"}
                    opacity={c.up ? 1 : 0.85}
                  />
                </g>
              ))}

              <path
                d="M20 150 C60 140, 80 118, 115 112 S170 96, 200 78 S255 60, 285 42"
                stroke="url(#trend-glow)"
                strokeWidth="9"
                strokeLinecap="round"
                fill="none"
              />
              <path
                className="trend-draw"
                d="M20 150 C60 140, 80 118, 115 112 S170 96, 200 78 S255 60, 285 42"
                stroke="url(#trend-line)"
                strokeWidth="3.5"
                strokeLinecap="round"
                fill="none"
              />
              <circle cx="285" cy="42" r="5" fill="#14B8A6" stroke="#fff" strokeWidth="2.5" />
            </svg>
          </div>

          <div className="grid grid-cols-3 gap-3 mt-4">
            {[
              { tint: "from-primary/25 to-primary/5", bar: "bg-primary/50" },
              { tint: "from-secondary/30 to-secondary/5", bar: "bg-secondary/60" },
              { tint: "from-accent/25 to-accent/5", bar: "bg-accent/50" },
            ].map((tile, i) => (
              <div key={i} className="rounded-xl border border-line/60 bg-white p-3 shadow-card">
                <div className={`h-7 w-7 rounded-lg bg-gradient-to-br ${tile.tint} mb-2`} />
                <div className="h-2 w-full rounded-full bg-line/70 mb-1.5" />
                <div className={`h-1.5 w-2/3 rounded-full ${tile.bar}`} />
              </div>
            ))}
          </div>
        </div>
      </div>

      <div className="absolute -top-4 -left-2 sm:-left-8 rounded-2xl bg-white/95 border border-white shadow-panel px-4 py-3 backdrop-blur-sm animate-float">
        <div className="flex items-center gap-2.5">
          <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-gradient-to-br from-primary to-primary-dark shadow-md shadow-primary/30">
            <svg width="18" height="18" fill="none" viewBox="0 0 24 24" strokeWidth={1.8} className="text-white">
              <path strokeLinecap="round" strokeLinejoin="round" d="M12 21a9.004 9.004 0 008.716-6.747M12 21a9.004 9.004 0 01-8.716-6.747M12 21c2.485 0 4.5-4.03 4.5-9S14.485 3 12 3m0 18c-2.485 0-4.5-4.03-4.5-9S9.515 3 12 3m0 0a8.997 8.997 0 017.843 4.582M12 3a8.997 8.997 0 00-7.843 4.582m15.686 0A11.953 11.953 0 0112 10.5c-2.998 0-5.74-1.1-7.843-2.918m15.686 0A8.959 8.959 0 0121 12c0 .778-.099 1.533-.284 2.253m0 0A17.919 17.919 0 0112 16.5c-3.162 0-6.133-.815-8.716-2.247m0 0A9.015 9.015 0 013 12c0-1.605.42-3.113 1.157-4.418" stroke="currentColor" />
            </svg>
          </div>
          <div>
            <p className="text-xs font-bold text-navy leading-tight">{t.features.items[0].title}</p>
            <div className="h-1.5 w-20 rounded-full bg-gradient-to-r from-primary/40 to-primary/10 mt-1.5" />
          </div>
        </div>
      </div>

      <div className="absolute -bottom-6 -right-2 sm:-right-8 rounded-2xl bg-white/95 border border-white shadow-panel px-4 py-3 backdrop-blur-sm animate-float-delayed">
        <div className="flex items-center gap-2.5">
          <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-gradient-to-br from-accent to-accent/70 shadow-md shadow-accent/30">
            <svg width="18" height="18" fill="none" viewBox="0 0 24 24" strokeWidth={2} className="text-white">
              <path strokeLinecap="round" strokeLinejoin="round" d="M19.5 14.25v-2.625a3.375 3.375 0 00-3.375-3.375h-1.5A1.125 1.125 0 0113.5 7.125v-1.5a3.375 3.375 0 00-3.375-3.375H8.25m0 12.75h7.5m-7.5 3H12M10.5 2.25H5.625c-.621 0-1.125.504-1.125 1.125v17.25c0 .621.504 1.125 1.125 1.125h12.75c.621 0 1.125-.504 1.125-1.125V11.25a9 9 0 00-9-9z" stroke="currentColor" />
            </svg>
          </div>
          <div>
            <p className="text-xs font-bold text-navy leading-tight">{t.features.items[1].title}</p>
            <div className="h-1.5 w-16 rounded-full bg-gradient-to-r from-accent/50 to-accent/10 mt-1.5" />
          </div>
        </div>
      </div>

      <div className="absolute top-1/2 -right-3 sm:-right-5 flex h-12 w-12 items-center justify-center rounded-full bg-gradient-to-br from-secondary to-primary shadow-panel animate-float">
        <svg width="20" height="20" fill="none" viewBox="0 0 24 24" strokeWidth={2.5} className="text-white">
          <path strokeLinecap="round" strokeLinejoin="round" d="M4.5 12.75l6 6 9-13.5" stroke="currentColor" />
        </svg>
      </div>
    </div>
  );
}
