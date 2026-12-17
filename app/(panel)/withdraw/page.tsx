"use client";

import { useCallback, useEffect, useState } from "react";
import Link from "next/link";
import { useLanguage } from "@/components/LanguageProvider";
import { PageHeader, AmountSkeleton, DataError } from "@/components/panel/ui";
import { useToast } from "@/components/panel/Toast";
import { useAccountSummary } from "@/components/panel/use-account";
import { createClient, isSupabaseConfigured } from "@/lib/supabase/client";
import {
  fetchMyPayoutAccounts,
  fetchMyWithdrawalRequests,
  formatUSDT,
  submitWithdrawalRequest,
  toNumber,
  type PayoutAccountRow,
  type WithdrawalMethod,
  type WithdrawalRequest,
} from "@/lib/supabase/queries";

const MIN_WITHDRAWAL = 0.6;

const METHOD_KEYS: WithdrawalMethod[] = ["usdt_trc20", "binance_id", "binance_email"];

const METHOD_ICONS: Record<WithdrawalMethod, React.ReactNode> = {
  usdt_trc20: (
    <svg className="h-5 w-5" fill="none" viewBox="0 0 24 24" strokeWidth={1.8} stroke="currentColor">
      <path strokeLinecap="round" strokeLinejoin="round" d="M12 6v12m-3-2.818l.879.659c1.171.879 3.07.879 4.242 0 1.172-.879 1.172-2.303 0-3.182C13.536 12.219 12.768 12 12 12c-.725 0-1.45-.22-2.003-.659-1.106-.879-1.106-2.303 0-3.182s2.9-.879 4.006 0l.415.33M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
    </svg>
  ),
  binance_id: (
    <svg className="h-5 w-5" fill="none" viewBox="0 0 24 24" strokeWidth={1.8} stroke="currentColor">
      <path strokeLinecap="round" strokeLinejoin="round" d="M15 9h3.75M15 12h3.75M15 15h3.75M4.5 19.5h15a2.25 2.25 0 002.25-2.25V6.75A2.25 2.25 0 0019.5 4.5h-15a2.25 2.25 0 00-2.25 2.25v10.5A2.25 2.25 0 004.5 19.5zm6-10.125a1.875 1.875 0 11-3.75 0 1.875 1.875 0 013.75 0zm1.294 6.336a6.721 6.721 0 01-3.17.789 6.721 6.721 0 01-3.168-.789 3.376 3.376 0 016.338 0z" />
    </svg>
  ),
  binance_email: (
    <svg className="h-5 w-5" fill="none" viewBox="0 0 24 24" strokeWidth={1.8} stroke="currentColor">
      <path strokeLinecap="round" strokeLinejoin="round" d="M21.75 6.75v10.5a2.25 2.25 0 01-2.25 2.25h-15a2.25 2.25 0 01-2.25-2.25V6.75m19.5 0A2.25 2.25 0 0019.5 4.5h-15a2.25 2.25 0 00-2.25 2.25m19.5 0v.243a2.25 2.25 0 01-1.07 1.916l-7.5 4.615a2.25 2.25 0 01-2.36 0L3.32 8.91a2.25 2.25 0 01-1.07-1.916V6.75" />
    </svg>
  ),
};

const STATUS_TINT: Record<string, string> = {
  pending: "bg-yellow-500/10 text-yellow-600",
  approved: "bg-accent/10 text-accent",
  rejected: "bg-red-500/10 text-red-500",
  paid: "bg-primary/10 text-primary",
};

