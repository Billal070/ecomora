"use client";

import { useLanguage } from "./LanguageProvider";

export default function About() {
  const { t } = useLanguage();

  return (
    <section id="about" className="py-16 sm:py-20 lg:py-28 bg-surface relative overflow-hidden">
      <div className="absolute top-1/2 left-0 w-[400px] h-[400px] rounded-full bg-gradient-to-r from-pale/50 to-transparent blur-3xl -translate-y-1/2" />

      <div className="relative mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <div className="grid lg:grid-cols-2 gap-12 lg:gap-16 items-center">
          <div>
            <p className="text-sm font-semibold text-primary uppercase tracking-wider mb-3">
              {t.about.eyebrow}
            </p>
            <h2 className="text-3xl sm:text-4xl font-bold text-navy tracking-tight mb-6">
              {t.about.title}
            </h2>
            <p className="text-lg text-slate leading-relaxed mb-8">
              {t.about.description}
            </p>
            <div className="space-y-4">
              {t.about.points.map((point, i) => (
                <div key={i} className="flex items-center gap-3">
                  <div className="flex h-6 w-6 items-center justify-center rounded-full bg-accent/10">
                    <svg className="h-3.5 w-3.5 text-accent" fill="none" viewBox="0 0 24 24" strokeWidth={2.5} stroke="currentColor">
                      <path strokeLinecap="round" strokeLinejoin="round" d="M4.5 12.75l6 6 9-13.5" />
                    </svg>
                  </div>
                  <span className="text-base font-medium text-navy">{point}</span>
                </div>
              ))}
            </div>
          </div>

          <div className="relative">
            <div className="absolute -inset-4 rounded-3xl bg-gradient-to-br from-primary/5 to-secondary/5 blur-2xl" />
            <div className="relative rounded-2xl border border-line bg-gradient-to-br from-pale/50 to-surface p-8 shadow-card">
              <div className="grid grid-cols-2 gap-4">
                <div className="rounded-xl bg-surface border border-line p-4 shadow-card">
                  <div className="h-10 w-10 rounded-lg bg-gradient-to-br from-primary/15 to-primary/5 flex items-center justify-center mb-3">
                    <svg className="h-5 w-5 text-primary" fill="none" viewBox="0 0 24 24" strokeWidth={1.5} stroke="currentColor">
                      <path strokeLinecap="round" strokeLinejoin="round" d="M2.25 18L9 11.25l4.306 4.307a11.95 11.95 0 015.814-5.519l2.74-1.22m0 0l-5.94-2.28m5.94 2.28l-2.28 5.941" />
                    </svg>
                  </div>
                  <div className="h-2.5 w-3/4 rounded-full bg-line mb-2" />
                  <div className="h-2 w-1/2 rounded-full bg-line" />
                </div>
                <div className="rounded-xl bg-surface border border-line p-4 shadow-card">
                  <div className="h-10 w-10 rounded-lg bg-gradient-to-br from-accent/15 to-accent/5 flex items-center justify-center mb-3">
                    <svg className="h-5 w-5 text-accent" fill="none" viewBox="0 0 24 24" strokeWidth={1.5} stroke="currentColor">
                      <path strokeLinecap="round" strokeLinejoin="round" d="M12 21a9.004 9.004 0 008.716-6.747M12 21a9.004 9.004 0 01-8.716-6.747M12 21c2.485 0 4.5-4.03 4.5-9S14.485 3 12 3m0 18c-2.485 0-4.5-4.03-4.5-9S9.515 3 12 3m0 0a8.997 8.997 0 017.843 4.582M12 3a8.997 8.997 0 00-7.843 4.582m15.686 0A11.953 11.953 0 0112 10.5c-2.998 0-5.74-1.1-7.843-2.918m15.686 0A8.959 8.959 0 0121 12c0 .778-.099 1.533-.284 2.253m0 0A17.919 17.919 0 0112 16.5c-3.162 0-6.133-.815-8.716-2.247m0 0A9.015 9.015 0 013 12c0-1.605.42-3.113 1.157-4.418" />
                    </svg>
                  </div>
                  <div className="h-2.5 w-3/4 rounded-full bg-line mb-2" />
                  <div className="h-2 w-1/2 rounded-full bg-line" />
                </div>
                <div className="rounded-xl bg-surface border border-line p-4 shadow-card">
                  <div className="h-10 w-10 rounded-lg bg-gradient-to-br from-secondary/15 to-secondary/5 flex items-center justify-center mb-3">
                    <svg className="h-5 w-5 text-secondary" fill="none" viewBox="0 0 24 24" strokeWidth={1.5} stroke="currentColor">
                      <path strokeLinecap="round" strokeLinejoin="round" d="M3.75 6A2.25 2.25 0 016 3.75h2.25A2.25 2.25 0 0110.5 6v2.25a2.25 2.25 0 01-2.25 2.25H6a2.25 2.25 0 01-2.25-2.25V6zM3.75 15.75A2.25 2.25 0 016 13.5h2.25a2.25 2.25 0 012.25 2.25V18a2.25 2.25 0 01-2.25 2.25H6A2.25 2.25 0 013.75 18v-2.25zM13.5 6a2.25 2.25 0 012.25-2.25H18A2.25 2.25 0 0120.25 6v2.25A2.25 2.25 0 0118 10.5h-2.25a2.25 2.25 0 01-2.25-2.25V6zM13.5 15.75a2.25 2.25 0 012.25-2.25H18a2.25 2.25 0 012.25 2.25V18A2.25 2.25 0 0118 20.25h-2.25A2.25 2.25 0 0113.5 18v-2.25z" />
                    </svg>
                  </div>
                  <div className="h-2.5 w-3/4 rounded-full bg-line mb-2" />
                  <div className="h-2 w-1/2 rounded-full bg-line" />
                </div>
                <div className="rounded-xl bg-surface border border-line p-4 shadow-card">
                  <div className="h-10 w-10 rounded-lg bg-gradient-to-br from-primary/15 to-primary/5 flex items-center justify-center mb-3">
                    <svg className="h-5 w-5 text-primary" fill="none" viewBox="0 0 24 24" strokeWidth={1.5} stroke="currentColor">
                      <path strokeLinecap="round" strokeLinejoin="round" d="M11.25 11.25l.041-.02a.75.75 0 011.063.852l-.708 2.836a.75.75 0 001.063.853l.041-.021M21 12a9 9 0 11-18 0 9 9 0 0118 0zm-9-3.75h.008v.008H12V8.25z" />
                    </svg>
                  </div>
                  <div className="h-2.5 w-3/4 rounded-full bg-line mb-2" />
                  <div className="h-2 w-1/2 rounded-full bg-line" />
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
