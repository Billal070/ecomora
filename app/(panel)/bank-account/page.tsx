"use client";

import { useCallback, useEffect, useMemo, useState } from "react";
import { useLanguage } from "@/components/LanguageProvider";
import { PageHeader, DataError } from "@/components/panel/ui";
import { useToast } from "@/components/panel/Toast";
import { createClient, isSupabaseConfigured } from "@/lib/supabase/client";
import {
  deletePayoutAccount,
  fetchMyPayoutAccounts,
  savePayoutAccount,
  type PayoutAccountRow,
  type WithdrawalMethod,
} from "@/lib/supabase/queries";

type AccountType = "crypto" | "binance";
type BinanceMethod = "binance_id" | "binance_email";

interface MethodVisual {
  grad: string;
  tint: string;
  icon: React.ReactNode;
}

const iconClass = "h-5 w-5";

const METHOD_VISUAL: Record<WithdrawalMethod, MethodVisual> = {
  usdt_trc20: {
    grad: "from-[#0ea5a4] to-[#0d9488]",
    tint: "bg-accent/10 text-accent",
    icon: (
      <svg className={iconClass} fill="none" viewBox="0 0 24 24" strokeWidth={1.8} stroke="currentColor">
        <path strokeLinecap="round" strokeLinejoin="round" d="M12 6v12m-3-2.818l.879.659c1.171.879 3.07.879 4.242 0 1.172-.879 1.172-2.303 0-3.182C13.536 12.219 12.768 12 12 12c-.725 0-1.45-.22-2.003-.659-1.106-.879-1.106-2.303 0-3.182s2.9-.879 4.006 0l.415.33M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
      </svg>
    ),
  },
  binance_id: {
    grad: "from-[#f3ba2f] to-[#d99e0b]",
    tint: "bg-[#f3ba2f]/15 text-[#a16207]",
    icon: (
      <svg className={iconClass} fill="none" viewBox="0 0 24 24" strokeWidth={1.8} stroke="currentColor">
        <path strokeLinecap="round" strokeLinejoin="round" d="M15 9h3.75M15 12h3.75M15 15h3.75M4.5 19.5h15a2.25 2.25 0 002.25-2.25V6.75A2.25 2.25 0 0019.5 4.5h-15a2.25 2.25 0 00-2.25 2.25v10.5A2.25 2.25 0 004.5 19.5zm6-10.125a1.875 1.875 0 11-3.75 0 1.875 1.875 0 013.75 0zm1.294 6.336a6.721 6.721 0 01-3.17.789 6.721 6.721 0 01-3.168-.789 3.376 3.376 0 016.338 0z" />
      </svg>
    ),
  },
  binance_email: {
    grad: "from-[#f3ba2f] to-[#d99e0b]",
    tint: "bg-[#f3ba2f]/15 text-[#a16207]",
    icon: (
      <svg className={iconClass} fill="none" viewBox="0 0 24 24" strokeWidth={1.8} stroke="currentColor">
        <path strokeLinecap="round" strokeLinejoin="round" d="M21.75 6.75v10.5a2.25 2.25 0 01-2.25 2.25h-15a2.25 2.25 0 01-2.25-2.25V6.75m19.5 0A2.25 2.25 0 0019.5 4.5h-15a2.25 2.25 0 00-2.25 2.25m19.5 0v.243a2.25 2.25 0 01-1.07 1.916l-7.5 4.615a2.25 2.25 0 01-2.36 0L3.32 8.91a2.25 2.25 0 01-1.07-1.916V6.75" />
      </svg>
    ),
  },
};

function maskDestination(value: string): string {
  if (value.includes("@")) {
    const [name, domain] = value.split("@");
    return `${name.slice(0, 2)}•••@${domain}`;
  }
  if (value.length <= 14) return value;
  return `${value.slice(0, 6)}…${value.slice(-6)}`;
}

