// First-level tab glyphs: Phosphor icons (MIT, phosphor-icons.com), duotone. The skeleton's own places plus a few
// common ones for a product's tabs (lib/product.ts PRODUCT_TABS); an app adds its own glyphs here.
import { Article, ClockCounterClockwise, ImagesSquare, MagicWand, Sparkle, UserCircle } from "@phosphor-icons/react/dist/ssr";
import type { CSSProperties } from "react";

// TimeGennie's Exhibition (Marcin, 30.11.2026: an easel). Phosphor has none, so it is drawn here in Phosphor's light
// weight: the 256 grid, a 12 stroke, round ends and joins. A canvas on a three-legged easel, resting on its ledge.
function Easel({ size = 20, style }: { size?: number; weight?: string; style?: CSSProperties }) {
  return (
    <svg width={size} height={size} viewBox="0 0 256 256" fill="none" stroke="currentColor" strokeWidth={12} strokeLinecap="round" strokeLinejoin="round" aria-hidden="true" style={style}>
      <path d="M128 24v20" />
      <rect x="60" y="44" width="136" height="104" rx="8" />
      <path d="M44 148h168" />
      <path d="M100 148 68 232" />
      <path d="M156 148l32 84" />
      <path d="M128 148v64" />
    </svg>
  );
}

// TimeGennie: `timeline`, the way in (a clock turning back: the time machine); `constellation`, the Exhibition (an easel)
const ICONS = { blog: Article, constellation: Easel, library: ImagesSquare, create: MagicWand, effects: Sparkle, characters: UserCircle, timeline: ClockCounterClockwise };
export type TabGlyphName = keyof typeof ICONS;

/** `gradient`: the glyph in the yellow of the main button (Create off its page) instead of the text colour. */
export function TabGlyph({ name, size = 20, gradient = false }: { name: TabGlyphName; size?: number; gradient?: boolean }) {
  const Icon = ICONS[name];
  return <Icon size={size} weight="light" aria-hidden="true" style={gradient ? { color: "var(--color-cta)" } : undefined} />;
}
