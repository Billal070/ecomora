// ─────────────────────────────────────────────────────────────────────────────
// TEMPORARY DEMO AUTHENTICATION — DEVELOPMENT ONLY
// ─────────────────────────────────────────────────────────────────────────────
// Purpose: allow testing the user panel while real authentication is built.
// This module is intentionally isolated so it can be deleted cleanly when
// Supabase Authentication is integrated. Removal checklist:
//   1. Delete this file, `app/api/auth/`, and `components/panel/DemoBanner.tsx`
//   2. Revert the demo hooks in `app/login/page.tsx`, `app/(panel)/layout.tsx`
//      and `app/(panel)/profile/page.tsx` (each hook is marked with DEMO-AUTH)
//   3. Remove the `panel.demoBanner` keys from the translation dictionaries
//
// SECURITY: demo sign-in is enforced server-side by `isDemoAuthEnabled()`.
// It returns true ONLY when NOT running on Vercel AND NOT in production.
// The login API route rejects every request otherwise, so these credentials
// can never authenticate on a deployed site — even if the UI were bypassed.
// ─────────────────────────────────────────────────────────────────────────────
// SERVER ONLY — never import this module in a client component.
// ─────────────────────────────────────────────────────────────────────────────

import { createHmac, timingSafeEqual } from "node:crypto";

export const DEMO_COOKIE_NAME = "ecomora_demo_session";
const DEMO_SESSION_TTL_MS = 12 * 60 * 60 * 1000;

// Demo identifier shown in the UI (not secret). The password is intentionally
// NOT exported — it is only compared inside `checkDemoCredentials()`.
export const DEMO_ACCOUNT_EMAIL = "admin@gmail.com";
const DEMO_ACCOUNT_PASSWORD = "1234admin";

export function isDemoAuthEnabled(): boolean {
  if (process.env.VERCEL) return false;
  return process.env.NODE_ENV !== "production";
}

function getSecret(): string {
  return process.env.DEMO_SESSION_SECRET || "ecomora-dev-only-demo-secret";
}

interface DemoPayload {
  sub: string;
  email: string;
  iat: number;
  exp: number;
}

function base64UrlEncode(input: string): string {
  return Buffer.from(input, "utf8").toString("base64url");
}

function base64UrlDecode(input: string): string {
  return Buffer.from(input, "base64url").toString("utf8");
}

function sign(encoded: string): string {
  return createHmac("sha256", getSecret()).update(encoded).digest("base64url");
}

export function createDemoSession(email: string): string {
  const now = Date.now();
  const payload: DemoPayload = {
    sub: "demo",
    email,
    iat: now,
    exp: now + DEMO_SESSION_TTL_MS,
  };
  const encoded = base64UrlEncode(JSON.stringify(payload));
  return `${encoded}.${sign(encoded)}`;
}

export function verifyDemoSession(token: string | undefined | null): { email: string } | null {
  if (!token) return null;
  // Sessions are never valid where demo auth is disabled.
  if (!isDemoAuthEnabled()) return null;
  const dot = token.indexOf(".");
  if (dot <= 0) return null;
  const encoded = token.slice(0, dot);
  const signature = token.slice(dot + 1);
  const expected = sign(encoded);
  const a = Buffer.from(signature, "utf8");
  const b = Buffer.from(expected, "utf8");
  if (a.length !== b.length || !timingSafeEqual(a, b)) return null;
  try {
    const payload = JSON.parse(base64UrlDecode(encoded)) as DemoPayload;
    if (payload.sub !== "demo") return null;
    if (typeof payload.exp !== "number" || Date.now() > payload.exp) return null;
    if (payload.email !== DEMO_ACCOUNT_EMAIL) return null;
    return { email: payload.email };
  } catch {
    return null;
  }
}

export function checkDemoCredentials(email: string, password: string): boolean {
  return email.trim().toLowerCase() === DEMO_ACCOUNT_EMAIL && password === DEMO_ACCOUNT_PASSWORD;
}
