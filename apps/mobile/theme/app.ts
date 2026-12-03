// What the app's screens read. TimeGennie has one theme, the darkroom (Marcin, 30.11.2026: no light mode), so the
// screens take `colorsDark` from the synced tokens as `c`. The token files next to this one are copied by
// design-system/scripts/sync.ts and never edited here; this file is the app's own.
export { colorsDark as c, fontFamily as f, typography as type, radius, spacing, eraBands, NOW_AT } from './index';

/** The future's title face (the web's --font-title-future, apps/app/src/app/layout.tsx: Saira Condensed, Marcin
 *  30.11.2026). Not in the mobile type tokens yet: a proposal to add there as `titleFuture`. */
export const titleFuture = 'SairaCondensed_500Medium';
