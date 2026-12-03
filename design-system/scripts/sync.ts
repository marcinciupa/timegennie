// Copies the generated theme.css into both Next.js apps and the token sources into the
// mobile app's theme folder. Paths are relative to the repo root; override with env vars.
import { copyFileSync, existsSync, mkdirSync, readdirSync, readFileSync, writeFileSync } from 'node:fs';
import { dirname, join, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';

const here = dirname(fileURLToPath(import.meta.url));
const root = resolve(here, '..', '..');
const css = join(here, '..', 'theme.css');
const tokens = join(here, '..', 'tokens');

const webTargets = [
  join(root, 'apps', 'app', 'src', 'app', 'theme.css'),
  join(root, 'apps', 'web', 'src', 'app', 'theme.css'),
];
const mobileTheme = process.env.TIMEGENNIE_MOBILE_THEME ?? join(root, 'apps', 'mobile', 'theme');

if (!existsSync(css)) {
  console.error('theme.css missing — run `npm run build` first');
  process.exit(1);
}
for (const t of webTargets) {
  mkdirSync(dirname(t), { recursive: true });
  copyFileSync(css, t);
  console.log('web   ←', t);
}
// TimeGennie: the era bands and the timeline's scale (tokens/eras.ts) are read by the app's code too (lib/eras), and the
// app cannot import from outside its folder: a generated copy, never edited by hand.
// The landing reads them too (its hero's small ruler, components/HeroTimeline.tsx).
for (const bandsOut of [join(root, 'apps', 'app', 'src', 'lib', 'eras', 'bands.ts'), join(root, 'apps', 'web', 'src', 'bands.ts')]) {
  mkdirSync(dirname(bandsOut), { recursive: true });
  writeFileSync(bandsOut, `// GENERATED from design-system/tokens/eras.ts by design-system/scripts/sync.ts. Do not edit by hand.\n${readFileSync(join(tokens, 'eras.ts'), 'utf8')}`);
  console.log('bands ←', bandsOut);
}
if (existsSync(mobileTheme)) {
  for (const f of readdirSync(tokens)) {
    if (!f.endsWith('.ts')) continue;
    copyFileSync(join(tokens, f), join(mobileTheme, f));
  }
  console.log('mobile ←', mobileTheme);
} else {
  console.log('mobile theme folder not found, skipped:', mobileTheme);
}
