"use client";

// The picture's shape for where it will be posted (Marcin, 30.11.2026). One icon button in the photo's corner (short of
// room: an icon, the name kept as its label, 44 px on a phone); it opens a list where each shape is drawn, not only
// named (applamp rule "Settings are shown, not only named"). FormatSheet shows the shape around the photo.
import { useEffect, useRef, useState, type ReactNode } from "react";
import { FORMATS, formatOf, type Format } from "@/lib/eras/formats";

/** A shape drawn at its own ratio, inside a square of `size` px. */
export function FormatGlyph({ f, size = 20 }: { f: Format; size?: number }) {
  const [w, h] = f.ratio;
  const k = (size - 4) / Math.max(w, h);
  const rw = w * k;
  const rh = h * k;
  return (
    <svg width={size} height={size} viewBox={`0 0 ${size} ${size}`} fill="none" aria-hidden="true">
      <rect x={(size - rw) / 2} y={(size - rh) / 2} width={rw} height={rh} rx={1.5} stroke="currentColor" strokeWidth={1.5} />
    </svg>
  );
}

export function FormatPicker({ value, onChange }: { value: string; onChange: (id: string) => void }) {
  const [open, setOpen] = useState(false);
  const box = useRef<HTMLDivElement>(null);
  const trigger = useRef<HTMLButtonElement>(null);
  const list = useRef<HTMLDivElement>(null);
  const f = formatOf(value);
  // the list fits the room between the header and the pill (low-resolution review: at 320 x 568 it rose off the screen)
  const [room, setRoom] = useState<number | null>(null);
  // a radio group in a popup (review round 3): focus goes to the chosen shape on open and back to the pill on close;
  // the arrows move the choice; Esc closes and marks the key as used, so the tour behind does not close too
  const close = (refocus = true) => {
    setOpen(false);
    if (refocus) requestAnimationFrame(() => trigger.current?.focus());
  };
  useEffect(() => {
    if (!open) return;
    const t = trigger.current?.getBoundingClientRect();
    if (t) setRoom(Math.max(160, Math.round(t.top - 64 - 16)));
    list.current?.querySelector<HTMLElement>('[aria-checked="true"]')?.focus();
    const away = (e: PointerEvent) => !box.current?.contains(e.target as Node) && close(false);
    const esc = (e: KeyboardEvent) => {
      if (e.key !== "Escape") return;
      e.preventDefault();
      close();
    };
    window.addEventListener("pointerdown", away);
    window.addEventListener("keydown", esc, true);
    return () => {
      window.removeEventListener("pointerdown", away);
      window.removeEventListener("keydown", esc, true);
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [open]);
  const onArrows = (e: React.KeyboardEvent) => {
    const i = FORMATS.findIndex((x) => x.id === f.id);
    const by = e.key === "ArrowDown" || e.key === "ArrowRight" ? 1 : e.key === "ArrowUp" || e.key === "ArrowLeft" ? -1 : 0;
    if (!by) return;
    e.preventDefault();
    const next = FORMATS[(i + by + FORMATS.length) % FORMATS.length];
    onChange(next.id);
    requestAnimationFrame(() => list.current?.querySelector<HTMLElement>(`[data-id="${next.id}"]`)?.focus());
  };
  return (
    <div ref={box} className="absolute bottom-4 left-4 z-10">
      <button
        ref={trigger}
        type="button"
        onClick={() => (open ? close() : setOpen(true))}
        aria-expanded={open}
        aria-haspopup="dialog"
        aria-label={`Shape: ${f.name}, ${f.ratio.join(":")}`}
        title={`Shape: ${f.name}, ${f.ratio.join(":")}`}
        className="inline-flex h-11 items-center gap-1.5 rounded-full bg-ink/70 pl-3 pr-3.5 text-[12px] font-semibold text-bg backdrop-blur transition hover:bg-ink/85"
      >
        <FormatGlyph f={f} />
        <span className="font-mono">{f.ratio.join(":")}</span>
      </button>
      {open && (
        <div ref={list} role="radiogroup" aria-label="Shape of the picture" onKeyDown={onArrows} style={room ? { maxHeight: room } : undefined} className="absolute bottom-full left-0 mb-2 w-[min(15rem,calc(100vw-96px))] overflow-y-auto overscroll-contain rounded-lg border border-line bg-raised p-1.5 shadow-xl">
          {FORMATS.map((x) => (
            <button
              key={x.id}
              type="button"
              role="radio"
              data-id={x.id}
              aria-checked={x.id === f.id}
              tabIndex={x.id === f.id ? 0 : -1}
              onClick={() => {
                onChange(x.id);
                close();
              }}
              className={`flex w-full items-center gap-3 rounded-sm px-2.5 py-2 text-left transition ${x.id === f.id ? "bg-select text-select-ink" : "text-ink hover:bg-line/50"}`}
            >
              <span className="flex h-7 w-7 shrink-0 items-center justify-center">
                <FormatGlyph f={x} size={26} />
              </span>
              <span className="min-w-0 flex-1">
                <span className="flex items-baseline justify-between gap-2 text-[13px] font-semibold">
                  {x.name}
                  <span className="font-mono text-[11px] opacity-70">{x.ratio.join(":")}</span>
                </span>
                <span className="block text-[11px] leading-4 opacity-75">{x.use}</span>
              </span>
            </button>
          ))}
        </div>
      )}
    </div>
  );
}

/** The picture's shape inside the photo's 4:5 mount. The edit model doesn't crop: it keeps the whole photo and
 *  draws the rest of the scene to fill the shape, so the photo shows whole (contain) and the bands the model will fill
 *  are hatched. Nothing changes for the mount's own 4:5. */
export function FormatSheet({ value, frame = [4, 5], children }: { value: string; frame?: [number, number]; children: ReactNode }) {
  const [w, h] = formatOf(value).ratio;
  if (w * frame[1] === h * frame[0]) return <>{children}</>;
  const wider = w / h > frame[0] / frame[1];
  return (
    <span className="absolute inset-0 flex items-center justify-center bg-raised">
      <span
        className={`relative ${wider ? "w-full" : "h-full"} overflow-hidden rounded-[2px]`}
        style={{ aspectRatio: `${w} / ${h}`, backgroundImage: "repeating-linear-gradient(135deg, color-mix(in srgb, var(--color-ink) 14%, transparent) 0 1px, transparent 1px 7px)", backgroundColor: "var(--color-line)" }}
        title="The time fills the hatched part around your photo"
      >
        {children}
      </span>
    </span>
  );
}
