"use client";

import { Stardust } from "./Stardust";
import { CollectStardust } from "./CollectStardust";
import type { Me } from "./useGenerations";

import { useEffect, useRef } from "react";
import { usePublicPricing } from "./usePublicPricing";

// Top-up packs (subscriptions may come later as a second option at checkout). Paying happens on /credits, where the
// buyer sees the total and ticks the withdrawal statement. Numbers: the Pricing page in the admin panel.
export function BuyCredits({ open, onClose, reason, me = null, onCollected }: { open: boolean; onClose: () => void; reason?: string; me?: Me | null; onCollected?: (balance: number) => void }) {
  const pricing = usePublicPricing();
  const PACKS = pricing.packs.map((p) => ({
    id: p.id,
    usd: p.usd,
    credits: p.credits,
    note: p.extra ? p.extra.replace(/^\+/, "").replace(/ extra$/, " extra Moments") : `About ${Math.floor(p.credits / pricing.items.edit)} pictures`,
    best: p.tag === "Most popular",
  }));
  const ref = useRef<HTMLDialogElement>(null);
  useEffect(() => {
    const d = ref.current;
    if (!d) return;
    if (open && !d.open) d.showModal();
    if (!open && d.open) d.close();
  }, [open]);

  return (
    <dialog
      ref={ref}
      onClose={onClose}
      onClick={(e) => e.target === ref.current && onClose()}
      className="m-auto w-[min(34rem,calc(100vw-2rem))] rounded-3xl border border-line bg-panel p-0 text-ink backdrop:bg-black/70 backdrop:backdrop-blur-sm"
    >
      <div className="p-6 sm:p-8">
        <div className="flex items-start justify-between gap-4">
          <div>
            <h2 className="text-xl font-semibold tracking-tight">Get Moments</h2>
            <p className="mt-1 text-sm text-muted">
              {reason ?? "Top up and use it whenever you like."} 1 Moment = $0.01.
            </p>
          </div>
          <button onClick={onClose} className="btn-ghost btn-icon shrink-0 text-muted" aria-label="Close">
            ✕
          </button>
        </div>
        {/* Collect Moments first: free, a rewarded ad at a time (simulated in dev; AdMob in the mobile app). */}
        <div className="mt-6 flex items-center justify-between gap-4 rounded-lg border border-gold/40 bg-gold/[0.06] p-4">
          <div>
            <p className="font-medium">Get Moments for free</p>
            <p className="text-sm text-muted">{me?.adReward.dev ? `Watch an ad, get ${me.adReward.amount} Moments.` : "Watch an ad in the TimeGennie app and get Moments for free."}</p>
          </div>
          <CollectStardust me={me} onCollected={onCollected} />
        </div>
        <div className="mt-3 grid gap-3">
          {PACKS.map((p) => (
            <div
              key={p.usd}
              className={`flex items-center gap-4 rounded-lg border p-4 ${p.best ? "border-accent/50 bg-accent/[0.04]" : "border-line bg-bg/40"}`}
            >
              <div className="w-16 text-h1 tabular-nums">${p.usd}</div>
              <div className="flex-1">
                <p className="font-medium tabular-nums"><Stardust n={p.credits} size={13} /></p>
                <p className="text-sm text-muted">{p.note}</p>
              </div>
              <a href={`/credits?pack=${p.id}`} className="btn-primary">
                Buy
              </a>
            </div>
          ))}
        </div>
        <p className="mt-4 text-xs text-faint">
          Moments is valid for {pricing.validityMonths} months. Every day starts with free Moments.{" "}
          <a href="/credits" className="text-accent hover:underline">
            See all options
          </a>
        </p>
      </div>
    </dialog>
  );
}
