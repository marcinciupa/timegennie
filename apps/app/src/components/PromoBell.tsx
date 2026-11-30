"use client";

import Link from "next/link";
import { useEffect, useRef, useState } from "react";
import { currentPromo, type Promo } from "./promos";
import { clientPreviewDate } from "@/lib/seasonPreview";

// What is new, behind a bell, on phones (as NitroGennie's PromoBell, Marcin 23.11.2026): the promo bar would take a
// strip off the top of every phone screen, so there its news waits next to the Moments amount. A dot marks a campaign
// not opened yet; it goes once the card was seen and comes back with the next campaign (by name).
const SEEN = "timegennie.promo.seen";

/** Nothing when no campaign runs (PROMO is null). */
export function PromoBell({ className = "" }: { className?: string }) {
  // read after mount: the server cannot see a dev preview cookie, so the first render must match it (no hydration issue)
  const [CURRENT, setCurrent] = useState<Promo | null>(null);
  useEffect(() => setCurrent(currentPromo(clientPreviewDate())), []);
  return CURRENT ? <Bell promo={CURRENT} className={className} /> : null;
}

function Bell({ promo: PROMO, className }: { promo: Promo; className: string }) {
  const [open, setOpen] = useState(false);
  const [fresh, setFresh] = useState(false);
  const box = useRef<HTMLDivElement>(null);
  useEffect(() => {
    try {
      setFresh(localStorage.getItem(SEEN) !== PROMO.name);
    } catch {
      setFresh(true);
    }
  }, []);
  useEffect(() => {
    if (!open) return;
    const away = (e: PointerEvent) => {
      if (!box.current?.contains(e.target as Node)) setOpen(false);
    };
    const esc = (e: KeyboardEvent) => e.key === "Escape" && setOpen(false);
    document.addEventListener("pointerdown", away);
    document.addEventListener("keydown", esc);
    return () => {
      document.removeEventListener("pointerdown", away);
      document.removeEventListener("keydown", esc);
    };
  }, [open]);
  const show = () => {
    setOpen((v) => !v);
    if (fresh) {
      setFresh(false);
      try {
        localStorage.setItem(SEEN, PROMO.name);
      } catch {
        /* private mode: the dot comes back next time */
      }
    }
  };
  return (
    <div ref={box} className={`relative ${className}`}>
      <button type="button" onClick={show} aria-expanded={open} aria-label={fresh ? `What's new: ${PROMO.name}, not seen yet` : "What's new"} className="relative flex h-8 w-8 items-center justify-center rounded-md bg-raised text-ink">
        {/* Phosphor Bell, bold */}
        <svg width="18" height="18" viewBox="0 0 256 256" fill="currentColor" aria-hidden="true">
          <path d="M225.29 165.93C216.61 151 212 129.57 212 104a84 84 0 0 0-168 0c0 25.58-4.59 47-13.27 61.93a20.08 20.08 0 0 0-.07 20.07A19.77 19.77 0 0 0 48 196h36.18a44 44 0 0 0 87.64 0H208a19.77 19.77 0 0 0 17.31-10 20.08 20.08 0 0 0-.02-20.07M128 212a20 20 0 0 1-19.6-16h39.2a20 20 0 0 1-19.6 16m-73.34-40C63.51 154 68 131.14 68 104a60 60 0 0 1 120 0c0 27.13 4.48 50 13.33 68Z" />
        </svg>
        {fresh && <span className="absolute right-1.5 top-1.5 h-2 w-2 rounded-full" style={{ background: PROMO.light }} />}
      </button>
      {open && (
        <div role="dialog" aria-label={PROMO.name} className="fixed inset-x-3 top-[72px] z-40 flex flex-col items-start gap-2 rounded-lg p-4 text-white shadow-lg" /* phones: the card spans the screen under the header */ style={{ background: PROMO.background, textShadow: "0 1px 2px rgba(27,33,73,.45)" }}>
          {/* the same campaign as the bar: its name, its two sentences, the three midnights, one way in (no "New" chip:
              that is for off-stage mods) */}
          <b className="font-display text-[28px] font-normal italic leading-tight" style={{ color: PROMO.light }}>{PROMO.name}</b>
          <span className="text-sm" style={{ color: PROMO.ink }}>{PROMO.about}</span>
          <ul className="mt-1 grid w-full grid-cols-3 gap-2">
            {PROMO.examples.map((x) => (
              <li key={x.after}>
                <Link href={x.href} onClick={() => setOpen(false)} className="relative block overflow-hidden rounded-md" aria-label={`${PROMO.word} ${x.label}: try it on my photo`}>
                  {/* eslint-disable-next-line @next/next/no-img-element */}
                  <img src={x.after} alt="" className="block aspect-[3/4] w-full object-cover" />
                  <span className="absolute right-1 top-1 rounded-sm bg-black/60 px-1 font-mono text-[10px] text-white">{x.label}</span>
                </Link>
              </li>
            ))}
          </ul>
          <Link href={PROMO.href} onClick={() => setOpen(false)} className="mt-1 inline-flex h-11 items-center rounded-full px-5 text-[13px] font-bold no-underline" style={{ background: PROMO.light, color: PROMO.dark, textShadow: "none" }}>
            Try it on my photo
          </Link>
        </div>
      )}
    </div>
  );
}
