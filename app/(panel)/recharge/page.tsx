"use client";

import { useState } from "react";
import { useLanguage } from "@/components/LanguageProvider";
import { PageHeader } from "@/components/panel/ui";
import { useToast } from "@/components/panel/Toast";
import { createClient, isSupabaseConfigured } from "@/lib/supabase/client";
import { submitDepositRequest } from "@/lib/supabase/queries";

export default function RechargePage() {
  const { t } = useLanguage();
  const { push } = useToast();
  const r = t.panel.recharge;
  const [asset, setAsset] = useState<"usdt" | "trx">("usdt");
  const [amount, setAmount] = useState("");
  const [txHash, setTxHash] = useState("");
  const [submitting, setSubmitting] = useState(false);

  async function handleSubmit() {
    if (!isSupabaseConfigured()) {
      push(r.submitPending, "info");
      return;
    }
    const parsed = Number(amount);
    if (!Number.isFinite(parsed) || parsed <= 0) {
      push(r.amountPlaceholder, "error");
      return;
    }
    setSubmitting(true);
    try {
      await submitDepositRequest(createClient(), {
        asset: asset.toUpperCase() as "USDT" | "TRX",
        amount: parsed,
        txHash,
      });
      setAmount("");
      setTxHash("");
      push(r.submitted, "success");
    } catch {
      push(r.submitFailed, "error");
    } finally {
      setSubmitting(false);
    }
  }

  const steps = [r.step1, r.step2, r.step3, r.step4];

  return (
    <div>
      <PageHeader eyebrow={r.eyebrow} title={r.title} subtitle={r.subtitle} />

      <div className="rounded-[1.75rem] border border-white bg-white/90 shadow-card-elevated p-5 sm:p-6 backdrop-blur-sm relative overflow-hidden mb-4">
        <div className="absolute inset-x-10 top-0 h-px bg-gradient-to-r from-transparent via-primary/40 to-transparent" />
        <h2 className="text-base font-bold text-navy mb-4">{r.selectAsset}</h2>
        <div className="grid grid-cols-2 gap-3 mb-6" role="radiogroup" aria-label={r.selectAsset}>
          {(
            [
              { key: "usdt", name: r.usdt, net: r.usdtNetwork, coin: "₮" },
              { key: "trx", name: r.trx, net: r.trxNetwork, coin: "T" },
            ] as const
          ).map((option) => (
            <button
              key={option.key}
              type="button"
              role="radio"
              aria-checked={asset === option.key}
              onClick={() => setAsset(option.key)}
              className={`rounded-2xl border p-4 text-left transition-all ${
                asset === option.key
                  ? "border-primary bg-primary/[0.06] shadow-card"
                  : "border-line/70 bg-surface hover:border-primary/30"
              }`}
            >
              <span className="flex h-10 w-10 items-center justify-center rounded-xl bg-gradient-to-br from-primary to-primary-dark text-white text-lg font-extrabold shadow-md shadow-primary/25 mb-3">
                {option.coin}
              </span>
              <span className="block text-base font-bold text-navy">{option.name}</span>
              <span className="block text-xs text-slate mt-0.5">{option.net}</span>
            </button>
          ))}
        </div>

        <label htmlFor="recharge-amount" className="form-label">
          {r.amount}
        </label>
        <input
          id="recharge-amount"
          type="number"
          min="0"
          inputMode="decimal"
          value={amount}
          onChange={(e) => setAmount(e.target.value)}
          placeholder={r.amountPlaceholder}
          className="form-input mb-6"
        />

        <h2 className="text-base font-bold text-navy mb-3">{r.addressTitle}</h2>
        <div className="rounded-2xl border border-dashed border-line bg-pale/60 p-5 text-center mb-6">
          <p className="font-mono text-lg font-bold text-slate/50 mb-1">— — —</p>
          <p className="text-xs text-slate leading-relaxed">{r.addressPending}</p>
        </div>

        <label htmlFor="recharge-tx" className="form-label">
          {r.txTitle}
        </label>
        <input
          id="recharge-tx"
          type="text"
          value={txHash}
          onChange={(e) => setTxHash(e.target.value)}
          placeholder={r.txPlaceholder}
          className="form-input font-mono text-sm mb-6"
        />

        <button
          type="button"
          onClick={handleSubmit}
          disabled={submitting}
          className="btn-gradient w-full disabled:cursor-wait disabled:opacity-70"
        >
          {r.submit}
        </button>
      </div>

      <div className="grid sm:grid-cols-2 gap-4">
        <div className="rounded-[1.5rem] border border-white bg-white/90 shadow-card-elevated p-6 backdrop-blur-sm">
          <h2 className="text-base font-bold text-navy mb-4">{r.howTitle}</h2>
          <ol className="space-y-3">
            {steps.map((step, i) => (
              <li key={i} className="flex gap-3">
                <span className="flex h-6 w-6 shrink-0 items-center justify-center rounded-full bg-primary/10 text-xs font-extrabold text-primary">
                  {i + 1}
                </span>
                <span className="text-sm text-slate leading-relaxed">{step}</span>
              </li>
            ))}
          </ol>
        </div>
        <div className="rounded-[1.5rem] border border-white bg-white/90 shadow-card-elevated p-6 backdrop-blur-sm">
          <h2 className="text-base font-bold text-navy mb-4">{r.statusTitle}</h2>
          <div className="flex flex-wrap gap-2">
            <span className="rounded-full bg-yellow-500/10 px-3 py-1.5 text-xs font-bold text-yellow-600">
              {r.statusPending}
            </span>
            <span className="rounded-full bg-accent/10 px-3 py-1.5 text-xs font-bold text-accent">
              {r.statusApproved}
            </span>
            <span className="rounded-full bg-red-500/10 px-3 py-1.5 text-xs font-bold text-red-500">
              {r.statusRejected}
            </span>
          </div>
        </div>
      </div>
    </div>
  );
}
