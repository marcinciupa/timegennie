"use client";

// Copied to apps/web/src/components/useArrowKeys.ts for the landing's effect pages: change both.

import { useEffect, useRef } from "react";

// ← and → move through examples while one is open (Patryk 10.11: "te strzałki powinny działać, prawo-lewo").
// On the window and before anything else: the video takes the focus when the view opens or when it is clicked, and its
// own controls would spend the keys on skipping seconds. A clip of a few seconds has little to skip; the next example is
// what people want. Text fields keep their keys, and so does any key with a modifier.
export function useArrowKeys(active: boolean, onStep: (by: -1 | 1) => void) {
  const step = useRef(onStep);
  useEffect(() => {
    step.current = onStep;
  });
  useEffect(() => {
    if (!active) return;
    const onKey = (e: KeyboardEvent) => {
      if ((e.key !== "ArrowLeft" && e.key !== "ArrowRight") || e.altKey || e.ctrlKey || e.metaKey || e.shiftKey) return;
      if ((e.target as Element | null)?.closest?.("input, textarea, select, [contenteditable='true']")) return;
      e.preventDefault();
      e.stopPropagation();
      step.current(e.key === "ArrowLeft" ? -1 : 1);
    };
    window.addEventListener("keydown", onKey, true);
    return () => window.removeEventListener("keydown", onKey, true);
  }, [active]);
}
