"use client";

import { useLanguage } from "./LanguageProvider";

export default function About() {
  const { t } = useLanguage();

  return (
    <section id="about" className="py-16 sm:py-20 lg:py-28 bg-surface">
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <div className="max-w-3xl mx-auto text-center">
          <p className="text-sm font-semibold text-primary uppercase tracking-wider mb-3">
            {t.about.eyebrow}
          </p>
          <h2 className="text-3xl sm:text-4xl font-bold text-navy tracking-tight mb-6">
            {t.about.title}
          </h2>
          <p className="text-lg text-slate leading-relaxed mb-10">
            {t.about.description}
          </p>
          <div className="flex flex-col sm:flex-row items-center justify-center gap-4 sm:gap-8">
            {t.about.points.map((point, i) => (
              <div key={i} className="flex items-center gap-2">
                <svg className="h-5 w-5 text-accent flex-shrink-0" fill="none" viewBox="0 0 24 24" strokeWidth={2} stroke="currentColor">
                  <path strokeLinecap="round" strokeLinejoin="round" d="M4.5 12.75l6 6 9-13.5" />
                </svg>
                <span className="text-sm font-medium text-navy">{point}</span>
              </div>
            ))}
          </div>
        </div>
      </div>
    </section>
  );
}
