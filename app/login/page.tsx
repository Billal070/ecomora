"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useLanguage } from "@/components/LanguageProvider";

export default function LoginPage() {
  const router = useRouter();
  const { t } = useLanguage();
  const [showPassword, setShowPassword] = useState(false);
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);
  const [checking, setChecking] = useState(true);
  // DEMO-AUTH: temporary dev-only demo hint. Delete with the demo-auth cleanup.
  const [demoEmail, setDemoEmail] = useState<string | null>(null);

  // DEMO-AUTH: asks the server whether temporary demo sign-in is enabled.
  // In production the server answers { enabled: false } and no hint is shown.
  useEffect(() => {
    let cancelled = false;
    fetch("/api/auth/demo-login")
      .then((res) => res.json())
      .then((data: { enabled?: boolean; demoEmail?: string }) => {
        if (!cancelled && data.enabled && typeof data.demoEmail === "string") {
          setDemoEmail(data.demoEmail);
        }
      })
      .catch(() => {});
    return () => {
      cancelled = true;
    };
  }, []);

  // Already signed in (e.g. returning visit with a live session)? Skip the form.
  useEffect(() => {
    let cancelled = false;
    (async () => {
      try {
        const { createClient, isSupabaseConfigured } = await import("@/lib/supabase/client");
        if (!isSupabaseConfigured()) return;
        const {
          data: { session },
        } = await createClient().auth.getSession();
        if (!cancelled && session) {
          router.replace("/home");
          return;
        }
      } catch {
        // Stay on the login form when the session cannot be confirmed.
      } finally {
        if (!cancelled) {
          setChecking(false);
        }
      }
    })();
    return () => {
      cancelled = true;
    };
  }, [router]);

  async function attemptDemoLogin(): Promise<{ ok: boolean; error: string | null }> {
    // DEMO-AUTH: temporary dev-only fallback. The API rejects (403) in
    // production, so demo credentials can never sign in there.
    try {
      const res = await fetch("/api/auth/demo-login", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email, password }),
      });
      if (res.ok) return { ok: true, error: null };
      const data: { error?: string } = await res.json().catch(() => ({}));
      return {
        ok: false,
        error: typeof data.error === "string" ? data.error : t.panel.auth.failed,
      };
    } catch {
      return { ok: false, error: t.panel.auth.failed };
    }
  }

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setError(null);
    setLoading(true);
    try {
      // 1. Real Supabase authentication first, when the backend is configured.
      const { createClient, isSupabaseConfigured } = await import("@/lib/supabase/client");
      if (isSupabaseConfigured()) {
        const supabase = createClient();
        const { error } = await supabase.auth.signInWithPassword({ email, password });
        if (!error) {
          // Confirm the session is persisted before leaving, so navigation,
          // refreshes, and browser restarts all see the same session.
          const {
            data: { session },
          } = await supabase.auth.getSession();
          if (session) {
            router.push("/home");
            router.refresh();
            return;
          }
        }
        // 2. Development-only demo fallback so panel UI testing still works
        //    locally when Supabase rejects the credentials.
        if (demoEmail !== null) {
          const demo = await attemptDemoLogin();
          if (demo.ok) {
            router.push("/home");
            router.refresh();
            return;
          }
        }
        setError(error?.message ?? t.panel.auth.failed);
        return;
      }
      // 3. No Supabase backend: demo only (dev) or an honest notice.
      if (demoEmail !== null) {
        const demo = await attemptDemoLogin();
        if (demo.ok) {
          router.push("/home");
          router.refresh();
          return;
        }
        setError(demo.error ?? t.panel.auth.failed);
        return;
      }
      setError(t.panel.auth.notConfigured);
    } catch {
      setError(t.panel.auth.failed);
    } finally {
      setLoading(false);
    }
  }

  // While the existing session is being confirmed, show a neutral loader
  // instead of the Sign In form.
  if (checking) {
    return (
      <div
        className="min-h-screen bg-gradient-to-br from-[#EFF4FF] via-[#F8FAFF] to-[#EFF6FF] flex flex-col items-center justify-center gap-4"
        role="status"
      >
        <div
          className="h-12 w-12 rounded-2xl bg-gradient-to-br from-primary to-primary-dark shadow-lg shadow-primary/25 animate-pulse"
          aria-hidden="true"
        />
        <p className="text-sm text-slate">{t.panel.common.loading}</p>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-[#EFF4FF] via-[#F8FAFF] to-[#EFF6FF] flex items-center justify-center px-4 py-12 relative overflow-hidden">
      <div className="absolute top-0 right-0 w-[600px] h-[600px] rounded-full bg-gradient-to-br from-primary/8 to-transparent blur-3xl" />
      <div className="absolute bottom-0 left-0 w-[400px] h-[400px] rounded-full bg-gradient-to-tr from-secondary/8 to-transparent blur-3xl" />

      <div className="w-full max-w-md relative">
        <div className="text-center mb-8">
          <Link href="/" className="inline-flex items-center gap-2.5 mb-8">
            <svg width="36" height="36" viewBox="0 0 32 32" fill="none" aria-hidden="true">
              <rect width="32" height="32" rx="8" fill="#2563EB" />
              <path d="M8 20.5L13 12l4 5.5L21 10l3 4.5" stroke="white" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round" />
              <circle cx="24" cy="20" r="2" fill="#38BDF8" />
            </svg>
            <span className="text-2xl font-bold text-navy tracking-tight">Ecomora</span>
          </Link>
        </div>

        <div className="card-auth p-8 sm:p-10">
          <div className="flex justify-center mb-6">
            <div className="flex h-14 w-14 items-center justify-center rounded-2xl bg-gradient-to-br from-primary to-primary-dark shadow-lg shadow-primary/25">
              <svg className="h-7 w-7 text-white" fill="none" viewBox="0 0 24 24" strokeWidth={1.5} stroke="currentColor">
                <path strokeLinecap="round" strokeLinejoin="round" d="M15.75 6a3.75 3.75 0 11-7.5 0 3.75 3.75 0 017.5 0zM4.501 20.118a7.5 7.5 0 0114.998 0A17.933 17.933 0 0112 21.75c-2.676 0-5.216-.584-7.499-1.632z" />
              </svg>
            </div>
          </div>

          <h2 className="text-2xl font-bold text-navy text-center mb-1">Welcome Back</h2>
          <p className="text-slate text-center mb-8">Sign in to access your account</p>

          {demoEmail ? (
            <p className="mb-6 rounded-xl border border-primary/20 bg-primary/[0.06] px-4 py-3 text-center text-sm text-navy">
              Demo mode — sign in with <span className="font-mono font-semibold">{demoEmail}</span>
            </p>
          ) : null}

          <form onSubmit={handleSubmit} className="space-y-4">
            {error ? (
              <p role="alert" className="rounded-xl border border-red-500/30 bg-red-500/[0.07] px-4 py-3 text-sm font-medium text-red-600">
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
                onChange={(e) => setEmail(e.target.value)}
                required
                autoComplete="email"
                className="form-input-icon"
                placeholder="Enter your email"
                aria-label="Email"
              />
            </div>

            <div className="relative">
              <svg className="absolute left-4 top-1/2 -translate-y-1/2 h-5 w-5 text-slate/50" fill="none" viewBox="0 0 24 24" strokeWidth={1.5} stroke="currentColor">
                <path strokeLinecap="round" strokeLinejoin="round" d="M16.5 10.5V6.75a4.5 4.5 0 10-9 0v3.75m-.75 11.25h10.5a2.25 2.25 0 002.25-2.25v-6.75a2.25 2.25 0 00-2.25-2.25H6.75a2.25 2.25 0 00-2.25 2.25v6.75a2.25 2.25 0 002.25 2.25z" />
              </svg>
              <input
                type={showPassword ? "text" : "password"}
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                required
                autoComplete="current-password"
                className="form-input-icon pr-12"
                placeholder="Enter password"
                aria-label="Password"
              />
              <button
                type="button"
                onClick={() => setShowPassword(!showPassword)}
                className="absolute right-4 top-1/2 -translate-y-1/2 text-slate/50 hover:text-slate transition-colors"
                aria-label={showPassword ? "Hide password" : "Show password"}
              >
                {showPassword ? (
                  <svg className="h-5 w-5" fill="none" viewBox="0 0 24 24" strokeWidth={1.5} stroke="currentColor">
                    <path strokeLinecap="round" strokeLinejoin="round" d="M3.98 8.223A10.477 10.477 0 001.934 12C3.226 16.338 7.244 19.5 12 19.5c.993 0 1.953-.138 2.863-.395M6.228 6.228A10.45 10.45 0 0112 4.5c4.756 0 8.773 3.162 10.065 7.498a10.523 10.523 0 01-4.293 5.774M6.228 6.228L3 3m3.228 3.228l3.65 3.65m7.894 7.894L21 21m-3.228-3.228l-3.65-3.65m0 0a3 3 0 10-4.243-4.243m4.243 4.243L9.88 9.88" />
                  </svg>
                ) : (
                  <svg className="h-5 w-5" fill="none" viewBox="0 0 24 24" strokeWidth={1.5} stroke="currentColor">
                    <path strokeLinecap="round" strokeLinejoin="round" d="M2.036 12.322a1.012 1.012 0 010-.639C3.423 7.51 7.36 4.5 12 4.5c4.638 0 8.573 3.007 9.963 7.178.07.207.07.431 0 .639C20.577 16.49 16.64 19.5 12 19.5c-4.638 0-8.573-3.007-9.963-7.178z" />
                    <path strokeLinecap="round" strokeLinejoin="round" d="M15 12a3 3 0 11-6 0 3 3 0 016 0z" />
                  </svg>
                )}
              </button>
            </div>

            <div className="flex justify-end">
              <Link href="/forgot-password" className="text-sm font-medium text-primary hover:text-primary-dark transition-colors">
                Forgot Password?
              </Link>
            </div>

            <button
              type="submit"
              disabled={loading}
              className="btn-gradient w-full text-center text-base py-3.5 disabled:cursor-wait disabled:opacity-70"
            >
              {loading ? "Signing in…" : "Login to Dashboard"}
            </button>
          </form>

          <p className="mt-6 text-center text-sm text-slate">
            Don&apos;t have an account?{" "}
            <Link href="/register" className="font-semibold text-primary hover:text-primary-dark transition-colors">
              Register Now
            </Link>
          </p>
        </div>

        <p className="mt-6 text-center text-xs text-slate/70">
          Authentication backend integration pending. This is a frontend interface only.
        </p>
      </div>
    </div>
  );
}
