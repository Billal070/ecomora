"use client";

import { useLanguage } from "@/components/LanguageProvider";
import { PageHeader } from "@/components/panel/ui";

export default function BankAccountPage() {
  const { t } = useLanguage();
  const b = t.panel.bank;

  const fields = [
    { id: "bank-name", label: b.bankName },
    { id: "account-name", label: b.accountName },
    { id: "account-number", label: b.accountNumber },
    { id: "branch", label: b.branch },
  ];

  return (
    <div>
      <PageHeader eyebrow={b.eyebrow} title={b.title} subtitle={b.subtitle} />

      <div className="rounded-2xl border border-yellow-500/30 bg-yellow-500/[0.07] px-5 py-4 mb-5 flex gap-3">
        <svg className="h-5 w-5 shrink-0 text-yellow-600 mt-0.5" fill="none" viewBox="0 0 24 24" strokeWidth={1.5} stroke="currentColor">
          <path strokeLinecap="round" strokeLinejoin="round" d="M12 9v3.75m-9.303 3.376c-.866 1.5.217 3.374 1.948 3.374h14.71c1.73 0 2.813-1.874 1.948-3.374L13.949 3.378c-.866-1.5-3.032-1.5-3.898 0L2.697 16.126zM12 15.75h.007v.008H12v-.008z" />
        </svg>
        <div>
          <p className="text-sm font-bold text-navy mb-0.5">{b.notEnabled}</p>
          <p className="text-sm text-slate leading-relaxed">{b.notEnabledDesc}</p>
        </div>
      </div>

      <fieldset
        disabled
        aria-disabled="true"
        className="rounded-[1.75rem] border border-white bg-white/70 shadow-card-elevated p-6 sm:p-8 backdrop-blur-sm relative overflow-hidden opacity-80"
      >
        <div className="absolute inset-x-10 top-0 h-px bg-gradient-to-r from-transparent via-primary/30 to-transparent" />
        <div className="grid sm:grid-cols-2 gap-5">
          {fields.map((field) => (
            <div key={field.id} className={field.id === "branch" ? "sm:col-span-2" : ""}>
              <label htmlFor={field.id} className="form-label">
                {field.label}
              </label>
              <input id={field.id} type="text" className="form-input" placeholder="—" tabIndex={-1} />
            </div>
          ))}
        </div>
        <button type="button" className="btn-gradient w-full mt-6 opacity-60" tabIndex={-1}>
          {b.save}
        </button>
      </fieldset>
    </div>
  );
}
