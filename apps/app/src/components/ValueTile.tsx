"use client";

import { useCallback, useEffect, useId, useLayoutEffect, useRef, useState } from "react";
import { createPortal } from "react-dom";

// A form setting as a small tile: its name, its current value, and a short list on click. Every setting stays in view
// without "More options", and the form keeps its height, so the main button stays on the first screen.

export interface TileOption<T> {
  value: T;
  label: string;
  note?: string;
  icon?: React.ReactNode;
}

/** 2 or 4 tiles sit in two columns, 3 or 6 in three, so a row never ends with a gap. On a phone three columns cut the words, so always two, and a last odd tile takes the whole row. */
export function TileGrid({ count, children }: { count: number; children: React.ReactNode }) {
  // 5 or 7 (a model with resolutions adds one) sit in two columns, and the last takes the whole row.
  const cols =
    count === 1
      ? "grid-cols-1"
      : count % 3 === 0
        ? "grid-cols-2 sm:grid-cols-3 max-sm:[&>:last-child:nth-child(odd)]:col-span-2"
        : count % 2 === 1
          ? "grid-cols-2 [&>:last-child]:col-span-2"
          : "grid-cols-2";
  return <div className={`grid gap-2 ${cols}`}>{children}</div>;
}

const Chevron = ({ up }: { up?: boolean }) => (
  <svg width="10" height="10" viewBox="0 0 10 10" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round" className={`shrink-0 text-faint transition-transform duration-100 ${up ? "rotate-180" : ""}`} aria-hidden="true">
    <path d="m2 3.5 3 3 3-3" />
  </svg>
);

function Face({ label, value, icon }: { label: string; value: string; icon?: React.ReactNode }) {
  return (
    <span className="min-w-0 flex-1">
      <span className="block truncate text-xs leading-4 text-muted">{label}</span>
      <span className="flex items-center gap-2 text-sm font-medium leading-5">
        {icon}
        <span className="truncate">{value}</span>
      </span>
    </span>
  );
}

/** A setting that cannot change right now (several scenes fix the quality and the length). Shown, so the price makes sense. */
export function LockedTile({ label, value, why }: { label: string; value: string; why: string }) {
  return (
    <div className="value-tile" data-locked="true" title={why}>
      <Face label={label} value={value} />
    </div>
  );
}

/** A tile that opens something in the form itself, below the tiles. */
export function ToggleTile({ label, value, open, onClick, className = "" }: { label: string; value: string; open: boolean; onClick: () => void; className?: string }) {
  return (
    <button type="button" onClick={onClick} aria-expanded={open} className={`value-tile ${className}`}>
      <Face label={label} value={value} />
      <Chevron up={open} />
    </button>
  );
}

