"use client";

import { useLanguage } from "./LanguageProvider";

export default function CTA() {
  const { t } = useLanguage();

  return (
    <section id="cta" className="py-16 sm:py-20 lg:py-28 bg-navy">
      <div className="mx-auto max-w-4xl px-4 sm:px-6 lg:px-8 text-center">
        <h2 className="text-3xl sm:text-4xl lg:text-5xl font-bold text-white tracking-tight mb-6">
          {t.cta.title}
        </h2>
        <p className="text-lg text-slate-300 leading-relaxed mb-10 max-w-2xl mx-auto">
          {t.cta.subtitle}
        </p>
        <a
          href="#"
          className="inline-flex items-center justify-center rounded-lg bg-primary px-10 py-4 text-lg font-semibold text-white hover:bg-primary-dark transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-white"
        >
          {t.cta.button}
        </a>
      </div>
    </section>
  );
}