export default function BankAccountPage() {
  const { t } = useLanguage();
  const b = t.panel.bank;
  const { push } = useToast();

  const [accounts, setAccounts] = useState<PayoutAccountRow[] | null>(null);
  const [failed, setFailed] = useState(false);

  const [type, setType] = useState<AccountType>("crypto");
  const [cryptoMethod] = useState<WithdrawalMethod>("usdt_trc20");
  const [binanceMethod, setBinanceMethod] = useState<BinanceMethod>("binance_id");
  const [destination, setDestination] = useState("");
  const [saving, setSaving] = useState(false);
  const [formError, setFormError] = useState<string | null>(null);
  const [confirmId, setConfirmId] = useState<string | null>(null);
  const [deleting, setDeleting] = useState<string | null>(null);

  const method: WithdrawalMethod = type === "crypto" ? cryptoMethod : binanceMethod;

  const load = useCallback(async () => {
    if (!isSupabaseConfigured()) {
      setAccounts([]);
      return;
    }
    try {
      const rows = await fetchMyPayoutAccounts(createClient());
      setAccounts(rows);
      setFailed(false);
    } catch {
      setAccounts([]);
      setFailed(true);
    }
  }, []);

  useEffect(() => {
    load();
  }, [load]);

  const count = accounts?.length ?? 0;
  const limitReached = count >= 2;

  const field = useMemo(() => {
    if (method === "usdt_trc20") {
      return {
        label: b.addressLabel,
        placeholder: b.addressPlaceholder,
        type: "text" as const,
        inputMode: "text" as const,
        error: b.invalidAddress,
        valid: (value: string) => /^T[1-9A-HJ-NP-Za-km-z]{33}$/.test(value),
      };
    }
    if (method === "binance_id") {
      return {
        label: b.binanceIdLabel,
        placeholder: b.binanceIdPlaceholder,
        type: "text" as const,
        inputMode: "numeric" as const,
        error: b.invalidBinanceId,
        valid: (value: string) => /^[0-9]{5,20}$/.test(value),
      };
    }
    return {
      label: b.binanceEmailLabel,
      placeholder: b.binanceEmailPlaceholder,
      type: "email" as const,
      inputMode: "email" as const,
      error: b.invalidBinanceEmail,
      valid: (value: string) => /^[a-z0-9._%+-]+@[a-z0-9.-]+\.[a-z]{2,}$/i.test(value),
    };
  }, [method, b]);

  function methodLabel(key: WithdrawalMethod): string {
    return key === "usdt_trc20"
      ? b.methodUsdt
      : key === "binance_id"
        ? b.methodBinanceId
        : b.methodBinanceEmail;
  }

  async function copyValue(value: string) {
    try {
      await navigator.clipboard.writeText(value);
      push(b.copied, "success");
    } catch {
      push(b.copyFailed, "error");
    }
  }

  async function handleSave() {
    setFormError(null);
    const value = destination.trim();
    if (!field.valid(value)) {
      setFormError(field.error);
      return;
    }
    if (limitReached) {
      setFormError(b.limitReached);
      return;
    }

    setSaving(true);
    try {
      await savePayoutAccount(createClient(), method, value);
      setDestination("");
      push(b.saved, "success");
      await load();
    } catch (e) {
      const raw = String((e as { message?: string } | null)?.message ?? "");
      setFormError(
        raw.includes("limit_reached")
          ? b.limitReached
          : raw.includes("already_saved")
            ? b.alreadySaved
            : raw.includes("invalid_destination")
              ? field.error
              : b.saveFailed
      );
    } finally {
      setSaving(false);
    }
  }

  async function handleDelete(id: string) {
    setDeleting(id);
    try {
      await deletePayoutAccount(createClient(), id);
      push(b.deleted, "success");
      setConfirmId(null);
      await load();
    } catch {
      push(b.deleteFailed, "error");
    } finally {
      setDeleting(null);
    }
  }

  return (
    <div>
      <PageHeader eyebrow={b.eyebrow} title={b.title} subtitle={b.subtitle} />

      {failed ? <DataError /> : null}

      {/* ── Add form ─────────────────────────────────────────────────────── */}
      <div className="relative overflow-hidden rounded-[1.75rem] border border-white bg-white/90 shadow-card-elevated p-5 sm:p-6 backdrop-blur-sm mb-4">
        <div className="absolute inset-x-10 top-0 h-px bg-gradient-to-r from-transparent via-primary/40 to-transparent" />

        <div className="mb-4 flex items-center gap-3">
          <span className="flex h-11 w-11 items-center justify-center rounded-2xl bg-gradient-to-br from-primary to-primary-dark text-white shadow-md shadow-primary/25">
            <svg className="h-5 w-5" fill="none" viewBox="0 0 24 24" strokeWidth={1.8} stroke="currentColor">
              <path strokeLinecap="round" strokeLinejoin="round" d="M2.25 8.25h19.5M2.25 9v10.5A2.25 2.25 0 004.5 21.75h15a2.25 2.25 0 002.25-2.25V9M2.25 9V6.75A2.25 2.25 0 014.5 4.5h15a2.25 2.25 0 012.25 2.25V9M6 15h4.5" />
            </svg>
          </span>
          <div>
            <h2 className="text-base font-bold text-navy">{b.accountType}</h2>
            <p className="text-[11px] text-slate">{b.savedDesc}</p>
          </div>
        </div>

        <div className="grid gap-3 sm:grid-cols-2 mb-4">
          <div>
            <label htmlFor="account-type" className="form-label">
              {b.accountType}
            </label>
            <select
              id="account-type"
              value={type}
              onChange={(event) => {
                setType(event.target.value as AccountType);
                setDestination("");
                setFormError(null);
              }}
              className="form-input text-sm"
            >
              <option value="crypto">{b.typeCrypto}</option>
              <option value="binance">{b.typeBinance}</option>
            </select>
          </div>

          <div>
            <label htmlFor="account-method" className="form-label">
              {type === "crypto" ? b.cryptoMethod : b.binanceMethod}
            </label>
            {type === "crypto" ? (
              <select id="account-method" value={cryptoMethod} disabled className="form-input text-sm">
                <option value="usdt_trc20">{b.methodUsdt}</option>
              </select>
            ) : (
              <select
                id="account-method"
                value={binanceMethod}
                onChange={(event) => {
                  setBinanceMethod(event.target.value as BinanceMethod);
                  setDestination("");
                  setFormError(null);
                }}
                className="form-input text-sm"
              >
                <option value="binance_id">{b.methodBinanceId}</option>
                <option value="binance_email">{b.methodBinanceEmail}</option>
              </select>
            )}
          </div>
        </div>

        <label htmlFor="account-destination" className="form-label">
          {field.label}
        </label>
        <input
          id="account-destination"
          type={field.type}
          inputMode={field.inputMode}
          maxLength={254}
          value={destination}
          onChange={(event) => {
            setDestination(event.target.value);
            setFormError(null);
          }}
          placeholder={field.placeholder}
          autoComplete="off"
          spellCheck={false}
          className="form-input font-mono text-sm mb-4"
        />

        {formError ? (
          <p
            role="alert"
            className="mb-3 rounded-xl border border-red-500/30 bg-red-500/[0.06] px-3.5 py-2.5 text-sm font-medium text-red-600"
          >
            {formError}
          </p>
        ) : null}

        {limitReached ? (
          <p className="mb-3 rounded-xl border border-amber-500/30 bg-amber-500/[0.08] px-3.5 py-2.5 text-xs font-medium text-amber-700">
            {b.limitReached}
          </p>
        ) : null}

        <button
          type="button"
          onClick={handleSave}
          disabled={saving || limitReached}
          className="btn-gradient w-full disabled:cursor-not-allowed disabled:opacity-60"
        >
          {saving ? b.saving : b.save}
        </button>
      </div>

      {/* ── Saved accounts ───────────────────────────────────────────────── */}
      <div className="mb-2 flex items-end justify-between gap-3 px-1">
        <div>
          <h2 className="text-base font-bold text-navy">{b.savedTitle}</h2>
          <p className="text-[11px] text-slate">{b.savedDesc}</p>
        </div>
        <span className="shrink-0 rounded-full bg-primary/10 px-2.5 py-1 text-[11px] font-bold text-primary">
          {b.limit.replace("{count}", String(count))}
        </span>
      </div>

      {accounts === null ? (
        <div className="grid gap-3 sm:grid-cols-2" aria-hidden="true">
          {[0, 1].map((i) => (
            <div key={i} className="h-36 rounded-[1.5rem] bg-white/70 shadow-card animate-pulse-soft" />
          ))}
        </div>
      ) : accounts.length === 0 ? (
        <div className="rounded-[1.5rem] border border-dashed border-line bg-white/60 px-6 py-10 text-center">
          <span className="mx-auto mb-3 flex h-12 w-12 items-center justify-center rounded-2xl bg-primary/10 text-primary">
            <svg className="h-6 w-6" fill="none" viewBox="0 0 24 24" strokeWidth={1.6} stroke="currentColor">
              <path strokeLinecap="round" strokeLinejoin="round" d="M12 4.5v15m7.5-7.5h-15" />
            </svg>
          </span>
          <p className="text-sm font-bold text-navy">{b.emptyTitle}</p>
          <p className="mt-1 text-xs text-slate">{b.emptyDesc}</p>
        </div>
      ) : (
        <div className="grid gap-3 sm:grid-cols-2">
          {accounts.map((account) => {
            const visual = METHOD_VISUAL[account.method];
            return (
              <article
                key={account.id}
                className="group relative overflow-hidden rounded-[1.5rem] border border-white bg-white/90 shadow-card-elevated backdrop-blur-sm"
              >
                <div className={`h-1.5 w-full bg-gradient-to-r ${visual.grad}`} />
                <div className="p-4">
                  <div className="mb-3 flex items-start justify-between gap-2">
                    <div className="flex items-center gap-2.5">
                      <span className={`flex h-9 w-9 items-center justify-center rounded-xl ${visual.tint}`}>
                        {visual.icon}
                      </span>
                      <div>
                        <p className="text-sm font-bold text-navy">{methodLabel(account.method)}</p>
                        <p className="text-[10px] font-semibold uppercase tracking-wider text-slate">
                          {new Date(account.created_at).toLocaleDateString()}
                        </p>
                      </div>
                    </div>
                    <span className="rounded-full bg-accent/10 px-2 py-0.5 text-[10px] font-bold text-accent">
                      {b.savedBadge}
                    </span>
                  </div>

                  <p className="mb-3 break-all rounded-xl bg-pale/70 px-3 py-2 font-mono text-xs font-bold text-navy">
                    {maskDestination(account.destination)}
                  </p>

                  <div className="flex gap-2">
                    <button
                      type="button"
                      onClick={() => copyValue(account.destination)}
                      className="flex-1 rounded-lg bg-primary/10 px-3 py-1.5 text-[11px] font-bold text-primary transition-colors hover:bg-primary/15"
                    >
                      {b.copy}
                    </button>
                    {confirmId === account.id ? (
                      <button
                        type="button"
                        onClick={() => handleDelete(account.id)}
                        disabled={deleting === account.id}
                        className="flex-1 rounded-lg bg-red-500 px-3 py-1.5 text-[11px] font-bold text-white transition-opacity hover:opacity-90 disabled:cursor-wait disabled:opacity-60"
                      >
                        {deleting === account.id ? b.saving : `${b.remove}?`}
                      </button>
                    ) : (
                      <button
                        type="button"
                        onClick={() => setConfirmId(account.id)}
                        className="flex-1 rounded-lg bg-red-500/10 px-3 py-1.5 text-[11px] font-bold text-red-500 transition-colors hover:bg-red-500/15"
                      >
                        {b.remove}
                      </button>
                    )}
                  </div>
                </div>
              </article>
            );
          })}
        </div>
      )}
    </div>
  );
}
