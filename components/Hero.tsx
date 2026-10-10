"use client";

import { useLanguage } from "./LanguageProvider";
import HeroLoginCard from "./HeroLoginCard";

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
          <div className="relative lg:pl-8">
            <div className="absolute -inset-4 rounded-[2rem] bg-gradient-to-br from-primary/5 to-secondary/5 blur-2xl" />
            <div className="relative">
              <HeroLoginCard />
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
