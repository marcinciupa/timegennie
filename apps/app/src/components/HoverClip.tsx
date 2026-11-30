"use client";

import { useEffect, useRef, useState } from "react";

// Example clip tile: `<base>.jpg` poster, `<base>.p.mp4` silent preview (made by scripts/make-previews.sh).
// The video exists only while it should play, which keeps pages with dozens of examples light:
// on hover with a mouse; while in view on touch screens (a finger cannot hover) or when `autoplay` is set.
export function HoverClip({ base, alt, className = "", eager = false, autoplay = false }: { base: string; alt: string; className?: string; eager?: boolean; autoplay?: boolean }) {
  const root = useRef<HTMLSpanElement>(null);
  const [hover, setHover] = useState(false);
  const [inView, setInView] = useState(false);
  const [playing, setPlaying] = useState(false);

  useEffect(() => {
    if (!autoplay && !window.matchMedia("(pointer: coarse)").matches) return;
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    if ((navigator as Navigator & { connection?: { saveData?: boolean } }).connection?.saveData) return;
    const el = root.current;
    if (!el) return;
    const io = new IntersectionObserver(([e]) => setInView(e.isIntersecting), { threshold: 0.6 });
    io.observe(el);
    return () => io.disconnect();
  }, [autoplay]);

  const show = hover || inView;
  useEffect(() => {
    if (!show) setPlaying(false);
  }, [show]);
  return (
    <span
      ref={root}
      className={`absolute inset-0 ${className}`}
      onPointerEnter={(e) => e.pointerType === "mouse" && setHover(true)}
      onPointerLeave={() => setHover(false)}
    >
      {/* eslint-disable-next-line @next/next/no-img-element */}
      <img src={`${base}.jpg`} alt={alt} loading={eager ? "eager" : "lazy"} decoding="async" className="absolute inset-0 h-full w-full object-cover" />
      {show && (
        <video
          src={`${base}.p.mp4`}
          muted
          loop
          autoPlay
          playsInline
          onPlaying={() => setPlaying(true)}
          // Safari decides on autoplay from the property, which React sets after the element exists.
          ref={(v) => {
            if (v) v.muted = true;
          }}
          className={`absolute inset-0 h-full w-full object-cover transition-opacity duration-300 ${playing ? "opacity-100" : "opacity-0"}`}
        />
      )}
    </span>
  );
}
