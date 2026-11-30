"use client";

import { useEffect, useRef, useState } from "react";
import type { Guest, Me } from "./useGenerations";

// Who is looking, for a page that shows other people's work (Explore): the account for the header, or what a visitor
// needs to be offered sign-in. Asked once; a visitor is asked again on the way back to the tab, because the email link
// signs in from another one.
export function useAccount() {
  const [me, setMe] = useState<Me | null>(null);
  const [guest, setGuest] = useState<Guest | null>(null);
  const [loaded, setLoaded] = useState(false);
  const signedOut = useRef(false);

  useEffect(() => {
    let alive = true;
    const load = async () => {
      const m = await fetch("/api/me", { cache: "no-store" })
        .then((r) => (r.ok ? r.json() : null))
        .catch(() => null);
      if (!alive || !m) return;
      signedOut.current = !!m.guest;
      if (m.guest) {
        setGuest(m);
        setMe(null);
      } else {
        setGuest(null);
        setMe(m);
      }
      setLoaded(true);
    };
    load();
    const onBack = () => {
      if (signedOut.current && document.visibilityState === "visible") load();
    };
    window.addEventListener("focus", onBack);
    document.addEventListener("visibilitychange", onBack);
    return () => {
      alive = false;
      window.removeEventListener("focus", onBack);
      document.removeEventListener("visibilitychange", onBack);
    };
  }, []);

  return { me, guest, loaded };
}
