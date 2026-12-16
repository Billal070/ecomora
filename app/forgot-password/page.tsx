"use client";

import { useState } from "react";
import Link from "next/link";
import { useLanguage } from "@/components/LanguageProvider";
import { createClient, isSupabaseConfigured } from "@/lib/supabase/client";

export default function ForgotPasswordPage() {
  const { t } = useLanguage();
  const a = t.panel.auth;
  const [email, setEmail] = useState("");
  const [sending, setSending] = useState(false);
  const [sent, setSent] = useState(false);
  const [error, setError] = useState<string | null>(null);

  async function handleSubmit(event: React.FormEvent) {
    event.preventDefault();
    setError(null);

    if (!isSupabaseConfigured()) {
      setError(a.notConfigured);
      return;
    }

    setSending(true);
    try {
      const supabase = createClient();
      // Same answer whether or not the account exists, so this page never
      // reveals which emails are registered.
      await supabase.auth.resetPasswordForEmail(email.trim(), {
        redirectTo: `${window.location.origin}/auth/callback?next=/reset-password`,
      });
      setSent(true);
    } catch {
      setError(a.failed);
    } finally {
      setSending(false);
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
          <h1 className="text-2xl font-bold text-navy text-center mb-1">{a.forgotTitle}</h1>
          <p className="text-slate text-center mb-8">{a.forgotSubtitle}</p>

          {sent ? (
            <div className="space-y-5">
              <p
                role="status"
                className="rounded-xl border border-accent/30 bg-accent/[0.07] px-4 py-3 text-sm font-medium text-accent"
              >
                {a.resetSent}
              </p>
              <Link href="/login" className="btn-secondary w-full text-center">
                {a.backToLogin}
              </Link>
            </div>
          ) : (
            <form onSubmit={handleSubmit} className="space-y-4">
              {error ? (
                <p
                  role="alert"
                  className="rounded-xl border border-red-500/30 bg-red-500/[0.07] px-4 py-3 text-sm font-medium text-red-600"
                >
                  {error}
                </p>
              ) : null}
              <div className="relative">
                <svg className="absolute left-4 top-1/2 -translate-y-1/2 h-5 w-5 text-slate/50" fill="none" viewBox="0 0 24 24" strokeWidth={1.5} stroke="currentColor">
                  <path strokeLinecap="round" strokeLinejoin="round" d="M21.75 6.75v10.5a2.25 2.25 0 01-2.25 2.25h-15a2.25 2.25 0 01-2.25-2.25V6.75m19.5 0A2.25 2.25 0 0019.5 4.5h-15a2.25 2.25 0 00-2.25 2.25m19.5 0v.243a2.25 2.25 0 01-1.07 1.916l-7.5 4.615a2.25 2.25 0 01-2.36 0L3.32 8.91a2.25 2.25 0 01-1.07-1.916V6.75" />
                </svg>
                <input
                  type="email"
                  value={email}
                  onChange={(event) => setEmail(event.target.value)}
                  required
                  autoComplete="email"
                  className="form-input-icon"
                  placeholder={a.emailLabel}
                  aria-label={a.emailLabel}
                />
              </div>
              <button
                type="submit"
                disabled={sending}
                className="btn-gradient w-full text-center disabled:cursor-wait disabled:opacity-70"
              >
                {sending ? a.sending : a.sendReset}
              </button>
              <Link
                href="/login"
                className="block text-center text-sm font-medium text-primary hover:text-primary-dark transition-colors"
              >
                {a.backToLogin}
              </Link>
            </form>
          )}
        </div>
      </div>
    </div>
  );
}
