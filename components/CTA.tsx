"use client";

import { useLanguage } from "./LanguageProvider";

export default function CTA() {
  const { t } = useLanguage();

  return (
    <section id="cta" className="py-20 sm:py-24 lg:py-32 relative overflow-hidden">
      <div className="absolute inset-0 bg-gradient-to-br from-[#1e3a8a] via-navy to-[#0b1120]" />
      <div className="absolute inset-0 bg-gradient-to-tr from-primary/25 via-transparent to-secondary/20" />
      <div className="absolute top-0 left-1/4 w-[600px] h-[600px] rounded-full bg-gradient-to-br from-primary/30 to-transparent blur-3xl" />
      <div className="absolute bottom-0 right-1/4 w-[500px] h-[500px] rounded-full bg-gradient-to-tl from-secondary/25 to-transparent blur-3xl" />
      <div className="absolute inset-0 dot-grid-light opacity-20 [mask-image:radial-gradient(ellipse_60%_60%_at_50%_50%,black,transparent)]" />

      <div className="relative mx-auto max-w-4xl px-4 sm:px-6 lg:px-8 text-center">
        <div className="inline-flex items-center rounded-full bg-white/10 border border-white/10 px-4 py-2 mb-8">
          <span className="mr-2 h-2 w-2 rounded-full bg-secondary animate-pulse-soft" />
          <span className="text-sm font-medium text-secondary">Get Started</span>
        </div>
        <h2 className="text-3xl sm:text-4xl lg:text-5xl font-bold text-white tracking-tight mb-6">
          {t.cta.title}
        </h2>
        <p className="text-lg text-slate-300 leading-relaxed mb-10 max-w-2xl mx-auto">
          {t.cta.subtitle}
        </p>
        <a
          href="/register"
          className="inline-flex items-center justify-center rounded-xl bg-gradient-to-r from-primary to-primary-light px-10 py-4 text-lg font-semibold text-white hover:from-primary-dark hover:to-primary transition-all duration-200 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-white active:scale-[0.98] shadow-lg shadow-primary/30"
        >
          {t.cta.button}
          <svg className="ml-2 h-5 w-5" fill="none" viewBox="0 0 24 24" strokeWidth={2} stroke="currentColor">
            <path strokeLinecap="round" strokeLinejoin="round" d="M13.5 4.5L21 12m0 0l-7.5 7.5M21 12H3" />
          </svg>
        </a>
      </div>
    </section>
  );
}