export function TileSelect<T extends string | number | boolean>({
  label,
  value,
  options,
  onChange,
  className = "",
}: {
  label: string;
  value: T;
  options: TileOption<T>[];
  onChange: (v: T) => void;
  className?: string;
}) {
  const [open, setOpen] = useState(false);
  const [place, setPlace] = useState<React.CSSProperties | null>(null);
  const button = useRef<HTMLButtonElement>(null);
  const panel = useRef<HTMLDivElement>(null);
  const id = useId();
  const current = options.find((o) => o.value === value) ?? options[0];

  const close = useCallback((focusBack: boolean) => {
    setOpen(false);
    setPlace(null);
    if (focusBack) button.current?.focus();
  }, []);

  // In a portal and placed by hand: the form column scrolls on its own, so a list positioned inside it gets clipped.
  useLayoutEffect(() => {
    if (!open || !button.current || !panel.current) return;
    const edge = 8;
    const gap = 6;
    const t = button.current.getBoundingClientRect();
    const p = panel.current.getBoundingClientRect();
    const roomBelow = window.innerHeight - t.bottom - gap - edge;
    const roomAbove = t.top - gap - edge;
    const above = p.height > roomBelow && roomAbove > roomBelow;
    setPlace({
      left: Math.max(edge, Math.min(t.left, window.innerWidth - p.width - edge)),
      maxHeight: above ? roomAbove : roomBelow,
      ...(above ? { bottom: window.innerHeight - t.top + gap } : { top: t.bottom + gap }),
    });
  }, [open]);

  useEffect(() => {
    if (place) panel.current?.querySelector<HTMLButtonElement>('[aria-selected="true"]')?.focus({ preventScroll: true });
  }, [place]);

  useEffect(() => {
    if (!open) return;
    const onDown = (e: PointerEvent) => {
      const t = e.target as Node;
      if (!panel.current?.contains(t) && !button.current?.contains(t)) close(false);
    };
    const onScroll = (e: Event) => {
      if (!panel.current?.contains(e.target as Node)) close(false);
    };
    const onResize = () => close(false);
    window.addEventListener("pointerdown", onDown);
    window.addEventListener("scroll", onScroll, true);
    window.addEventListener("resize", onResize);
    return () => {
      window.removeEventListener("pointerdown", onDown);
      window.removeEventListener("scroll", onScroll, true);
      window.removeEventListener("resize", onResize);
    };
  }, [open, close]);

  function onPanelKey(e: React.KeyboardEvent) {
    const all = Array.from(panel.current?.querySelectorAll<HTMLButtonElement>('[role="option"]') ?? []);
    const i = all.indexOf(document.activeElement as HTMLButtonElement);
    const go = (n: number) => {
      e.preventDefault();
      all[(n + all.length) % all.length]?.focus();
    };
    if (e.key === "ArrowDown") go(i + 1);
    else if (e.key === "ArrowUp") go(i - 1);
    else if (e.key === "Home") go(0);
    else if (e.key === "End") go(all.length - 1);
    else if (e.key === "Escape") {
      e.preventDefault();
      close(true);
    } else if (e.key === "Tab") close(true); // like a native select: Tab moves on from the tile
  }

  return (
    <>
      <button
        ref={button}
        type="button"
        aria-haspopup="listbox"
        aria-expanded={open}
        aria-controls={open ? id : undefined}
        onClick={() => (open ? close(false) : setOpen(true))}
        onKeyDown={(e) => {
          if (!open && (e.key === "ArrowDown" || e.key === "ArrowUp")) {
            e.preventDefault();
            setOpen(true);
          }
        }}
        className={`value-tile ${className}`}
      >
        <Face label={label} value={current.label} icon={current.icon} />
        <Chevron up={open} />
      </button>
      {open &&
        createPortal(
          <div
            ref={panel}
            id={id}
            role="listbox"
            aria-label={label}
            onKeyDown={onPanelKey}
            style={place ?? { visibility: "hidden", top: 0, left: 0 }}
            className="pop-in fixed z-40 w-[min(17rem,calc(100vw-1rem))] overflow-y-auto rounded-xl border border-line-strong bg-panel p-2 shadow-[0_24px_60px_-20px_rgba(0,0,0,0.75)]"
          >
            {options.map((o) => {
              const on = o.value === value;
              return (
                <button
                  key={String(o.value)}
                  type="button"
                  role="option"
                  aria-selected={on}
                  onClick={() => {
                    onChange(o.value);
                    close(true);
                  }}
                  className="flex min-h-11 w-full items-center gap-2 rounded-xl px-3 py-2 text-left text-sm transition-colors hover:bg-raised focus-visible:bg-raised"
                >
                  {o.icon}
                  <span className={`min-w-0 flex-1 ${on ? "font-medium text-accent" : "text-ink"}`}>
                    {o.label}
                    {o.note && <span className="block text-xs font-normal leading-4 text-muted">{o.note}</span>}
                  </span>
                  {on && (
                    <svg width="14" height="14" viewBox="0 0 14 14" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" className="shrink-0 text-accent" aria-hidden="true">
                      <path d="m3 7.5 2.75 2.75L11 4.5" />
                    </svg>
                  )}
                </button>
              );
            })}
          </div>,
          document.body,
        )}
    </>
  );
}
