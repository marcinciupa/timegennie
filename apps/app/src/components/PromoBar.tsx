"use client";
// The bar above the header (applamp rule "A season is promoted, not only listed"; GennieCut's promo/PromoBar.tsx and
// NitroGennie's ng/PromoBar.tsx are the pattern). Pointing at it (keyboard focus and a tap too) unfolds a panel under it,
// over the page, which never moves: two sentences on what is going on and what it costs, one "Try it on my photo"
// button and three real results with their before photos, each a way into the timeline at its stop and preset. Esc,
// leaving it or a tap outside closes it. TimeGennie's own look: the serif title, the year in mono on each result.
// The same file in apps/app and apps/web.
import { useEffect, useRef, useState } from "react";
import { currentPromo, type Promo } from "./promos";

export function PromoBar({ appUrl = "", className = "", day }: { appUrl?: string; className?: string; day?: string }) {
  const promo = currentPromo(day ? new Date(day) : undefined);
  return promo ? <Bar appUrl={appUrl} promo={promo} className={className} /> : null;
}

function Bar({ appUrl, promo, className }: { appUrl: string; promo: Promo; className: string }) {
  const [open, setOpen] = useState(false);
  const wrap = useRef<HTMLDivElement>(null);
  const shut = useRef<ReturnType<typeof setTimeout> | null>(null);
  const show = () => {
    if (shut.current) clearTimeout(shut.current);
    setOpen(true);
  };
  const hide = () => {
    if (shut.current) clearTimeout(shut.current);
    shut.current = setTimeout(() => setOpen(false), 150);
  };
  useEffect(() => {
    if (!open) return;
    const onKey = (e: KeyboardEvent) => e.key === "Escape" && setOpen(false);
    const onDown = (e: PointerEvent) => e.pointerType !== "mouse" && !wrap.current?.contains(e.target as Node) && setOpen(false);
    window.addEventListener("keydown", onKey);
    document.addEventListener("pointerdown", onDown);
    return () => {
      window.removeEventListener("keydown", onKey);
      document.removeEventListener("pointerdown", onDown);
    };
  }, [open]);
  const go = `${appUrl}${promo.href}`;
  return (
    <div
      ref={wrap}
      className={`relative z-[60] ${className}`}
      onPointerEnter={(e) => e.pointerType === "mouse" && show()}
      onPointerLeave={(e) => e.pointerType === "mouse" && hide()}
      onFocus={(e) => (e.target as HTMLElement).matches(":focus-visible") && show()}
      onBlur={(e) => !e.currentTarget.contains(e.relatedTarget as Node) && hide()}
    >
      <div
        role="region"
        aria-label={`What's on: ${promo.name}`}
        className="flex h-[34px] items-center justify-center gap-3 whitespace-nowrap px-4 text-[13px] font-semibold leading-none text-white"
        style={{ background: promo.background }}
      >
        <button type="button" aria-expanded={open} aria-controls="tg-promo-more" onClick={show} className="flex min-w-0 cursor-pointer items-center gap-2 truncate">
          <b className="font-display text-[17px] font-normal italic" style={{ color: promo.light }}>
            {promo.name}
          </b>
          <span className="truncate" style={{ color: promo.soft }}>{promo.line}</span>
        </button>
        <a href={go} className="shrink-0 rounded-full px-3 py-1 text-xs font-bold no-underline" style={{ background: promo.light, color: promo.dark }}>
          Try it
        </a>
      </div>
      <div id="tg-promo-more" hidden={!open} className="absolute inset-x-0 top-full shadow-[0_30px_60px_-20px_rgba(0,0,0,0.85)]" style={{ background: `linear-gradient(180deg, ${promo.panel}, ${promo.dark})` }}>
        <div className="mx-auto grid max-w-[1100px] gap-5 px-4 py-6 text-white sm:px-6 lg:grid-cols-[minmax(0,1fr)_auto] lg:items-center lg:gap-8">
          <div className="max-w-md">
            <p className="font-display text-3xl italic leading-tight" style={{ color: promo.light }}>
              {promo.name}
            </p>
            <p className="mt-2 text-[15px] leading-snug" style={{ color: promo.ink }}>{promo.about}</p>
            <p className="mt-1.5 text-[13px] leading-snug" style={{ color: promo.soft }}>{promo.how}</p>
            <a href={go} className="mt-4 inline-flex h-10 items-center rounded-full px-5 text-[13px] font-bold no-underline" style={{ background: promo.light, color: promo.dark }}>
              Try it on my photo
            </a>
          </div>
          <ul className="flex gap-3">
            {promo.examples.map((x) => (
              <li key={x.after} className="w-28 shrink-0 sm:w-36">
                <a href={`${appUrl}${x.href}`} className="relative block overflow-hidden rounded-lg outline-offset-2 focus-visible:outline-2" aria-label={`${promo.word} ${x.label}: try it on my photo`}>
                  {/* eslint-disable-next-line @next/next/no-img-element */}
                  <img src={`${appUrl}${x.after}`} alt="" loading="lazy" width={300} height={400} className="block aspect-[3/4] w-full object-cover" />
                  {/* eslint-disable-next-line @next/next/no-img-element */}
                  <img src={`${appUrl}${x.before}`} alt="" loading="lazy" width={150} height={200} className="absolute bottom-1.5 left-1.5 block aspect-[3/4] w-[30%] rounded-sm border border-black/50 object-cover" />
                  <span className="absolute right-1.5 top-1.5 rounded-sm bg-black/60 px-1.5 py-0.5 font-mono text-[11px] text-white">{x.label}</span>
                </a>
              </li>
            ))}
          </ul>
        </div>
      </div>
    </div>
  );
}
