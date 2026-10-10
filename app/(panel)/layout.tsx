import PanelNav from "@/components/panel/PanelNav";
import { ToastProvider } from "@/components/panel/Toast";

export default function PanelLayout({ children }: { children: React.ReactNode }) {
  return (
    <ToastProvider>
      <div className="min-h-screen bg-gradient-to-b from-[#BFDBFE]/50 via-pale to-surface">
        <PanelNav />
        <main className="mx-auto w-full max-w-6xl px-4 sm:px-6 pt-24 md:pt-28 pb-28 md:pb-16">
          {children}
        </main>
      </div>
    </ToastProvider>
  );
}
