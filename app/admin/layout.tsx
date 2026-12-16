import { cookies } from "next/headers";
import { redirect } from "next/navigation";
import AdminNav from "@/components/admin/AdminNav";
import { ToastProvider } from "@/components/panel/Toast";
import { createClient, hasSessionCookies, isSupabaseConfigured } from "@/lib/supabase/server";

export const metadata = {
  title: "Ecomora Admin",
};

export default async function AdminLayout({ children }: { children: React.ReactNode }) {
  const cookieStore = await cookies();

  if (!isSupabaseConfigured() || !hasSessionCookies(cookieStore.getAll())) {
    redirect("/login");
  }

  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (!user) {
    redirect("/login");
  }

  // Every admin page is gated by the database roster, not by the URL.
  const { data: isAdmin } = await supabase.rpc("is_admin");
  if (!isAdmin) {
    redirect("/home");
  }

  return (
    <ToastProvider>
      <div className="min-h-screen bg-gradient-to-b from-[#BFDBFE]/50 via-pale to-surface">
        <AdminNav email={user.email ?? "admin"} />
        <main className="mx-auto w-full max-w-7xl px-4 pb-16 pt-36 sm:px-6 md:pt-24">
          {children}
        </main>
      </div>
    </ToastProvider>
  );
}
