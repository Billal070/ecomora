"use client";

import { useState } from "react";
import { useLanguage } from "@/components/LanguageProvider";
import { PageHeader } from "@/components/panel/ui";
import { useToast } from "@/components/panel/Toast";
import { createClient, isSupabaseConfigured } from "@/lib/supabase/client";

function PasswordField({
  id,
  label,
  value,
  onChange,
  autoComplete,
  showLabel,
  hideLabel,
}: {
  id: string;
  label: string;
  value: string;
  onChange: (value: string) => void;
  autoComplete: string;
  showLabel: string;
  hideLabel: string;
}) {
  const [visible, setVisible] = useState(false);
  return (
    <div>
      <label htmlFor={id} className="form-label">
        {label}
      </label>
      <div className="relative">
        <input
          id={id}
          type={visible ? "text" : "password"}
          value={value}
          onChange={(event) => onChange(event.target.value)}
          autoComplete={autoComplete}
          required
          className="form-input pr-12"
          placeholder="••••••••"
        />
        <button
          type="button"
          onClick={() => setVisible((v) => !v)}
          aria-label={visible ? hideLabel : showLabel}
          className="absolute right-4 top-1/2 -translate-y-1/2 text-slate/60 hover:text-navy transition-colors"
        >
          {visible ? (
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
    </div>
  );
}

export default function PasswordPage() {
  const { t } = useLanguage();
  const { push } = useToast();
  const p = t.panel.password;

  const [current, setCurrent] = useState("");
  const [next, setNext] = useState("");
  const [confirm, setConfirm] = useState("");
  const [saving, setSaving] = useState(false);

  async function handleSubmit(event: React.FormEvent) {
    event.preventDefault();

    if (!isSupabaseConfigured()) {
      push(p.notConfigured, "error");
      return;
    }
    if (next.length < 8) {
      push(p.tooShort, "error");
      return;
    }
    if (next !== confirm) {
      push(p.mismatch, "error");
      return;
    }
    if (next === current) {
      push(p.sameAsCurrent, "error");
      return;
    }

    setSaving(true);
    try {
      const supabase = createClient();
      const {
        data: { user },
      } = await supabase.auth.getUser();

      if (!user?.email) {
        push(p.notSignedIn, "error");
        return;
      }

      // Re-authenticate first so a wrong current password never changes anything.
      const { error: verifyError } = await supabase.auth.signInWithPassword({
        email: user.email,
        password: current,
      });
      if (verifyError) {
        push(p.wrongCurrent, "error");
        return;
      }

      const { error } = await supabase.auth.updateUser({ password: next });
      if (error) {
        push(error.message, "error");
        return;
      }

      push(p.updated, "success");
      setCurrent("");
      setNext("");
      setConfirm("");
    } catch {
      push(p.failed, "error");
    } finally {
      setSaving(false);
    }
  }

  return (
    <div>
      <PageHeader eyebrow={p.eyebrow} title={p.title} subtitle={p.subtitle} />

      <form
        onSubmit={handleSubmit}
        className="rounded-[1.75rem] border border-white bg-white/90 shadow-card-elevated p-6 sm:p-8 backdrop-blur-sm relative overflow-hidden max-w-xl"
      >
        <div className="absolute inset-x-10 top-0 h-px bg-gradient-to-r from-transparent via-primary/40 to-transparent" />
        <div className="space-y-5">
          <PasswordField
            id="current-password"
            label={p.current}
            value={current}
            onChange={setCurrent}
            autoComplete="current-password"
            showLabel={p.showPassword}
            hideLabel={p.hidePassword}
          />
          <PasswordField
            id="new-password"
            label={p.new}
            value={next}
            onChange={setNext}
            autoComplete="new-password"
            showLabel={p.showPassword}
            hideLabel={p.hidePassword}
          />
          <PasswordField
            id="confirm-password"
            label={p.confirm}
            value={confirm}
            onChange={setConfirm}
            autoComplete="new-password"
            showLabel={p.showPassword}
            hideLabel={p.hidePassword}
          />
        </div>
        <p className="mt-4 text-xs text-slate">{p.hint}</p>
        <button
          type="submit"
          disabled={saving}
          className="btn-gradient w-full mt-5 disabled:cursor-wait disabled:opacity-70"
        >
          {saving ? p.saving : p.save}
        </button>
      </form>
    </div>
  );
}
