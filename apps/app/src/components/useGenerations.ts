"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import type { GenerationDto } from "@/lib/dto";

export interface Me {
  email: string | null;
  name?: string | null;
  nickname?: string | null; // set on the profile page; shown with what they share
  avatar?: string | null; // null: the letter (no Google picture, or they chose the letter)
  credits: number;
  hadCredits?: boolean;
  freeStardustLeft: number;
  freeStardustPerDay: number;
  /** Spendable now: balance + today's free Moments. */
  stardust: number;
  /** Collect Moments: rewarded ads. `dev` = the simulated ad (/api/rewards/ad) is available. */
  adReward: { amount: number; left: number; perDay: number; dev: boolean };
  isAdmin?: boolean;
}

// A visitor without an account: what the open pages need to know to offer sign-in.
export interface Guest {
  google: boolean;
  devLinks: boolean;
  freeImagesPerDay: number;
  freeStardustPerDay: number;
}

export const isRunning = (g: GenerationDto) => g.status === "QUEUED" || g.status === "PROCESSING" || g.status === "SAVING";

// Loads the user's generations and account, polls faster while anything is rendering.
export function useGenerations() {
  const [items, setItems] = useState<GenerationDto[]>([]);
  const [me, setMe] = useState<Me | null>(null);
  const [guest, setGuest] = useState<Guest | null>(null);
  const [loaded, setLoaded] = useState(false);
  const signedOut = useRef(false);
  const timer = useRef<ReturnType<typeof setTimeout> | null>(null);

  const refresh = useCallback(async () => {
    const m = await fetch("/api/me", { cache: "no-store" }).then((r) => (r.ok ? r.json() : null));
    signedOut.current = !!m?.guest;
    if (m?.guest) {
      setGuest(m);
      setMe(null);
      setItems([]);
      setLoaded(true);
      return [] as GenerationDto[];
    }
    const g = await fetch("/api/generations", { cache: "no-store" }).then((r) => (r.ok ? r.json() : { items: [] }));
    setGuest(null);
    setItems(g.items);
    if (m) setMe(m);
    setLoaded(true);
    return g.items as GenerationDto[];
  }, []);

  useEffect(() => {
    let alive = true;
    const loop = async () => {
      const list = await refresh().catch(() => [] as GenerationDto[]);
      if (!alive || signedOut.current) return; // nothing of a visitor's to watch
      if (timer.current) clearTimeout(timer.current);
      timer.current = setTimeout(loop, list.some(isRunning) ? 2500 : 15000);
    };
    loop();
    // The email link signs in from another tab. Looking again on the way back picks that up.
    const onBack = () => {
      if (signedOut.current && document.visibilityState === "visible") loop();
    };
    window.addEventListener("focus", onBack);
    document.addEventListener("visibilitychange", onBack);
    return () => {
      alive = false;
      if (timer.current) clearTimeout(timer.current);
      window.removeEventListener("focus", onBack);
      document.removeEventListener("visibilitychange", onBack);
    };
  }, [refresh]);

  const upsert = useCallback((g: GenerationDto) => setItems((prev) => [g, ...prev.filter((x) => x.id !== g.id)]), []);
  // Same item, new state (e.g. its public link): replaced where it is, the order stays.
  const patch = useCallback((g: GenerationDto) => setItems((prev) => prev.map((x) => (x.id === g.id ? g : x))), []);

  const remove = useCallback((id: string) => setItems((prev) => prev.filter((x) => x.id !== id)), []);
  return { items, me, guest, setMe, loaded, refresh, upsert, patch, remove };
}
