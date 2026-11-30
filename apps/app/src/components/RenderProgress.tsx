"use client";

import { useEffect, useState } from "react";
import type { GenerationDto } from "@/lib/dto";

// The "it is being made" moment. The picture of what is coming (effect poster or the user's photo) sits blurred
// behind and sharpens as the job advances; a logo-colored ring runs round the frame; steps, a live timer and a
// smooth percentage say what is going on. deAPI progress jumps in steps, so the number eases along a time curve
// and never runs ahead of reality by much (it stops at 97% until the job is really done).

const STEPS = ["Queue", "Render", "Finish", "Save"] as const;

const LINES: Record<string, string[]> = {
  video: ["Setting up the scene", "Placing the camera", "Rendering every frame", "Adding motion", "Lighting the shot", "Polishing the details"],
  // the darkroom (Marcin's review of 30.11.2026, docs/review-2026-11-30-copy-ux.md)
  image: ["Mixing the developer", "Winding back the years", "Waiting for the safelight", "Your face is coming up in the tray", "Fixing the print", "Hanging it up to dry"],
};

/** Typical time to finish, in seconds — only for the progress curve and the hint. */
export function estimateSeconds(g: Pick<GenerationDto, "kind" | "preset" | "effect" | "seconds" | "scenes">): number {
  // Standard runs on our GPUs in seconds; GPT Image and the menu's outside models (Nano Banana, GPT Image 2.6) take longer.
  if (g.kind === "image") return g.preset === "image" ? 12 : g.preset === "image-pro" ? 60 : 40;
  if (g.kind === "talking") return 150;
  if (g.kind === "upscale") return 70;
  // A model from the menu (Seedance, Kling…) runs at its provider: about 3 minutes for 5 seconds, longer for longer clips.
  if (g.preset !== "fast" && g.preset !== "premium" && (g.kind === "text-to-video" || g.kind === "image-to-video")) return Math.round(180 * Math.max(1, g.seconds / 5) ** 0.7);
  const base = g.preset === "premium" || g.kind === "reference-to-video" ? 110 : 60;
  return Math.round(base * (g.seconds >= 10 ? 1.6 : 1) * (g.scenes > 1 ? 1.2 : 1));
}

function useNow(active: boolean) {
  const [now, setNow] = useState(() => Date.now());
  useEffect(() => {
    if (!active) return;
    const t = setInterval(() => setNow(Date.now()), 250);
    return () => clearInterval(t);
  }, [active]);
  return now;
}

/**
 * How far a job is, for the magic mirror and TimeGennie's running commentary (Marcin, 25.11.2026): the same curve as the
 * progress ring below, its seconds, its usual time, and whether it is saving or late. Keeps the tab's title on it.
 */
export function useRenderClock(g: GenerationDto | null) {
  const now = useNow(!!g);
  const est = g ? estimateSeconds(g) : 30;
  const elapsed = g ? Math.max(0, (now - new Date(g.createdAt).getTime()) / 1000) : 0;
  const curve = 97 * (1 - Math.exp(-elapsed / (est / 2.2)));
  const saving = g?.status === "SAVING";
  const pct = !g ? 0 : saving ? Math.max(98, g.progress) : Math.min(97, Math.max(g.progress, curve));
  const kind = g?.kind;
  useEffect(() => {
    if (!kind) return;
    const before = document.title;
    return () => {
      document.title = before;
    };
  }, [kind]);
  useEffect(() => {
    if (kind) document.title = `(${Math.round(pct)}%) Making your ${kind === "image" ? "picture" : "video"} | TimeGennie`;
  }, [pct, kind]);
  return { pct, elapsed, est, saving, over: elapsed > est * 1.8 };
}

const mmss = (s: number) => `${Math.floor(s / 60)}:${String(Math.floor(s % 60)).padStart(2, "0")}`;

