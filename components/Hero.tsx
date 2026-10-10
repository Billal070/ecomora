"use client";

import { useLanguage } from "./LanguageProvider";
import HeroVisual from "./HeroVisual";

export default function Hero() {
  const { t } = useLanguage();

  return (
    <section className="relative overflow-hidden pt-28 pb-16 sm:pt-32 sm:pb-20 lg:pt-40 lg:pb-28">
      <div className="absolute inset-0 bg-gradient-to-br from-pale via-surface to-pale" />
      <div className="absolute top-0 right-0 w-[600px] h-[600px] rounded-full bg-gradient-to-br from-primary/8 to-secondary/8 blur-3xl -translate-y-1/2 translate-x-1/3" />
      <div className="absolute bottom-0 left-0 w-[400px] h-[400px] rounded-full bg-gradient-to-tr from-primary/6 to-accent/6 blur-3xl translate-y-1/2 -translate-x-1/3" />
      <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[800px] h-[800px] rounded-full bg-gradient-to-r from-primary/3 to-secondary/3 blur-3xl" />

      <div className="relative mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <div className="grid lg:grid-cols-2 gap-12 lg:gap-16 items-center">
          <div className="max-w-xl">
            <p className="inline-flex items-center rounded-full bg-primary/10 border border-primary/10 px-4 py-1.5 text-sm font-medium text-primary mb-6">
              <span className="mr-2 h-1.5 w-1.5 rounded-full bg-primary animate-pulse-soft" />
              {t.hero.eyebrow}
            </p>
            <h1 className="text-4xl sm:text-5xl lg:text-6xl font-bold text-navy leading-tight tracking-tight">
              {t.hero.title}
            </h1>
            <p className="mt-6 text-lg text-slate leading-relaxed">
              {t.hero.subtitle}
            </p>
            <div className="mt-8 flex flex-col sm:flex-row gap-4">
              <a
                href="/register"
                className="btn-primary text-base px-8 py-3.5"
              >
                {t.hero.cta}
                <svg className="ml-2 h-4 w-4" fill="none" viewBox="0 0 24 24" strokeWidth={2} stroke="currentColor">
                  <path strokeLinecap="round" strokeLinejoin="round" d="M13.5 4.5L21 12m0 0l-7.5 7.5M21 12H3" />
                </svg>
              </a>
              <a
                href="#how-it-works"
                className="btn-secondary text-base px-8 py-3.5"
              >
                {t.hero.secondaryCta}
              </a>
            </div>
          </div>
          <div className="relative">
            <HeroVisual />
          </div>
        </div>
      </div>
    </section>
  );
}
