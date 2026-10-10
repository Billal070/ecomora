import { NextRequest, NextResponse } from "next/server";
import {
  DEMO_ACCOUNT_EMAIL,
  DEMO_COOKIE_NAME,
  checkDemoCredentials,
  createDemoSession,
  isDemoAuthEnabled,
} from "@/lib/demo-auth";

const SESSION_MAX_AGE = 12 * 60 * 60;

// Reports whether temporary demo sign-in is available in this environment.
// The password is never exposed here or anywhere client-side.
export async function GET() {
  if (!isDemoAuthEnabled()) {
    return NextResponse.json({ enabled: false });
  }
  return NextResponse.json({ enabled: true, demoEmail: DEMO_ACCOUNT_EMAIL });
}

export async function POST(req: NextRequest) {
  if (!isDemoAuthEnabled()) {
    return NextResponse.json(
      { error: "Demo login is disabled in this environment." },
      { status: 403 }
    );
  }

  let body: { email?: unknown; password?: unknown };
  try {
    body = await req.json();
  } catch {
    return NextResponse.json({ error: "Invalid request." }, { status: 400 });
  }

  const email = typeof body.email === "string" ? body.email : "";
  const password = typeof body.password === "string" ? body.password : "";

  if (!checkDemoCredentials(email, password)) {
    return NextResponse.json({ error: "Invalid email or password." }, { status: 401 });
  }

  const res = NextResponse.json({ ok: true });
  res.cookies.set(DEMO_COOKIE_NAME, createDemoSession(DEMO_ACCOUNT_EMAIL), {
    httpOnly: true,
    sameSite: "lax",
    path: "/",
    maxAge: SESSION_MAX_AGE,
  });
  return res;
}
