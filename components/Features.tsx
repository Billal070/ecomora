"use client";

import { useLanguage } from "./LanguageProvider";

export default function Features() {
  const { t } = useLanguage();

  const icons = [
    <svg key="shield" className="h-6 w-6" fill="none" viewBox="0 0 24 24" strokeWidth={1.5} stroke="currentColor">
      <path strokeLinecap="round" strokeLinejoin="round" d="M9 12.75L11.25 15 15 9.75m-3-7.036A11.959 11.959 0 013.598 6 11.99 11.99 0 003 9.749c0 5.592 3.824 10.29 9 11.623 5.176-1.332 9-6.03 9-11.622 0-1.31-.21-2.571-.598-3.751h-.152c-3.196 0-6.1-1.248-8.25-3.285z" />
    </svg>,
    <svg key="receipt" className="h-6 w-6" fill="none" viewBox="0 0 24 24" strokeWidth={1.5} stroke="currentColor">
      <path strokeLinecap="round" strokeLinejoin="round" d="M11.35 3.836c-.065.21-.1.433-.1.664 0 .414.336.75.75.75h4.5a.75.75 0 00.75-.75 2.25 2.25 0 00-.1-.664m-5.8 0A2.251 2.251 0 0113.5 2.25H15c1.012 0 1.867.668 2.15 1.586m-5.8 0c-.376.023-.75.05-1.124.08C9.095 4.01 8.25 4.973 8.25 6.108V8.25m8.9-4.414c.376.023.75.05 1.124.08 1.131.094 1.976 1.057 1.976 2.192V16.5A2.25 2.25 0 0118 18.75h-2.25m-7.5-10.5H4.875c-.621 0-1.125.504-1.125 1.125v11.25c0 .621.504 1.125 1.125 1.125h9.75c.621 0 1.125-.504 1.125-1.125V18.75m-7.5-10.5h6.375c.621 0 1.125.504 1.125 1.125v9.375m-8.25-3l1.5 1.5 3-3.75" />
    </svg>,
    <svg key="headset" className="h-6 w-6" fill="none" viewBox="0 0 24 24" strokeWidth={1.5} stroke="currentColor">
      <path strokeLinecap="round" strokeLinejoin="round" d="M4 14v-2.5a8 8 0 0116 0V14" />
      <path strokeLinecap="round" strokeLinejoin="round" d="M4 14h2.5v5H5.5A1.5 1.5 0 014 17.5V14z" />
      <path strokeLinecap="round" strokeLinejoin="round" d="M20 14h-2.5v5h1a1.5 1.5 0 001.5-1.5V14z" />
      <path strokeLinecap="round" strokeLinejoin="round" d="M18.5 19a4 4 0 01-3.5 2H13" />
    </svg>,
    <svg key="chart" className="h-6 w-6" fill="none" viewBox="0 0 24 24" strokeWidth={1.5} stroke="currentColor">
      <path strokeLinecap="round" strokeLinejoin="round" d="M3 13.125C3 12.504 3.504 12 4.125 12h2.25c.621 0 1.125.504 1.125 1.125v6.75C7.5 20.496 6.996 21 6.375 21h-2.25A1.125 1.125 0 013 19.875v-6.75zM9.75 8.625c0-.621.504-1.125 1.125-1.125h2.25c.621 0 1.125.504 1.125 1.125v11.25c0 .621-.504 1.125-1.125 1.125h-2.25a1.125 1.125 0 01-1.125-1.125V8.625zM16.5 4.125c0-.621.504-1.125 1.125-1.125h2.25C20.496 3 21 3.504 21 4.125v15.75c0 .621-.504 1.125-1.125 1.125h-2.25a1.125 1.125 0 01-1.125-1.125V4.125z" />
    </svg>,
  ];

  const tileTints = [
    "from-primary to-primary-dark shadow-primary/30",
    "from-secondary to-primary shadow-secondary/30",
    "from-accent to-accent/70 shadow-accent/30",
    "from-navy to-[#334155] shadow-navy/30",
  ];

  return (
    <section id="features" className="py-20 sm:py-24 lg:py-28 bg-gradient-to-b from-[#DBEAFE]/50 via-pale to-surface relative overflow-hidden">
      <div className="absolute top-0 right-0 w-[520px] h-[520px] rounded-full bg-gradient-to-bl from-primary/15 to-transparent blur-3xl" />
      <div className="absolute bottom-0 left-0 w-[420px] h-[420px] rounded-full bg-gradient-to-tr from-secondary/15 to-transparent blur-3xl" />

      <div className="relative mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <div className="text-center max-w-2xl mx-auto mb-14 lg:mb-16">
          <div className="section-badge mb-4 shadow-sm">{t.features.eyebrow}</div>
          <h2 className="section-heading">{t.features.title}</h2>
          <p className="section-subheading">{t.features.subtitle}</p>
        </div>

        <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-6">
          {t.features.items.map((item, i) => (
            <div
              key={i}
              className="group relative rounded-[1.5rem] border border-white bg-gradient-to-b from-white to-pale/70 shadow-card-elevated p-6 backdrop-blur-sm overflow-hidden transition-all duration-300 hover:shadow-panel hover:-translate-y-1.5 hover:border-primary/20"
            >
              <div className="absolute inset-x-6 top-0 h-px bg-gradient-to-r from-transparent via-primary/40 to-transparent" />
              <div className={`flex h-12 w-12 items-center justify-center rounded-2xl bg-gradient-to-br ${tileTints[i]} text-white shadow-lg mb-5`}>
                {icons[i]}
              </div>
              <h3 className="text-lg font-bold text-navy mb-2">{item.title}</h3>
              <p className="text-sm text-slate leading-relaxed">{item.description}</p>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}
