import { cookies } from "next/headers";
import PanelNav from "@/components/panel/PanelNav";
import { ToastProvider } from "@/components/panel/Toast";
import DemoBanner from "@/components/panel/DemoBanner";
import { DEMO_COOKIE_NAME, verifyDemoSession } from "@/lib/demo-auth";

export default async function PanelLayout({ children }: { children: React.ReactNode }) {
  // DEMO-AUTH: temporary demo session indicator. Delete with the demo-auth cleanup.
  const token = (await cookies()).get(DEMO_COOKIE_NAME)?.value;
  const session = verifyDemoSession(token);

  return (
    <ToastProvider>
      <div className="min-h-screen bg-gradient-to-b from-[#BFDBFE]/50 via-pale to-surface">
        <PanelNav />
        <main className="mx-auto w-full max-w-6xl px-4 sm:px-6 pt-24 md:pt-28 pb-28 md:pb-16">
          {session ? <DemoBanner email={session.email} /> : null}
          {children}
        </main>
      </div>
    </ToastProvider>
  );
}