export default function WithdrawPage() {
  const { t } = useLanguage();
  const w = t.panel.withdraw;
  const { push } = useToast();
  const account = useAccountSummary();

  const [amount, setAmount] = useState("");
  const [method, setMethod] = useState<WithdrawalMethod>("usdt_trc20");
  const [destination, setDestination] = useState("");
  const [submitting, setSubmitting] = useState(false);
  const [formError, setFormError] = useState<string | null>(null);

  const [requests, setRequests] = useState<WithdrawalRequest[] | null>(null);
  const [requestsFailed, setRequestsFailed] = useState(false);
  const [savedAccounts, setSavedAccounts] = useState<PayoutAccountRow[]>([]);
  const [savedId, setSavedId] = useState("");

  const loadRequests = useCallback(async () => {
    try {
      if (!isSupabaseConfigured()) {
        setRequests([]);
        return;
      }
      const rows = await fetchMyWithdrawalRequests(createClient());
      setRequests(rows);
    } catch {
      setRequests([]);
      setRequestsFailed(true);
    }
  }, []);

  useEffect(() => {
    let cancelled = false;
    (async () => {
      if (!isSupabaseConfigured()) {
        if (!cancelled) setRequests([]);
        return;
      }
      try {
        const rows = await fetchMyWithdrawalRequests(createClient());
        if (!cancelled) setRequests(rows);
      } catch {
        if (!cancelled) {
          setRequests([]);
          setRequestsFailed(true);
        }
      }
    })();
    return () => {
      cancelled = true;
    };
  }, []);

  useEffect(() => {
    let cancelled = false;
    (async () => {
      if (!isSupabaseConfigured()) return;
      try {
        const rows = await fetchMyPayoutAccounts(createClient());
        if (!cancelled) setSavedAccounts(rows);
      } catch {
        // Saved accounts are a shortcut only; the form still works without them.
      }
    })();
    return () => {
      cancelled = true;
    };
  }, []);

  const pendingTotal = (requests ?? [])
    .filter((r) => r.status === "pending" || r.status === "approved")
    .reduce((acc, r) => acc + toNumber(r.amount), 0);

  const available = Math.max(0, (account.balance ?? 0) - pendingTotal);

  const methodLabel = (key: string): string =>
    (w.methods as Record<string, string>)[key] ?? key;

  const statusLabel = (key: string): string =>
    (w.status as Record<string, string>)[key] ?? key;

  // The destination field adapts to the payout method: a wallet address for
  // crypto, the Binance ID or the Binance email otherwise.
  const destinationLabel =
    method === "usdt_trc20"
      ? w.destinationAddress
      : method === "binance_id"
        ? w.destinationBinanceId
        : w.destinationBinanceEmail;

  const destinationPlaceholder =
    method === "usdt_trc20"
      ? w.addressPlaceholder
      : method === "binance_id"
        ? w.binanceIdPlaceholder
        : w.binanceEmailPlaceholder;

  function destinationProblem(value: string): string | null {
    if (method === "usdt_trc20") {
      return /^T[1-9A-HJ-NP-Za-km-z]{33}$/.test(value) ? null : w.invalidAddress;
    }
    if (method === "binance_id") {
      return /^[0-9]{5,20}$/.test(value) ? null : w.invalidBinanceId;
    }
    return /^[a-z0-9._%+-]+@[a-z0-9.-]+\.[a-z]{2,}$/i.test(value) ? null : w.invalidBinanceEmail;
  }

  const shortDestination = (value: string): string =>
    value.length > 20 ? `${value.slice(0, 8)}…${value.slice(-6)}` : value;

  function handleSavedChange(id: string) {
    setSavedId(id);
    setFormError(null);
    const account = savedAccounts.find((row) => row.id === id);
    if (account) {
      setMethod(account.method);
      setDestination(account.destination);
    } else {
      setDestination("");
    }
  }

  async function handleSubmit() {
    setFormError(null);
    const parsed = Number(amount);
    if (!Number.isFinite(parsed) || parsed < MIN_WITHDRAWAL) {
      setFormError(w.belowMin);
      return;
    }
    if (parsed > available + 1e-9) {
      setFormError(w.insufficient);
      return;
    }
    const destinationValue = destination.trim();
    const problem = destinationProblem(destinationValue);
    if (problem) {
      setFormError(problem);
      return;
    }

    setSubmitting(true);
    try {
      if (!isSupabaseConfigured()) {
        setFormError(w.submitFailed);
        return;
      }
      await submitWithdrawalRequest(createClient(), {
        amount: parsed,
        method,
        destination: destinationValue,
      });
      setAmount("");
      setDestination("");
      push(w.submitted, "success");
      await loadRequests();
    } catch (e) {
      const message = String((e as { message?: string } | null)?.message ?? "");
      if (message.includes("insufficient_balance")) {
        setFormError(w.insufficient);
      } else if (message.includes("below_minimum")) {
        setFormError(w.belowMin);
      } else if (message.includes("too_many_pending")) {
        setFormError(w.tooManyPending);
      } else if (message.includes("rate_limited")) {
        setFormError(w.rateLimited);
      } else if (message.includes("invalid_method") || message.includes("invalid_destination")) {
        setFormError(w.invalidDestination);
      } else {
        setFormError(w.submitFailed);
      }
    } finally {
      setSubmitting(false);
    }
  }

  const rules = [w.rule1, w.rule2, w.rule3];

  return (
    <div>
      <PageHeader eyebrow={w.eyebrow} title={w.title} subtitle={w.subtitle} />

      {/* Available balance */}
      <div className="relative overflow-hidden rounded-[1.75rem] bg-gradient-to-br from-[#1e3a8a] via-navy to-[#0b1120] shadow-panel px-5 py-6 sm:px-7 sm:py-6 mb-4">
        <div className="absolute inset-0 bg-gradient-to-tr from-primary/30 via-transparent to-secondary/25" />
        <div className="absolute -top-20 -right-20 h-56 w-56 rounded-full bg-gradient-to-bl from-primary/50 to-transparent blur-3xl" />
        <div className="absolute inset-0 dot-grid-light opacity-20 [mask-image:radial-gradient(ellipse_70%_70%_at_50%_30%,black,transparent)]" />
        <div className="relative flex flex-wrap items-end justify-between gap-4">
          <div>
            <p className="text-xs font-semibold uppercase tracking-wider text-slate-300 mb-1.5">
              {w.available}
            </p>
            <p className="text-3xl sm:text-4xl font-extrabold text-white tracking-tight">
              {account.loading && !account.error ? (
                <AmountSkeleton dark />
              ) : (
                formatUSDT(available)
              )}
            </p>
          </div>
          <span className="rounded-full border border-white/15 bg-white/[0.08] px-3 py-1.5 text-[11px] font-bold text-slate-200 backdrop-blur-sm">
            {w.minHint}
          </span>
        </div>
        <div className="absolute inset-x-8 bottom-0 h-px bg-gradient-to-r from-transparent via-secondary/50 to-transparent" />
      </div>

      {requestsFailed ? <DataError /> : null}

      <div className="grid lg:grid-cols-[1.5fr_1fr] gap-4 mb-4">
        {/* Request form */}
        <div className="rounded-[1.75rem] border border-white bg-white/90 shadow-card-elevated p-5 sm:p-6 backdrop-blur-sm relative overflow-hidden">
          <div className="absolute inset-x-10 top-0 h-px bg-gradient-to-r from-transparent via-primary/40 to-transparent" />
          <h2 className="text-base font-bold text-navy mb-4">{w.formTitle}</h2>

          <label htmlFor="withdraw-amount" className="form-label">
            {w.amount}
          </label>
          <div className="relative mb-1">
            <input
              id="withdraw-amount"
              type="number"
              min={MIN_WITHDRAWAL}
              step="0.01"
              inputMode="decimal"
              value={amount}
              onChange={(e) => {
                setAmount(e.target.value);
                setFormError(null);
              }}
              placeholder={w.amountPlaceholder}
              className="form-input pr-20"
            />
            <button
              type="button"
              onClick={() => {
                setAmount(available > 0 ? available.toFixed(2) : "");
                setFormError(null);
              }}
              disabled={available <= 0}
              className="absolute right-2 top-1/2 -translate-y-1/2 rounded-lg bg-primary/10 px-3 py-1.5 text-[11px] font-bold text-primary transition-colors hover:bg-primary/15 disabled:cursor-not-allowed disabled:opacity-40"
            >
              {w.max}
            </button>
          </div>
          <p className="mb-4 text-[11px] text-slate">{w.minHint}</p>

          <div className="mb-4">
            <div className="flex items-center justify-between">
              <label htmlFor="withdraw-saved" className="form-label">
                {w.savedAccount}
              </label>
              <Link
                href="/bank-account"
                className="mb-1.5 text-[11px] font-bold text-primary hover:underline"
              >
                {w.manageAccounts}
              </Link>
            </div>
            {savedAccounts.length > 0 ? (
              <select
                id="withdraw-saved"
                value={savedId}
                onChange={(event) => handleSavedChange(event.target.value)}
                className="form-input text-sm"
              >
                <option value="">{w.savedNone}</option>
                {savedAccounts.map((account) => (
                  <option key={account.id} value={account.id}>
                    {methodLabel(account.method)} · {shortDestination(account.destination)}
                  </option>
                ))}
              </select>
            ) : (
              <p className="rounded-xl bg-pale/60 px-3.5 py-2.5 text-xs text-slate">
                {w.savedNone}
              </p>
            )}
          </div>

          <p className="form-label">{w.method}</p>
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-2 mb-4" role="radiogroup" aria-label={w.method}>
            {METHOD_KEYS.map((key) => {
              const selected = method === key;
              return (
                <button
                  key={key}
                  type="button"
                  role="radio"
                  aria-checked={selected}
                  onClick={() => {
                    setMethod(key);
                    setSavedId("");
                    setDestination("");
                    setFormError(null);
                  }}
                  className={`rounded-2xl border p-3 text-left transition-all ${
                    selected
                      ? "border-primary bg-primary/[0.06] shadow-card"
                      : "border-line/70 bg-surface hover:border-primary/30"
                  }`}
                >
                  <span
                    className={`mb-2 flex h-9 w-9 items-center justify-center rounded-xl text-white shadow-md ${
                      selected
                        ? "bg-gradient-to-br from-primary to-primary-dark"
                        : "bg-gradient-to-br from-slate/70 to-slate"
                    }`}
                  >
                    {METHOD_ICONS[key]}
                  </span>
                  <span className="block text-[13px] font-bold text-navy leading-tight">
                    {methodLabel(key)}
                  </span>
                  <span className="mt-0.5 block text-[10px] leading-snug text-slate">
                    {(w.methodHints as Record<string, string>)[key]}
                  </span>
                </button>
              );
            })}
          </div>

          <label htmlFor="withdraw-destination" className="form-label">
            {destinationLabel}
          </label>
          <input
            id="withdraw-destination"
            type={method === "binance_email" ? "email" : "text"}
            inputMode={method === "binance_id" ? "numeric" : "text"}
            maxLength={254}
            value={destination}
            onChange={(e) => {
              setDestination(e.target.value);
              setFormError(null);
            }}
            placeholder={destinationPlaceholder}
            autoComplete="off"
            spellCheck={false}
            className="form-input font-mono text-sm mb-1.5"
          />
          <p className="mb-4 text-[11px] text-slate">
            {(w.methodHints as Record<string, string>)[method]}
          </p>

          {formError ? (
            <p
              role="alert"
              className="mb-4 rounded-xl border border-red-500/30 bg-red-500/[0.06] px-3.5 py-2.5 text-sm font-medium text-red-600"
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
            {w.submit}
          </button>
        </div>

        {/* Rules */}
        <div className="rounded-[1.75rem] border border-white bg-white/90 shadow-card-elevated p-5 sm:p-6 backdrop-blur-sm lg:self-start">
          <h2 className="text-base font-bold text-navy mb-4">{w.rulesTitle}</h2>
          <ol className="space-y-3">
            {rules.map((rule, i) => (
              <li key={i} className="flex gap-3">
                <span className="flex h-6 w-6 shrink-0 items-center justify-center rounded-full bg-primary/10 text-xs font-extrabold text-primary">
                  {i + 1}
                </span>
                <span className="text-sm text-slate leading-relaxed">{rule}</span>
              </li>
            ))}
          </ol>
        </div>
      </div>

      {/* Request history */}
      <div className="rounded-[1.75rem] border border-white bg-white/90 shadow-card-elevated p-5 sm:p-6 backdrop-blur-sm relative overflow-hidden">
        <div className="absolute inset-x-10 top-0 h-px bg-gradient-to-r from-transparent via-primary/40 to-transparent" />
        <div className="mb-4 flex items-center justify-between gap-3">
          <h2 className="text-base font-bold text-navy">{w.historyTitle}</h2>
          {requests && requests.length > 0 ? (
            <span className="rounded-full bg-primary/10 px-2.5 py-1 text-[11px] font-bold text-primary">
              {requests.length}
            </span>
          ) : null}
        </div>

        {requests === null ? (
          <div className="space-y-2.5" aria-hidden="true">
            {[0, 1, 2].map((i) => (
              <div key={i} className="h-16 rounded-2xl bg-pale animate-pulse-soft" />
            ))}
          </div>
        ) : requests.length === 0 ? (
          <div className="rounded-2xl border border-dashed border-line bg-pale/50 px-5 py-8 text-center">
            <p className="text-sm font-bold text-navy mb-1">{w.historyEmpty}</p>
            <p className="text-xs text-slate">{w.historyEmptyDesc}</p>
          </div>
        ) : (
          <ul className="space-y-2.5">
            {requests.map((request) => (
              <li
                key={request.id}
                className="flex items-center gap-3 rounded-2xl border border-line/60 bg-white px-3.5 py-3"
              >
                <span
                  className={`shrink-0 rounded-full px-2.5 py-1 text-[10px] font-bold ${
                    STATUS_TINT[request.status] ?? "bg-slate/10 text-slate"
                  }`}
                >
                  {statusLabel(request.status)}
                </span>
                <div className="min-w-0 flex-1">
                  <p className="text-sm font-bold text-navy">
                    {formatUSDT(toNumber(request.amount))}
                  </p>
                  <p className="truncate text-[11px] text-slate">
                    {methodLabel(request.method)} · {request.destination}
                  </p>
                </div>
                <span className="shrink-0 text-[11px] text-slate">
                  {new Date(request.created_at).toLocaleDateString()}
                </span>
              </li>
            ))}
          </ul>
        )}
      </div>
    </div>
  );
}
