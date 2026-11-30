"use client";

import Link from "next/link";
import { useState } from "react";
import type { Me } from "./useGenerations";

// "Collect Moments": the gold pill. In dev it plays a simulated rewarded ad and calls /api/rewards/ad;
// the real rewarded ads come with the mobile app (AdMob), so elsewhere it links to /credits, which explains.
export function CollectStardust({ me, onCollected, className = "", size = "md", hint = true }: { me: Me | null; onCollected?: (balance: number) => void; className?: string; size?: "md" | "lg"; hint?: boolean }) {
  // lg = the large button size, the same as the primary buttons next to it.
  const pill = size === "lg" ? "btn-currency currency btn-lg" : "btn-currency currency";
  const [state, setState] = useState<"idle" | "watching" | "done" | "error">("idle");
  const [msg, setMsg] = useState<string | null>(null);
  const ad = me?.adReward;

  if (!ad?.dev || !onCollected) {
    return (
      <Link href="/credits" className={`${pill} ${className}`}>
        Get Moments
      </Link>
    );
  }

  async function watch() {
    if (!ad) return;
    setState("watching");
    setMsg(null);
    await new Promise((r) => setTimeout(r, 1500)); // stands in for the ad
    const r = await fetch("/api/rewards/ad", { method: "POST" });
    const j = (await r.json().catch(() => ({}))) as { ok?: boolean; balance?: number; amount?: number; error?: string };
    if (!r.ok || !j.ok) {
      setState("error");
      setMsg(j.error ?? "That didn't work. Try again.");
      return;
    }
    setState("done");
    setMsg(`+${j.amount} Moments collected`);
    if (typeof j.balance === "number") onCollected?.(j.balance);
    setTimeout(() => setState("idle"), 2000);
  }

  const none = ad.left <= 0;
  return (
    <span className={`inline-flex flex-col items-start gap-1 ${className}`}>
      <button type="button" onClick={watch} disabled={none || state === "watching"} className={pill} title={none ? "That is all the ads for today" : `Watch an ad, get ${ad.amount} Moments`}>
        {state === "watching" ? "Watching the ad…" : state === "done" ? msg : none ? "All ads watched today" : `Watch an ad for ${ad.amount} Moments`}
      </button>
      {(hint || state === "error") && <span className="text-xs text-faint">{state === "error" ? msg : `${ad.left} of ${ad.perDay} ads left today, simulated in dev`}</span>}
    </span>
  );
}
