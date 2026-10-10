"use client";

import { useState } from "react";
import { useLanguage } from "@/components/LanguageProvider";
import { PageHeader } from "@/components/panel/ui";

export default function SupportPage() {
  const { t } = useLanguage();
  const s = t.panel.support;
  const [open, setOpen] = useState<number | null>(0);

  return (
    <div>
      <PageHeader eyebrow={s.eyebrow} title={s.title} subtitle={s.subtitle} />

      <div className="space-y-3 mb-6">
        {s.items.map((item, i) => {
          const isOpen = open === i;
          return (
            <div
              key={i}
              className={`rounded-2xl border bg-white/90 overflow-hidden backdrop-blur-sm transition-all ${
                isOpen ? "border-primary/25 shadow-card-hover" : "border-white shadow-card"
              }`}
            >
              <button
                type="button"
                onClick={() => setOpen(isOpen ? null : i)}
                aria-expanded={isOpen}
                className="flex w-full items-center justify-between gap-4 px-5 sm:px-6 py-4 text-left focus-visible:outline-2 focus-visible:outline-primary"
              >
                <span className="text-[15px] font-bold text-navy">{item.question}</span>
                <span
                  className={`flex h-8 w-8 shrink-0 items-center justify-center rounded-full transition-all ${
                    isOpen ? "bg-primary text-white" : "bg-pale text-slate"
                  }`}
                >
                  <svg
                    className={`h-4 w-4 transition-transform duration-200 ${isOpen ? "rotate-180" : ""}`}
                    fill="none"
                    viewBox="0 0 24 24"
                    strokeWidth={2}
                    stroke="currentColor"
                  >
                    <path strokeLinecap="round" strokeLinejoin="round" d="M19.5 8.25l-7.5 7.5-7.5-7.5" />
                  </svg>
                </span>
              </button>
              <div className={`overflow-hidden transition-all duration-300 ${isOpen ? "max-h-64 opacity-100" : "max-h-0 opacity-0"}`}>
                <p className="px-5 sm:px-6 pb-5 text-sm text-slate leading-relaxed">{item.answer}</p>
              </div>
            </div>
          );
        })}
      </div>

      <div className="relative overflow-hidden rounded-[1.75rem] bg-gradient-to-br from-navy via-[#16233f] to-[#1e3a8a] shadow-panel p-6 sm:p-8">
        <div className="absolute -top-14 -right-14 h-48 w-48 rounded-full bg-gradient-to-bl from-primary/40 to-transparent blur-3xl" />
        <div className="relative">
          <div className="flex h-12 w-12 items-center justify-center rounded-2xl bg-white/15 text-white mb-4">
            <svg className="h-6 w-6" fill="none" viewBox="0 0 24 24" strokeWidth={1.5} stroke="currentColor">
              <path strokeLinecap="round" strokeLinejoin="round" d="M8.625 12a.375.375 0 11-.75 0 .375.375 0 01.75 0zm0 0H8.25m4.125 0a.375.375 0 11-.75 0 .375.375 0 01.75 0zm0 0H12m4.125 0a.375.375 0 11-.75 0 .375.375 0 01.75 0zm0 0h-.375M21 12c0 4.556-4.03 8.25-9 8.25a9.764 9.764 0 01-2.555-.337A5.972 5.972 0 015.41 20.97a5.969 5.969 0 01-.474-.065 4.48 4.48 0 00.978-2.025c.09-.457-.133-.901-.467-1.226C3.93 16.178 3 14.189 3 12c0-4.556 4.03-8.25 9-8.25s9 3.694 9 8.25z" />
            </svg>
          </div>
          <h2 className="text-lg font-bold text-white mb-1">{s.contactTitle}</h2>
          <p className="text-sm text-slate-300 leading-relaxed">{s.contactDesc}</p>
        </div>
      </div>
    </div>
  );
}
