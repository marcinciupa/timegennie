"use client";

import { useSyncExternalStore, type ReactNode } from "react";

// Masonry that fills every column. CSS `columns` pours items left to right up to a balanced height,
// so a few tall tiles end up two per column with the right side of the page empty. Here each tile
// goes into the column that is shortest so far, its height guessed from the aspect ratio (the columns
// share one width, so a 9:16 tile counts 16/9, a 1:1 tile 1, plus the caption under it).
// The reading order stays newest first, left to right, as far as the heights allow.

type Columns = { base: number; sm?: number; lg?: number; xl?: number };
const BREAK = { sm: 640, lg: 1024, xl: 1280 } as const;

function subscribe(cb: () => void) {
  const lists = Object.values(BREAK).map((px) => window.matchMedia(`(min-width: ${px}px)`));
  lists.forEach((l) => l.addEventListener("change", cb));
  return () => lists.forEach((l) => l.removeEventListener("change", cb));
}

function useColumnCount(c: Columns) {
  return useSyncExternalStore(
    subscribe,
    () => {
      const w = window.innerWidth;
      return (w >= BREAK.xl && c.xl) || (w >= BREAK.lg && c.lg) || (w >= BREAK.sm && c.sm) || c.base;
    },
    () => c.base, // the server does not know the window; the phone count renders first, then the real one
  );
}

/** Height of a tile of width 1: the picture by its aspect, plus the caption line under it. */
export function tileWeight(aspect: string | null | undefined, caption = 0.15) {
  const [w, h] = (aspect ?? "").split(":").map(Number);
  return (w && h ? h / w : 9 / 16) + caption;
}

export function Masonry<T>({ items, columns, gap, keyOf, weight, render }: { items: T[]; columns: Columns; gap: string; keyOf: (it: T) => string; weight: (it: T) => number; render: (it: T) => ReactNode }) {
  const n = useColumnCount(columns);
  const cols: T[][] = Array.from({ length: n }, () => []);
  const heights = new Array<number>(n).fill(0);
  for (const it of items) {
    let k = 0;
    for (let i = 1; i < n; i++) if (heights[i] < heights[k] - 1e-6) k = i;
    cols[k].push(it);
    heights[k] += weight(it);
  }
  return (
    <div className={`grid ${gap}`} style={{ gridTemplateColumns: `repeat(${n}, minmax(0, 1fr))` }}>
      {cols.map((col, i) => (
        <div key={i} className={`flex min-w-0 flex-col ${gap}`}>
          {col.map((it) => (
            <div key={keyOf(it)}>{render(it)}</div>
          ))}
        </div>
      ))}
    </div>
  );
}