export function RenderProgress({ g, backdrop, className = "" }: { g: GenerationDto; backdrop?: string | null; className?: string }) {
  const now = useNow(true);
  const est = estimateSeconds(g);
  const elapsed = Math.max(0, (now - new Date(g.createdAt).getTime()) / 1000);
  const curve = 97 * (1 - Math.exp(-elapsed / (est / 2.2)));
  const pct = g.status === "SAVING" ? Math.max(98, g.progress) : Math.min(97, Math.max(g.progress, curve));
  const step = g.status === "QUEUED" && g.progress <= 0 && elapsed < est * 0.25 ? 0 : g.status === "SAVING" ? 3 : pct > 80 ? 2 : 1;
  const lines = LINES[g.kind === "image" ? "image" : "video"];
  const line = step === 0 ? (g.kind === "image" ? "Dusting off the lens" : "Getting the scene ready") : step === 3 ? (g.kind === "image" ? "Stamping the year on the back" : "Almost there, saving your file") : lines[Math.floor(elapsed / 4) % lines.length];
  const blur = Math.round(28 - (pct / 100) * 20);
  const over = elapsed > est * 1.8;

  // The tab title follows the job, so it can run in the background.
  useEffect(() => {
    const before = document.title;
    return () => {
      document.title = before;
    };
  }, []);
  useEffect(() => {
    document.title = `(${Math.round(pct)}%) Making your ${g.kind === "image" ? "image" : "video"} | TimeGennie`;
  }, [pct, g.kind]);

  return (
    <div className={`render-frame relative h-full w-full overflow-hidden rounded-xl bg-bg ${className}`} role="status" aria-live="polite">
      {/* What is coming, out of focus → into focus */}
      {backdrop ? (
        // eslint-disable-next-line @next/next/no-img-element
        <img
          src={backdrop}
          alt=""
          aria-hidden="true"
          className="render-kenburns absolute inset-0 h-full w-full scale-110 object-cover opacity-70 transition-[filter] duration-1000"
          style={{ filter: `blur(${blur}px) saturate(1.2)` }}
        />
      ) : (
        <div aria-hidden="true" className="render-mesh absolute inset-0" />
      )}
      <div aria-hidden="true" className="absolute inset-0 bg-gradient-to-b from-bg/40 via-bg/55 to-bg/85" />
      <div aria-hidden="true" className="render-scan absolute inset-x-0 h-1/3" />

      <div className="relative flex h-full flex-col items-center justify-center gap-4 p-6 text-center">
        <div className="relative h-28 w-28">
          <svg viewBox="0 0 120 120" className="h-full w-full -rotate-90" aria-hidden="true">
            <defs>
              <linearGradient id={`rp-${g.id}`} x1="0" y1="0" x2="1" y2="1">
                <stop offset="0" stopColor="#d2f000" />
                <stop offset=".5" style={{ stopColor: "var(--color-cta)" }} />
                <stop offset="1" stopColor="#faff8a" />
              </linearGradient>
            </defs>
            <circle cx="60" cy="60" r="52" fill="none" stroke="rgba(255,255,255,.1)" strokeWidth="6" />
            <circle
              cx="60"
              cy="60"
              r="52"
              fill="none"
              stroke={`url(#rp-${g.id})`}
              strokeWidth="6"
              strokeLinecap="round"
              strokeDasharray={2 * Math.PI * 52}
              strokeDashoffset={2 * Math.PI * 52 * (1 - pct / 100)}
              className="transition-[stroke-dashoffset] duration-500 ease-out"
            />
          </svg>
          <span className="absolute inset-0 flex flex-col items-center justify-center">
            <span className="text-hero-title tabular-nums">{Math.round(pct)}%</span>
            <span className="text-xs tabular-nums text-muted">{mmss(elapsed)}</span>
          </span>
        </div>

        <p key={line} className="render-line text-h2">
          {line}
          <span className="render-dots" aria-hidden="true" />
        </p>

        <ol className="flex flex-wrap items-center justify-center gap-1" aria-label="Steps">
          {STEPS.map((s, i) => (
            <li key={s} className="flex items-center gap-1">
              <span
                className={`whitespace-nowrap rounded-full px-2 py-0.5 text-[11px] font-medium transition ${
                  i < step ? "bg-accent/20 text-accent" : i === step ? "bg-[image:var(--gradient)] text-accent-ink" : "bg-white/5 text-faint"
                }`}
                aria-current={i === step ? "step" : undefined}
              >
                {i < step ? "✓ " : ""}
                {s}
              </span>
              {i < STEPS.length - 1 && <span className={`h-px w-2 ${i < step ? "bg-accent/60" : "bg-white/15"}`} aria-hidden="true" />}
            </li>
          ))}
        </ol>

        <p className="max-w-[300px] text-xs leading-relaxed text-muted">
          {over
            ? "Taking longer than usual. Sorry, that's on my side. It keeps going, and if it fails you get the Moments back."
            : `Usually about ${est < 90 ? `${Math.max(10, Math.round(est / 10) * 10)} seconds` : `${Math.round(est / 60)} minutes`}. You can leave this page: it keeps going and lands in My album.`}
        </p>
      </div>
    </div>
  );
}

/** Wraps a finished result: a short reveal (light flash + spark ring) the first time it appears. */
export function Reveal({ children, className = "" }: { children: React.ReactNode; className?: string }) {
  return (
    <div className={`render-reveal relative h-full w-full ${className}`}>
      {children}
      <span aria-hidden="true" className="render-flash pointer-events-none absolute inset-0" />
      <span aria-hidden="true" className="render-sparks pointer-events-none absolute inset-0" />
    </div>
  );
}

/** When the tab is in the background and a job finishes, say so in the title. */
export function useDoneTitle(done: boolean) {
  useEffect(() => {
    if (!done || !document.hidden) return;
    const before = document.title;
    document.title = "✓ Ready | TimeGennie";
    const back = () => !document.hidden && (document.title = before);
    document.addEventListener("visibilitychange", back);
    return () => document.removeEventListener("visibilitychange", back);
  }, [done]);
}
