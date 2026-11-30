// Generates theme.css (Tailwind 4 `@theme` block + CSS variables) from the TypeScript tokens.
// Run through `npm run build` in design-system/ (uses tsx, so the .ts tokens import as-is).
import { writeFileSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { colors, colorsDark, gradients, radius, spacing, typography } from '../tokens/index';

const here = dirname(fileURLToPath(import.meta.url));
const out = join(here, '..', 'theme.css');

// The weight is in the font's name (System_700 → 700; no number → 400).
const weightOf = (family: string) => Number(/_(\d00)/.exec(family)?.[1] ?? 400);

// gradients.sky* use {x,y} start/end; convert to a CSS angle (0deg = up, 90deg = right).
const angleOf = (g: { start: { x: number; y: number }; end: { x: number; y: number } }) => {
  const dx = g.end.x - g.start.x;
  const dy = g.end.y - g.start.y;
  const deg = Math.round((Math.atan2(dx, -dy) * 180) / Math.PI);
  return ((deg % 360) + 360) % 360;
};
const stops = (g: { colors: readonly string[]; locations?: readonly number[] }) =>
  g.colors.map((c, i) => (g.locations ? `${c} ${Math.round(g.locations[i] * 100)}%` : c)).join(', ');


type P = typeof colors | typeof colorsDark;

// The page's pattern behind everything (--page-pattern): faint ruler ticks along the top of each 96 px tile, a long
// tick every 96 px and short ones every 12 px, like the edge of a measuring tape. Drawn from the palette's page colors.
const pattern = (_base: string, second: string) => {
  const short = Array.from({ length: 8 }, (_, i) => `<rect x='${i * 12}' y='0' width='1' height='${i === 0 ? 10 : 4}'/>`).join('');
  const svg = `<svg xmlns='http://www.w3.org/2000/svg' width='96' height='96'><g fill='${second}'>${short}</g></svg>`;
  return `url("data:image/svg+xml,${encodeURIComponent(svg)}")`;
};
// The color variables of one palette (Tailwind color utilities read them, so a palette swap recolors the page).
const colorVars = (c: P) => [
  '  /* bg ladder (colors.bg) */',
  `  --color-bg: ${c.bg.primary};`,
  `  --color-low: ${c.bg.surfaceLow};`,
  `  --color-panel: ${c.bg.surfaceContainer};`,
  `  --color-raised: ${c.bg.surfaceHigh};`,
  '  /* lines (colors.surface) */',
  `  --color-line: ${c.surface.border};`,
  `  --color-line-strong: ${c.surface.divider};`,
  `  --color-muted-surface: ${c.surface.muted};`,
  `  --color-light-surface: ${c.surface.light};`,
  '  /* text (colors.text) */',
  `  --color-ink: ${c.text.primary};`,
  `  --color-muted: ${c.text.secondary};`,
  `  --color-faint: ${c.text.disabled};`,
  `  --color-accent-ink: ${c.text.onAccent};`,
  `  --color-danger: ${c.text.destructive};`,
  `  --color-success: ${c.text.success};`,
  '  /* brand (colors.brand) */',
  `  --color-brand: ${c.brand.primary};`,
  `  --color-accent: ${c.brand.tertiary};`,
  `  --color-blue: ${c.brand.tertiary};`,
  `  --color-cyan: ${c.brand.secondary};`,
  '  /* accents (colors.accent) */',
  `  --color-gold: ${c.accent.gold};`,
  `  --color-purple: ${c.accent.purple};`,
  `  --color-cta: ${c.cta.primary};`,
  '  /* the selected tab or option (colors.select) */',
  `  --color-select: ${c.select.bg};`,
  `  --color-select-ink: ${c.select.ink};`,
];
// Gradients, glows and the page background of one palette. gradients.ts is built from `colors.brand`,
// so the dark palette swaps those stops for its own.
const effectVars = (c: P) => {
  const swap = (x: string) =>
    x === colors.brand.primary ? c.brand.primary : x === colors.brand.secondary ? c.brand.secondary : x === colors.brand.tertiary ? c.brand.tertiary : x;
  const out: string[] = [];
  for (const [name, g] of Object.entries(gradients)) {
    if (!name.startsWith('sky')) continue;
    const gg = { ...g, colors: g.colors.map(swap) };
    out.push(`  --gradient-${name.replace('sky', '').toLowerCase()}: linear-gradient(${angleOf(g)}deg, ${stops(gg)});`);
  }
  out.push('  --gradient: var(--gradient-270);');
  out.push(`  --glow-primary: 0 0 20px ${c.brand.glow50};`);
  out.push(`  --glow-primary-strong: 0 0 20px ${c.brand.glow100};`);
  out.push(`  --gradient-cta: linear-gradient(135deg, ${c.cta.light}, ${c.cta.primary} 55%, ${c.cta.deep});`);
  out.push(`  --glow-cta: 0 0 20px ${c.cta.glow50};`);
  out.push(`  --glow-gold: 0 0 10px ${c.accent.goldGlow50};`);
  out.push(`  --page-top: ${c.page.top};`);
  out.push(`  --page-middle: ${c.page.middle};`);
  out.push(`  --page-bottom: ${c.page.bottom};`);
  out.push(`  --page-glow-a: ${c.page.glowA};`);
  out.push(`  --page-glow-b: ${c.page.glowB};`);
  out.push(`  --page-patternColor: ${c.page.patternColor};`);
  out.push(`  --page-pattern: ${c.page.patternColor ? pattern(c.page.middle, c.page.patternColor) : 'none'};`);
  return out;
};

const lines: string[] = [];
lines.push('/* TimeGennie theme: GENERATED from design-system/tokens by scripts/export-css.ts. Do not edit by hand. */');
lines.push('@theme {');
for (const l of colorVars(colors)) lines.push(l);
lines.push('  /* radius scale (radius) */');
lines.push(`  --radius-xs: ${radius.xs}px;`);
lines.push(`  --radius-sm: ${radius.sm}px;`);
lines.push(`  --radius-md: ${radius.md}px;`);
lines.push(`  --radius-lg: ${radius.lg}px;`);
lines.push(`  --radius-xl: ${radius.xl}px;`);
lines.push(`  --radius-2xl: ${radius['2xl']}px;`);
lines.push(`  --radius-3xl: ${radius['3xl']}px;`);
lines.push('  --radius-pill: 999px;');
lines.push('  /* spacing (spacing) — matches the Tailwind 4 px grid */');
for (const [k, v] of Object.entries(spacing)) lines.push(`  --spacing-${k.replace('.', '_')}: ${v}px;`);
lines.push('  /* typography (typography) — utilities: text-hero, text-h1, text-body… */');
for (const [name, t] of Object.entries(typography)) {
  const key = name.replace(/[A-Z]/g, (m) => '-' + m.toLowerCase());
  lines.push(`  --text-${key}: ${t.fontSize}px;`);
  lines.push(`  --text-${key}--line-height: ${t.lineHeight}px;`);
  lines.push(`  --text-${key}--font-weight: ${weightOf(t.fontFamily)};`);
}
lines.push('  --font-sans: var(--font-text), ui-sans-serif, system-ui, -apple-system, sans-serif;');
lines.push('  --font-display: var(--font-title), ui-serif, Georgia, serif;');
lines.push('  --font-mono: var(--font-mono-face), ui-monospace, SFMono-Regular, Menlo, monospace;');
lines.push('}');
lines.push('');
lines.push(':root {');
lines.push('  color-scheme: light;');
for (const l of effectVars(colors)) lines.push(l);
lines.push('}');
lines.push('');
lines.push('/* The second palette: <html data-theme="dark">, set by the header switch. */');
lines.push(':root[data-theme="dark"] {');
lines.push('  color-scheme: dark;');
for (const l of colorVars(colorsDark)) lines.push(l);
for (const l of effectVars(colorsDark)) lines.push(l);
lines.push('}');
lines.push('');

writeFileSync(out, lines.join('\n'));
console.log(`wrote ${out} (${lines.length} lines)`);
