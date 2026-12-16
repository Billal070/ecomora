"use client";

import { useCallback, useEffect, useMemo, useState } from "react";
import { useLanguage } from "@/components/LanguageProvider";
import { PageHeader, DataError } from "@/components/panel/ui";
import { useToast } from "@/components/panel/Toast";
import { createClient, isSupabaseConfigured } from "@/lib/supabase/client";
import {
  fetchDepositMethods,
  fetchMyDepositRequests,
  formatUSDT,
  requestDeposit,
  toNumber,
  type DepositMethodRow,
  type DepositRequestRow,
} from "@/lib/supabase/queries";

const STATUS_STYLE: Record<string, string> = {
  pending: "bg-amber-500/10 text-amber-600",
  approved: "bg-accent/10 text-accent",
  rejected: "bg-red-500/10 text-red-500",
};

function shortHash(value: string | null): string {
  if (!value) return "—";
  return value.length > 16 ? `${value.slice(0, 8)}…${value.slice(-6)}` : value;
}

function formatDate(value: string): string {
  return new Date(value).toLocaleString(undefined, {
    month: "short",
    day: "numeric",
    hour: "2-digit",
    minute: "2-digit",
  });
}

export default function RechargePage() {
  const { t } = useLanguage();
  const { push } = useToast();
  const r = t.panel.recharge;

  const [methods, setMethods] = useState<DepositMethodRow[] | null>(null);
  const [history, setHistory] = useState<DepositRequestRow[] | null>(null);
  const [failed, setFailed] = useState(false);

  const [selectedId, setSelectedId] = useState<string | null>(null);
  const [destinationType, setDestinationType] = useState<"binance_id" | "binance_email">("binance_id");
  const [amount, setAmount] = useState("");
  const [txHash, setTxHash] = useState("");
  const [submitting, setSubmitting] = useState(false);
  const [formError, setFormError] = useState<string | null>(null);

  const selected = useMemo(
    () => (methods ?? []).find((method) => method.id === selectedId) ?? null,
    [methods, selectedId]
  );

  // A Binance method can be funded through its ID or its email. Both are
  // shown; the customer picks which one they are using for this transfer.
  const binanceDestinations = useMemo(() => {
    if (!selected || selected.method_type !== "binance") return [];
    const list: { key: "binance_id" | "binance_email"; label: string; value: string }[] = [];
    if (selected.binance_id) {
      list.push({ key: "binance_id", label: r.binanceIdLabel, value: selected.binance_id });
    }
    if (selected.binance_email) {
      list.push({ key: "binance_email", label: r.binanceEmailLabel, value: selected.binance_email });
    }
    return list;
  }, [selected, r.binanceIdLabel, r.binanceEmailLabel]);

  const activeDestination =
    binanceDestinations.find((item) => item.key === destinationType) ?? binanceDestinations[0] ?? null;

  function chooseMethod(method: DepositMethodRow) {
    setSelectedId(method.id);
    setFormError(null);
    if (method.method_type === "binance") {
      setDestinationType(method.binance_id ? "binance_id" : "binance_email");
    }
  }

  const loadHistory = useCallback(async () => {
    const rows = await fetchMyDepositRequests(createClient());
    setHistory(rows);
  }, []);

  useEffect(() => {
    let cancelled = false;
    (async () => {
      try {
        if (!isSupabaseConfigured()) {
          setMethods([]);
          setHistory([]);
          return;
        }
        const supabase = createClient();
        const [methodRows, historyRows] = await Promise.all([
          fetchDepositMethods(supabase),
          fetchMyDepositRequests(supabase),
        ]);
        if (cancelled) return;
        setMethods(methodRows);
        setHistory(historyRows);
        setSelectedId((current) => current ?? methodRows[0]?.id ?? null);
      } catch {
        if (!cancelled) {
          setMethods([]);
          setHistory([]);
          setFailed(true);
        }
      }
    })();
    return () => {
      cancelled = true;
    };
  }, []);

  async function copyAddress(address: string) {
    try {
      await navigator.clipboard.writeText(address);
      push(r.copied, "success");
    } catch {
      push(r.copyFailed, "error");
    }
  }

  function errorMessage(raw: string): string {
    if (raw.includes("duplicate_tx_hash")) return r.txDuplicate;
    if (raw.includes("too_many_pending")) return r.tooManyPending;
    if (raw.includes("rate_limited")) return r.rateLimited;
    if (raw.includes("amount_below_min")) return r.amountBelowMin;
    if (raw.includes("amount_above_max")) return r.amountAboveMax;
    if (raw.includes("invalid_tx_hash") || raw.includes("tx_hash_required")) return r.txInvalid;
    if (raw.includes("invalid_amount")) return r.amountInvalid;
    if (raw.includes("destination_required")) return r.destinationRequired;
    if (raw.includes("destination_unavailable")) return r.destinationUnavailable;
    if (raw.includes("invalid_destination")) return r.destinationInvalid;
    if (raw.includes("method_unavailable")) return r.methodUnavailable;
    return r.submitFailed;
  }

  async function handleSubmit() {
    setFormError(null);

    if (!isSupabaseConfigured()) {
      push(r.submitPending, "info");
      return;
    }
    if (!selected) {
      setFormError(r.methodUnavailable);
      return;
    }
    const parsed = Number(amount);
    if (!Number.isFinite(parsed) || parsed <= 0) {
      setFormError(r.amountInvalid);
      return;
    }
    if (!txHash.trim()) {
      setFormError(r.txInvalid);
      return;
    }

    setSubmitting(true);
    try {
      await requestDeposit(createClient(), {
        methodId: selected.id,
        amount: parsed,
        txHash,
        destinationType:
          selected.method_type === "binance" ? (activeDestination?.key ?? null) : null,
      });
      setAmount("");
      setTxHash("");
      push(r.submitted, "success");
      await loadHistory();
    } catch (e) {
      const raw = String((e as { message?: string } | null)?.message ?? "");
      setFormError(errorMessage(raw));
    } finally {
      setSubmitting(false);
    }
  }

  const minLabel = selected ? formatUSDT(toNumber(selected.min_amount)) : "";
  const maxLabel =
    selected && selected.max_amount !== null ? formatUSDT(toNumber(selected.max_amount)) : null;

  const steps = [r.step1, r.step2, r.step3, r.step4];

  return (
    <div>
      <PageHeader eyebrow={r.eyebrow} title={r.title} subtitle={r.subtitle} />

      {failed ? <DataError /> : null}

      {/* Deposit form */}
      <div className="rounded-[1.75rem] border border-white bg-white/90 shadow-card-elevated p-5 sm:p-6 backdrop-blur-sm relative overflow-hidden mb-4">
        <div className="absolute inset-x-10 top-0 h-px bg-gradient-to-r from-transparent via-primary/40 to-transparent" />

        <h2 className="text-base font-bold text-navy mb-4">{r.chooseMethod}</h2>

        {methods === null ? (
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 mb-6" aria-hidden="true">
            {[0, 1].map((i) => (
              <div key={i} className="h-24 rounded-2xl bg-pale animate-pulse-soft" />
            ))}
          </div>
        ) : methods.length === 0 ? (
          <div className="rounded-2xl border border-dashed border-line bg-pale/60 p-6 text-center mb-2">
            <span className="mx-auto mb-3 flex h-12 w-12 items-center justify-center rounded-2xl bg-primary/10 text-primary">
              <svg className="h-6 w-6" fill="none" viewBox="0 0 24 24" strokeWidth={1.6} stroke="currentColor">
                <path
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  d="M21 12a2.25 2.25 0 00-2.25-2.25H15a3 3 0 11-6 0H5.25A2.25 2.25 0 003 12m18 0v6a2.25 2.25 0 01-2.25 2.25H5.25A2.25 2.25 0 013 18v-6m18 0V9M3 12V9m18 0a2.25 2.25 0 00-2.25-2.25H5.25A2.25 2.25 0 003 9m18 0V6a2.25 2.25 0 00-2.25-2.25H5.25A2.25 2.25 0 003 6v3"
                />
              </svg>
            </span>
            <p className="text-sm font-bold text-navy">{r.noMethodsTitle}</p>
            <p className="mt-1 text-xs text-slate">{r.noMethodsDesc}</p>
          </div>
        ) : (
          <>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 mb-5" role="radiogroup" aria-label={r.chooseMethod}>
              {methods.map((method) => {
                const active = method.id === selectedId;
                return (
                  <button
                    key={method.id}
                    type="button"
                    role="radio"
                    aria-checked={active}
                    onClick={() => chooseMethod(method)}
                    className={`relative overflow-hidden rounded-2xl border p-4 text-left transition-all ${
                      active
                        ? "border-primary bg-primary/[0.06] shadow-card"
                        : "border-line/70 bg-surface hover:border-primary/30"
                    }`}
                  >
                    <div className="flex items-start justify-between gap-2">
                      <div className="flex items-center gap-3">
                        <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-gradient-to-br from-primary to-primary-dark text-white text-sm font-extrabold shadow-md shadow-primary/25">
                          {method.asset.slice(0, 1)}
                        </span>
                        <div className="min-w-0">
                          <p className="truncate text-sm font-bold text-navy">{method.label}</p>
                          <p className="text-[11px] text-slate">
                            {method.asset} · {method.network}
                          </p>
                        </div>
                      </div>
                      <span
                        className={`mt-0.5 flex h-5 w-5 shrink-0 items-center justify-center rounded-full border-2 ${
                          active ? "border-primary bg-primary text-white" : "border-line text-transparent"
                        }`}
                        aria-hidden="true"
                      >
                        <svg className="h-3 w-3" fill="none" viewBox="0 0 24 24" strokeWidth={3} stroke="currentColor">
                          <path strokeLinecap="round" strokeLinejoin="round" d="M4.5 12.75l6 6 9-13.5" />
                        </svg>
                      </span>
                    </div>
                    <p className="mt-2 text-[11px] font-semibold text-slate">
                      {maxLabel
                        ? r.minMax.replace("{min}", minLabel).replace("{max}", maxLabel)
                        : r.minOnly.replace("{min}", minLabel)}
                    </p>
                  </button>
                );
              })}
            </div>

            {selected ? (
              <>
                {selected.method_type === "binance" ? (
                  <>
                    <h2 className="text-base font-bold text-navy mb-3">{r.binanceTitle}</h2>
                    <div
                      className="mb-3 grid grid-cols-1 gap-2 sm:grid-cols-2"
                      role="radiogroup"
                      aria-label={r.binanceTitle}
                    >
                      {binanceDestinations.map((destination) => {
                        const active = activeDestination?.key === destination.key;
                        return (
                          <button
                            key={destination.key}
                            type="button"
                            role="radio"
                            aria-checked={active}
                            onClick={() => {
                              setDestinationType(destination.key);
                              setFormError(null);
                            }}
                            className={`rounded-2xl border p-3 text-left transition-all ${
                              active
                                ? "border-primary bg-primary/[0.06] shadow-card"
                                : "border-line/70 bg-surface hover:border-primary/30"
                            }`}
                          >
                            <span className="block text-[10px] font-bold uppercase tracking-wider text-slate">
                              {destination.label}
                            </span>
                            <span className="mt-0.5 block break-all font-mono text-sm font-bold text-navy">
                              {destination.value}
                            </span>
                          </button>
                        );
                      })}
                    </div>
                    {activeDestination ? (
                      <div className="rounded-2xl border border-primary/20 bg-pale/60 p-4 mb-2">
                        <div className="flex items-start justify-between gap-3">
                          <div className="min-w-0">
                            <p className="text-[10px] font-bold uppercase tracking-wider text-slate">
                              {activeDestination.label}
                            </p>
                            <p className="break-all font-mono text-sm font-bold text-navy">
                              {activeDestination.value}
                            </p>
                          </div>
                          <button
                            type="button"
                            onClick={() => copyAddress(activeDestination.value)}
                            className="shrink-0 rounded-lg bg-primary/10 px-2.5 py-1.5 text-[11px] font-bold text-primary transition-colors hover:bg-primary/15"
                          >
                            {r.copyAddress}
                          </button>
                        </div>
                      </div>
                    ) : null}
                    <p className="mb-5 rounded-xl border border-amber-500/30 bg-amber-500/[0.08] px-3.5 py-2.5 text-xs font-medium leading-relaxed text-amber-700">
                      {r.binanceWarning.replace("{asset}", selected.asset)}
                    </p>
                  </>
                ) : (
                  <>
                    <h2 className="text-base font-bold text-navy mb-3">{r.addressTitle}</h2>
                    <div className="rounded-2xl border border-primary/20 bg-pale/60 p-4 mb-2">
                      <div className="flex items-start justify-between gap-3">
                        <p className="break-all font-mono text-sm font-bold text-navy">{selected.address}</p>
                        <button
                          type="button"
                          onClick={() => copyAddress(selected.address)}
                          className="shrink-0 rounded-lg bg-primary/10 px-2.5 py-1.5 text-[11px] font-bold text-primary transition-colors hover:bg-primary/15"
                        >
                          {r.copyAddress}
                        </button>
                      </div>
                    </div>
                    <p className="mb-5 rounded-xl border border-amber-500/30 bg-amber-500/[0.08] px-3.5 py-2.5 text-xs font-medium leading-relaxed text-amber-700">
                      {r.networkWarning.replace("{asset}", selected.asset).replace("{network}", selected.network)}
                    </p>
                  </>
                )}
                {selected.instructions ? (
                  <p className="mb-5 text-xs leading-relaxed text-slate">{selected.instructions}</p>
                ) : null}

                <label htmlFor="recharge-amount" className="form-label">
                  {r.amount}
                </label>
                <input
                  id="recharge-amount"
                  type="number"
                  min="0"
                  step="0.01"
                  inputMode="decimal"
                  value={amount}
                  onChange={(e) => setAmount(e.target.value)}
                  placeholder={r.amountPlaceholder}
                  className="form-input mb-4"
                />

                <label htmlFor="recharge-tx" className="form-label">
                  {r.txTitle}
                </label>
                <input
                  id="recharge-tx"
                  type="text"
                  value={txHash}
                  onChange={(e) => setTxHash(e.target.value)}
                  placeholder={r.txPlaceholder}
                  autoComplete="off"
                  spellCheck={false}
                  className="form-input font-mono text-sm"
                />
                <p className="mt-1.5 mb-5 text-[11px] text-slate">{r.txHint}</p>

                {formError ? (
                  <p
                    role="alert"
                    className="mb-3 rounded-xl border border-red-500/30 bg-red-500/[0.06] px-3.5 py-2.5 text-sm font-medium text-red-600"
                  >
                    {formError}
                  </p>
                ) : null}

                <button
                  type="button"
                  onClick={handleSubmit}
                  disabled={submitting}
                  className="btn-gradient w-full disabled:cursor-wait disabled:opacity-70"
                >
                  {submitting ? r.submitting : r.submit}
                </button>
              </>
            ) : null}
          </>
        )}
      </div>

      {/* History */}
      <div className="rounded-[1.75rem] border border-white bg-white/90 shadow-card-elevated p-5 sm:p-6 backdrop-blur-sm mb-4">
        <div className="mb-4 flex flex-wrap items-end justify-between gap-2">
          <div>
            <h2 className="text-base font-bold text-navy">{r.historyTitle}</h2>
            <p className="text-xs text-slate">{r.historyDesc}</p>
          </div>
          <div className="flex flex-wrap gap-1.5">
            {(["pending", "approved", "rejected"] as const).map((key) => (
              <span
                key={key}
                className={`rounded-full px-2.5 py-1 text-[10px] font-bold ${STATUS_STYLE[key]}`}
              >
                {key === "pending" ? r.statusPending : key === "approved" ? r.statusApproved : r.statusRejected}
              </span>
            ))}
          </div>
        </div>

        {history === null ? (
          <div className="space-y-2" aria-hidden="true">
            {[0, 1, 2].map((i) => (
              <div key={i} className="h-14 rounded-xl bg-pale animate-pulse-soft" />
            ))}
          </div>
        ) : history.length === 0 ? (
          <p className="rounded-xl bg-pale/60 px-3.5 py-4 text-center text-xs text-slate">
            {r.historyEmpty}
          </p>
        ) : (
          <ul className="space-y-2">
            {history.map((row) => (
              <li
                key={row.id}
                className="rounded-2xl border border-line/60 bg-white px-3.5 py-3"
              >
                <div className="flex flex-wrap items-start justify-between gap-2">
                  <div className="min-w-0">
                    <p className="text-sm font-bold text-navy">
                      {formatUSDT(toNumber(row.amount))}{" "}
                      <span className="text-[11px] font-semibold text-slate">
                        {row.asset} · {row.network}
                      </span>
                    </p>
                    <p className="truncate font-mono text-[11px] text-slate/90">
                      tx {shortHash(row.tx_hash)}
                    </p>
                    {row.destination_value ? (
                      <p className="truncate text-[11px] text-slate/90">
                        {row.destination_type === "binance_id"
                          ? r.binanceIdLabel
                          : row.destination_type === "binance_email"
                            ? r.binanceEmailLabel
                            : r.addressTitle}
                        : {row.destination_value}
                      </p>
                    ) : null}
                    <p className="text-[10px] text-slate/80">{formatDate(row.created_at)}</p>
                    {row.admin_note ? (
                      <p className="mt-1 text-[11px] italic text-slate">
                        {r.noteLabel}: {row.admin_note}
                      </p>
                    ) : null}
                  </div>
                  <span
                    className={`shrink-0 rounded-full px-2.5 py-1 text-[10px] font-bold capitalize ${
                      STATUS_STYLE[row.status] ?? "bg-slate/10 text-slate"
                    }`}
                  >
                    {row.status === "pending"
                      ? r.statusPending
                      : row.status === "approved"
                        ? r.statusApproved
                        : r.statusRejected}
                  </span>
                </div>
              </li>
            ))}
          </ul>
        )}
      </div>

      {/* How it works */}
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
    </div>
  );
}
