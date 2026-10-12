// Explicit persistent-session cookie defaults for every Supabase client.
// The @supabase/ssr library already persists session cookies with a long
// lifetime; these explicit defaults document the intended behaviour and keep
// it correct if library defaults ever change:
//
//   * path "/" + SameSite=Lax  → cookies travel on every same-site
//     navigation, refresh, and top-level return visit.
//   * Secure only on HTTPS/production → http://localhost keeps working
//     (Secure cookies are rejected on plain http), production stays safe.
//   * maxAge 30 days → the browser keeps the session across restarts until
//     explicit logout or refresh-token expiry. NOTE: this library version
//     enforces its own longer maxAge underneath; this value documents intent
//     and applies wherever the library honours caller options.
//
// These defaults are spread UNDER any options Supabase itself supplies, so a
// shorter lifetime chosen by Supabase (e.g. short-lived PKCE verifiers, or
// maxAge: 0 when clearing on logout) always wins and is never overridden.

export const SESSION_COOKIE_MAX_AGE = 60 * 60 * 24 * 30; // 30 days

export interface SessionCookieDefaults {
  path: "/";
  sameSite: "lax";
  secure: boolean;
  maxAge: number;
}

function shouldUseSecureCookies(): boolean {
  if (typeof process !== "undefined" && process.env?.NODE_ENV === "production") {
    return true;
  }
  if (typeof window !== "undefined" && window.location.protocol === "https:") {
    return true;
  }
  return false;
}

export function sessionCookieDefaults(): SessionCookieDefaults {
  return {
    path: "/",
    sameSite: "lax",
    secure: shouldUseSecureCookies(),
    maxAge: SESSION_COOKIE_MAX_AGE,
  };
}
