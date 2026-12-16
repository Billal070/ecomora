"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { useLanguage } from "@/components/LanguageProvider";
import { createClient, isSupabaseConfigured } from "@/lib/supabase/client";

export default function ResetPasswordPage() {
  const { t } = useLanguage();
  const a = t.panel.auth;
  const p = t.panel.password;

  const [checking, setChecking] = useState(true);
  const [hasSession, setHasSession] = useState(false);
  const [next, setNext] = useState("");
  const [confirm, setConfirm] = useState("");
  const [saving, setSaving] = useState(false);
  const [done, setDone] = useState(false);
  const [error, setError] = useState<string | null>(null);

  // The recovery link already exchanged its code for a session in
  // /auth/callback, so a session must exist before a password can be set.
  useEffect(() => {
    let cancelled = false;
    (async () => {
      try {
        if (!isSupabaseConfigured()) return;
        const {
          data: { session },
        } = await createClient().auth.getSession();
        if (!cancelled) setHasSession(Boolean(session));
      } catch {
        // Treated as "no session" below.
      } finally {
        if (!cancelled) setChecking(false);
      }
    })();
    return () => {
      cancelled = true;
    };
  }, []);

  async function handleSubmit(event: React.FormEvent) {
    event.preventDefault();
    setError(null);

    if (next.length < 8) {
      setError(p.tooShort);
      return;
    }
    if (next !== confirm) {
      setError(p.mismatch);
      return;
    }

    setSaving(true);
    try {
      const supabase = createClient();
      const { error: updateError } = await supabase.auth.updateUser({ password: next });
      if (updateError) {
        setError(updateError.message);
        return;
      }
      // Force a fresh sign-in with the new password.
      await supabase.auth.signOut();
      setDone(true);
    } catch {
      setError(p.failed);
    } finally {
      setSaving(false);
    }
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-[#EFF4FF] via-[#F8FAFF] to-[#EFF6FF] flex items-center justify-center px-4 py-12 relative overflow-hidden">
      <div className="absolute top-0 right-0 w-[600px] h-[600px] rounded-full bg-gradient-to-br from-primary/8 to-transparent blur-3xl" />
      <div className="absolute bottom-0 left-0 w-[400px] h-[400px] rounded-full bg-gradient-to-tr from-secondary/8 to-transparent blur-3xl" />

      <div className="w-full max-w-md relative">
        <div className="text-center mb-8">
          <Link href="/" className="inline-flex items-center gap-2.5">
            <svg width="36" height="36" viewBox="0 0 32 32" fill="none" aria-hidden="true">
              <rect width="32" height="32" rx="8" fill="#2563EB" />
              <path d="M8 20.5L13 12l4 5.5L21 10l3 4.5" stroke="white" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round" />
              <circle cx="24" cy="20" r="2" fill="#38BDF8" />
            </svg>
            <span className="text-2xl font-bold text-navy tracking-tight">Ecomora</span>
          </Link>
        </div>

        <div className="card-auth p-8 sm:p-10">
          {checking ? (
            <div className="flex flex-col items-center gap-4 py-6" role="status">
              <div className="h-12 w-12 rounded-2xl bg-gradient-to-br from-primary to-primary-dark shadow-lg shadow-primary/25 animate-pulse" aria-hidden="true" />
              <p className="text-sm text-slate">{t.panel.common.loading}</p>
            </div>
          ) : done ? (
            <div className="space-y-5 text-center">
              <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-2xl bg-accent/10 text-accent">
                <svg className="h-7 w-7" fill="none" viewBox="0 0 24 24" strokeWidth={2} stroke="currentColor">
                  <path strokeLinecap="round" strokeLinejoin="round" d="M4.5 12.75l6 6 9-13.5" />
                </svg>
              </div>
              <div>
                <h1 className="text-2xl font-bold text-navy">{a.resetDone}</h1>
                <p className="mt-1 text-slate">{a.resetDoneDesc}</p>
              </div>
              <Link href="/login" className="btn-gradient w-full text-center">
                {a.backToLogin}
              </Link>
            </div>
          ) : !hasSession ? (
            <div className="space-y-5 text-center">
              <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-2xl bg-red-500/10 text-red-500">
                <svg className="h-7 w-7" fill="none" viewBox="0 0 24 24" strokeWidth={1.6} stroke="currentColor">
                  <path strokeLinecap="round" strokeLinejoin="round" d="M12 9v3.75m-9.303 3.376c-.866 1.5.217 3.374 1.948 3.374h14.71c1.73 0 2.813-1.874 1.948-3.374L13.949 3.378c-.866-1.5-3.032-1.5-3.898 0L2.697 16.126zM12 15.75h.007v.008H12v-.008z" />
                </svg>
              </div>
              <p className="text-sm text-slate">{a.resetExpired}</p>
              <Link href="/forgot-password" className="btn-gradient w-full text-center">
                {a.forgotTitle}
              </Link>
            </div>
          ) : (
            <>
              <h1 className="text-2xl font-bold text-navy text-center mb-1">{a.resetTitle}</h1>
              <p className="text-slate text-center mb-8">{a.resetSubtitle}</p>

              <form onSubmit={handleSubmit} className="space-y-4">
                {error ? (
                  <p
                    role="alert"
                    className="rounded-xl border border-red-500/30 bg-red-500/[0.07] px-4 py-3 text-sm font-medium text-red-600"
                  >
                    {error}
                  </p>
                ) : null}
                <div>
                  <label htmlFor="reset-new" className="form-label">
                    {p.new}
                  </label>
                  <input
                    id="reset-new"
                    type="password"
                    value={next}
                    onChange={(event) => setNext(event.target.value)}
                    autoComplete="new-password"
                    required
                    className="form-input"
                    placeholder="••••••••"
                  />
                </div>
                <div>
                  <label htmlFor="reset-confirm" className="form-label">
                    {p.confirm}
                  </label>
                  <input
                    id="reset-confirm"
                    type="password"
                    value={confirm}
                    onChange={(event) => setConfirm(event.target.value)}
                    autoComplete="new-password"
                    required
                    className="form-input"
                    placeholder="••••••••"
                  />
                </div>
                <p className="text-xs text-slate">{p.hint}</p>
                <button
                  type="submit"
                  disabled={saving}
                  className="btn-gradient w-full text-center disabled:cursor-wait disabled:opacity-70"
                >
                  {saving ? p.saving : a.resetSave}
                </button>
              </form>
            </>
          )}
        </div>
      </div>
    </div>
  );
}
