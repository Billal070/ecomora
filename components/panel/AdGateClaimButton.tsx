"use client";

import { useEffect, useRef, useState } from "react";
import { useLanguage } from "../LanguageProvider";

type Phase = "idle" | "waiting" | "ready" | "claiming";

// Claim button gated by a rewarded ad. When an ad link is configured in the
// admin panel, the first click opens it and the button stays locked for the
// configured number of seconds; after that the user can claim. Without an ad
// link the claim runs immediately.
export default function AdGateClaimButton({
  adUrl,
  seconds,
  onClaim,
  disabled = false,
  completed = false,
  className = "btn-gradient w-full",
}: {
  adUrl: string;
  seconds: number;
  onClaim: () => Promise<void> | void;
  disabled?: boolean;
  completed?: boolean;
  className?: string;
}) {
  const { t } = useLanguage();
  const c = t.panel.claim;

  const [phase, setPhase] = useState<Phase>("idle");
  const [remaining, setRemaining] = useState(0);
  const timer = useRef<number | null>(null);

  useEffect(() => {
    return () => {
      if (timer.current !== null) window.clearInterval(timer.current);
    };
  }, []);

  async function claim() {
    setPhase("claiming");
    try {
      await onClaim();
    } finally {
      setPhase("idle");
    }
  }

  function handleClick() {
    if (disabled || completed) return;

    if (phase === "ready") {
      void claim();
      return;
    }
    if (phase === "waiting" || phase === "claiming") return;

    // No ad configured: claim directly.
    if (!adUrl) {
      void claim();
      return;
    }

    window.open(adUrl, "_blank", "noopener,noreferrer");
    setRemaining(seconds);
    setPhase("waiting");
    timer.current = window.setInterval(() => {
      setRemaining((prev) => {
        if (prev <= 1) {
          if (timer.current !== null) {
            window.clearInterval(timer.current);
            timer.current = null;
          }
          setPhase("ready");
          return 0;
        }
        return prev - 1;
      });
    }, 1000);
  }

  const label = completed
    ? c.completed
    : disabled
      ? c.locked
      : phase === "waiting"
        ? c.waiting.replace("{n}", String(remaining))
        : phase === "ready"
          ? c.claimNow
          : phase === "claiming"
            ? c.claiming
            : c.claim;

  return (
    <button
      type="button"
      onClick={handleClick}
      disabled={disabled || completed || phase === "waiting" || phase === "claiming"}
      className={`${className} disabled:cursor-not-allowed disabled:opacity-60`}
    >
      {label}
    </button>
  );
}
