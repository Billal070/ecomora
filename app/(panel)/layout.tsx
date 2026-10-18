import { cookies } from "next/headers";
import { redirect } from "next/navigation";
import PanelNav from "@/components/panel/PanelNav";
import { ToastProvider } from "@/components/panel/Toast";
import DemoBanner from "@/components/panel/DemoBanner";
import ReferralLinker from "@/components/panel/ReferralLinker";
import { DEMO_COOKIE_NAME, verifyDemoSession } from "@/lib/demo-auth";
import { createClient, hasSessionCookies, isSupabaseConfigured } from "@/lib/supabase/server";

export default async function PanelLayout({ children }: { children: React.ReactNode }) {
  // Real Supabase session takes precedence; the temporary demo session is
  // honoured only where demo auth is enabled (never in production).
  let authenticatedEmail: string | null = null;
  let isDemo = false;

  const cookieStore = await cookies();

  if (isSupabaseConfigured() && hasSessionCookies(cookieStore.getAll())) {
    const supabase = await createClient();
    let user = (await supabase.auth.getUser()).data.user ?? null;
    if (!user) {
      // Retry once: with session cookies present, a failed first check is
      // more likely a transient Auth-service/network blip than a logout.
      // Never treat a single failure as signed-out.
      user = (await supabase.auth.getUser()).data.user ?? null;
    }
    if (user?.email) {
      authenticatedEmail = user.email;
    }
  }

  if (!authenticatedEmail) {
    // DEMO-AUTH: temporary demo session indicator. Delete with the demo-auth cleanup.
    const token = cookieStore.get(DEMO_COOKIE_NAME)?.value;
    const session = verifyDemoSession(token);
    if (session) {
      authenticatedEmail = session.email;
      isDemo = true;
    }
  }

  if (!authenticatedEmail) {
    redirect("/login");
  }

  return (
    <ToastProvider>
      <ReferralLinker />
      <div className="min-h-screen bg-gradient-to-b from-[#BFDBFE]/50 via-pale to-surface">
        <PanelNav />
        <main className="mx-auto w-full max-w-6xl px-4 sm:px-6 pt-20 md:pt-24 pb-24 md:pb-12">
          {isDemo && authenticatedEmail ? <DemoBanner email={authenticatedEmail} /> : null}
          {children}
        </main>
      </div>
    </ToastProvider>
  );
}
