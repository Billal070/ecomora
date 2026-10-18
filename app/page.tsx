import { cookies } from "next/headers";
import { redirect } from "next/navigation";
import Header from "@/components/Header";
import Hero from "@/components/Hero";
import HowItWorks from "@/components/HowItWorks";
import Features from "@/components/Features";
import About from "@/components/About";
import FAQ from "@/components/FAQ";
import CTA from "@/components/CTA";
import Footer from "@/components/Footer";
import { createClient, hasSessionCookies, isSupabaseConfigured } from "@/lib/supabase/server";

export default async function Home() {
  // Signed-in users go straight to their dashboard; visitors (no session
  // cookies, or an unverifiable session) always see the public page.
  if (isSupabaseConfigured()) {
    const store = await cookies();
    if (hasSessionCookies(store.getAll())) {
      const supabase = await createClient();
      const {
        data: { user },
      } = await supabase.auth.getUser();
      if (user) {
        redirect("/home");
      }
    }
  }

  return (
    <>
      <Header />
      <main>
        <Hero />
        <HowItWorks />
        <Features />
        <About />
        <FAQ />
        <CTA />
      </main>
      <Footer />
    </>
  );
}
