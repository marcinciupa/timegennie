// The page's tones along the timeline: a copy of apps/app/src/lib/timeTone.ts (its toneAt), for the landing's stop pages
// (Marcin, 30.11.2026: a stop page's style changes as it does on the timeline). Change both together. On the landing the
// tone is fixed per page: toneCss(x) gives the :root rule a stop page renders, so the server sends it already toned.
// NOW_AT: where now sits on the track, from apps/app/src/lib/eras/bands.ts.
const NOW_AT = 0.57;

type Tone = Record<string, string>;
const VARS = ["bg", "low", "panel", "raised", "line", "line-strong", "muted-surface", "ink", "muted", "brand", "cta"] as const;

// the three anchors, in the order of VARS
const WARM = ["#14120F", "#1B1915", "#221F1A", "#2B2721", "#3A352D", "#4A443A", "#6B6457", "#EFE9DC", "#B3AA99", "#E8892E", "#E8892E"];
const NEUTRAL = ["#121212", "#191919", "#202020", "#282828", "#363636", "#464646", "#6A6A6A", "#EDEDED", "#ABABAB", "#FF5F45", "#FF5F45"];
const COLD = ["#0D1117", "#131A22", "#19212B", "#212B36", "#2E3A48", "#3D4B5B", "#5D6C7E", "#E5EDF5", "#A1AFC0", "#F2606F", "#F2606F"];

const hex = (h: string) => [1, 3, 5].map((i) => parseInt(h.slice(i, i + 2), 16));
const mix = (a: string, b: string, t: number) =>
  "#" + hex(a).map((v, i) => Math.round(v + (hex(b)[i] - v) * t).toString(16).padStart(2, "0")).join("");
const ease = (t: number) => t * t * (3 - 2 * t);
const RADII: Record<string, number> = { xs: 3, sm: 6, md: 10, lg: 14, xl: 18, "2xl": 22, "3xl": 28 }; // theme.css
const SHIFT = 8; // px: +8 in the far past, -8 in the far future

/** The tone at a place on the track (0 to 1): fully warm far in the past, neutral within a short reach of now,
 *  fully cold toward the far future. */
export function toneAt(x: number): Tone {
  let from = NEUTRAL;
  let to = NEUTRAL;
  let t = 0;
  let shift = 0;
  const reach = 0.04; // around now the page is plain neutral
  if (x < NOW_AT - reach) {
    to = WARM;
    t = ease(Math.min(1, (NOW_AT - reach - x) / 0.2));
    shift = SHIFT * t;
  } else if (x > NOW_AT + reach) {
    to = COLD;
    t = ease(Math.min(1, (x - NOW_AT - reach) / 0.25));
    shift = -SHIFT * t;
  }
  const out: Tone = {};
  VARS.forEach((v, i) => (out[`--color-${v}`] = mix(from[i], to[i], t)));
  for (const [k, r] of Object.entries(RADII)) out[`--radius-${k}`] = `${Math.max(2, Math.round(r + shift))}px`;
  // the loud accents follow the brand too: the header's active tab, the tab bar's diamond and the main buttons
  // (Marcin, 30.11.2026: the header's selection follows the page's style)
  const b = out["--color-brand"];
  const [r, g, bl] = hex(b);
  out["--gradient-cta"] = `linear-gradient(135deg, ${mix(b, "#FFFFFF", 0.2)}, ${b} 55%, ${mix(b, "#000000", 0.15)})`;
  out["--glow-cta"] = `0 0 20px rgba(${r}, ${g}, ${bl}, 0.5)`;
  out["--glow-primary"] = out["--glow-cta"];
  // the page's own background and its glow follow too (Marcin, 30.11.2026)
  const [ir, ig, ib] = hex(out["--color-ink"]);
  out["--page-middle"] = out["--color-bg"];
  out["--page-glow-a"] = `rgba(${ir}, ${ig}, ${ib}, 0.03)`;
  out["--page-glow-b"] = `rgba(${r}, ${g}, ${bl}, 0.08)`;
  // the title face: the serif for the past, the future's own face after now, and at Now itself the year's mono, neutral
  // (Marcin, 30.11.2026)
  const future = x > NOW_AT + 0.001;
  const now = Math.abs(x - NOW_AT) <= 0.001;
  out["--font-title"] = now ? "var(--font-mono-face)" : future ? "var(--font-title-future)" : "var(--font-title-past)";
  out["--title-adjust"] = "none"; // Saira Condensed sits at the serif's size as it is
  out["--color-select"] = out["--color-ink"];
  out["--color-select-ink"] = out["--color-bg"];
  return out;
}

/** The tone at a place on the track as a :root rule, for a page that sits at one place in time. */
// stronger than the theme's own :root[data-theme="dark"] (theme.css), so the tone wins wherever the rule sits
export const toneCss = (x: number) => `:root:root[data-theme]{${Object.entries(toneAt(x)).map(([k, v]) => `${k}:${v}`).join(";")}}`;
