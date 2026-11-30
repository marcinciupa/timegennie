"use client";

import { useEffect, useState } from "react";

// Ids of effects paused in admin → Effects. Empty until loaded, so nothing flickers away on a normal day.
export function usePausedEffects(): Set<string> {
  const [paused, setPaused] = useState<Set<string>>(new Set());
  useEffect(() => {
    let alive = true;
    fetch("/api/effects/paused")
      .then((r) => r.json())
      .then((j) => alive && setPaused(new Set(j.paused ?? [])))
      .catch(() => {});
    return () => {
      alive = false;
    };
  }, []);
  return paused;
}
