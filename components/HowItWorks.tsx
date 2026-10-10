"use client";

import { useLanguage } from "./LanguageProvider";

export default function HowItWorks() {
  const { t } = useLanguage();

  const icons = [
    <svg key="account" className="h-7 w-7" fill="none" viewBox="0 0 24 24" strokeWidth={1.5} stroke="currentColor">
      <path strokeLinecap="round" strokeLinejoin="round" d="M15.75 6a3.75 3.75 0 11-7.5 0 3.75 3.75 0 017.5 0zM4.501 20.118a7.5 7.5 0 0114.998 0A17.933 17.933 0 0112 21.75c-2.676 0-5.216-.584-7.499-1.632z" />
    </svg>,
    <svg key="explore" className="h-7 w-7" fill="none" viewBox="0 0 24 24" strokeWidth={1.5} stroke="currentColor">
      <path strokeLinecap="round" strokeLinejoin="round" d="M21 21l-5.197-5.197m0 0A7.5 7.5 0 105.196 5.196a7.5 7.5 0 0010.607 10.607z" />
    </svg>,
    <svg key="decide" className="h-7 w-7" fill="none" viewBox="0 0 24 24" strokeWidth={1.5} stroke="currentColor">
      <path strokeLinecap="round" strokeLinejoin="round" d="M9 12.75L11.25 15 15 9.75M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
    </svg>,
  ];

  return (
    <section id="how-it-works" className="py-20 sm:py-24 lg:py-28 bg-gradient-to-b from-surface via-[#EFF4FF] to-[#DBEAFE]/50 relative overflow-hidden">
      <div className="absolute top-10 left-1/2 -translate-x-1/2 w-[720px] h-[320px] rounded-full bg-gradient-to-b from-primary/10 to-transparent blur-3xl" />
      <div className="absolute inset-0 dot-grid opacity-25 [mask-image:radial-gradient(ellipse_60%_50%_at_50%_30%,black,transparent)]" />

      <div className="relative mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <div className="text-center max-w-2xl mx-auto mb-14 lg:mb-16">
          <div className="section-badge mb-4 shadow-sm">{t.howItWorks.eyebrow}</div>
          <h2 className="section-heading">{t.howItWorks.title}</h2>
          <p className="section-subheading">{t.howItWorks.subtitle}</p>
        </div>

        <div className="grid md:grid-cols-3 gap-6 lg:gap-8">
          {t.howItWorks.steps.map((step, i) => (
            <div
              key={i}
              className="group relative rounded-[1.75rem] border border-white bg-white/90 shadow-card-elevated p-8 text-center backdrop-blur-sm overflow-hidden transition-all duration-300 hover:shadow-panel hover:-translate-y-1.5 hover:border-primary/20"
            >
              <div className="absolute inset-x-8 top-0 h-px bg-gradient-to-r from-transparent via-primary/50 to-transparent" />
              <div className="absolute inset-0 bg-gradient-to-b from-primary/[0.05] to-transparent opacity-0 group-hover:opacity-100 transition-opacity duration-300" />
              <div className="relative">
                <div className="mx-auto mb-6 flex h-16 w-16 items-center justify-center rounded-2xl bg-gradient-to-br from-primary to-primary-dark text-white shadow-lg shadow-primary/30">
                  {icons[i]}
                </div>
                <div className="inline-flex items-center rounded-full bg-primary/10 px-3 py-1 text-xs font-bold tracking-wider text-primary mb-4">
                  STEP {String(i + 1).padStart(2, "0")}
                </div>
                <h3 className="text-xl font-bold text-navy mb-3">{step.title}</h3>
                <p className="text-slate leading-relaxed">{step.description}</p>
              </div>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}
