import type { ReactNode } from "react";

export interface TierStyle {
  grad: string;
  chip: string;
  glow: string;
}

// Static Tailwind class strings (JIT-safe): each tier keeps the blue theme but
// carries its own subtle accent. Shared by the catalogue and the owned-plan
// cards so a package looks the same everywhere.
export const TIER_STYLES: Record<string, TierStyle> = {
  bronze: {
    grad: "from-[#b45309] to-[#7c2d12]",
    chip: "bg-[#b45309]/10 text-[#b45309]",
    glow: "bg-[#b45309]/20",
  },
  copper: {
    grad: "from-[#c2410c] to-[#9a3412]",
    chip: "bg-[#c2410c]/10 text-[#c2410c]",
    glow: "bg-[#c2410c]/20",
  },
  silver: {
    grad: "from-[#64748b] to-[#475569]",
    chip: "bg-[#64748b]/10 text-[#475569]",
    glow: "bg-[#64748b]/20",
  },
  gold: {
    grad: "from-[#ca8a04] to-[#a16207]",
    chip: "bg-[#ca8a04]/10 text-[#a16207]",
    glow: "bg-[#ca8a04]/20",
  },
  elite: {
    grad: "from-primary to-primary-dark",
    chip: "bg-primary/10 text-primary",
    glow: "bg-primary/20",
  },
  pro: {
    grad: "from-secondary to-primary",
    chip: "bg-secondary/15 text-primary",
    glow: "bg-secondary/25",
  },
  master: {
    grad: "from-accent to-[#0d9488]",
    chip: "bg-accent/10 text-[#0d9488]",
    glow: "bg-accent/20",
  },
  legend: {
    grad: "from-navy to-[#334155]",
    chip: "bg-navy/10 text-navy",
    glow: "bg-navy/20",
  },
};

export const FALLBACK_STYLE: TierStyle = {
  grad: "from-primary to-primary-dark",
  chip: "bg-primary/10 text-primary",
  glow: "bg-primary/20",
};

export function getTierStyle(slug: string | null | undefined): TierStyle {
  return (slug ? TIER_STYLES[slug] : undefined) ?? FALLBACK_STYLE;
}

export const GemIcon: ReactNode = (
  <svg className="h-5 w-5" fill="none" viewBox="0 0 24 24" strokeWidth={1.6} stroke="currentColor">
    <path
      strokeLinecap="round"
      strokeLinejoin="round"
      d="M6 3.75h12l3 5.25-9 11.25L3 9l3-5.25zM3 9h18M9 3.75L7.5 9l4.5 11.25L16.5 9 15 3.75"
    />
  </svg>
);
