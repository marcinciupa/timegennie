// TimeGennie: every era profile on the timeline: the past (oldest first), the future (nearest first) and the lane of the
// future that never came. Draft, 29.11.2026.
import { ANALOG_ERAS, ANALOG_HOOKS } from './analog';
import { FILTERS, GLOBAL_SETTINGS, OVERLAYS } from './blocks';
import { DIGITAL_ERAS, DIGITAL_HOOKS } from './digital';
import { FUTURE_ERAS as FUTURE_RAW, FUTURE_HOOKS, PLAUSIBLE } from './future';
import { withCampaigns } from './campaigns';
import { NEVER_CAME_ERAS as NEVER_CAME_RAW, NEVER_CAME_HOOKS } from './never-came';
import { PAINTING_ERAS, PAINTING_HOOKS, PROFILE_ONLY } from './painting';
import type { Era } from './types';

export * from './types';
export { FILTERS, GLOBAL_SETTINGS, OVERLAYS, PROFILE_ONLY, FUTURE_ERAS, NEVER_CAME_ERAS, PLAUSIBLE };

/** all past eras, sorted by their snap year (the order of the stops on the timeline) */
export const PAST_ERAS: Era[] = withCampaigns([...PAINTING_ERAS, ...ANALOG_ERAS, ...DIGITAL_ERAS].sort((a, b) => a.snap - b.snap));
// every list carries its campaign presets (lib/eras/campaigns.ts); the page lists them only on their stage's days
const FUTURE_ERAS: Era[] = withCampaigns(FUTURE_RAW);
const NEVER_CAME_ERAS: Era[] = withCampaigns(NEVER_CAME_RAW);

/** the first reel and the marketing order: one hook per band, then the rest */
export const HOOKS = [...PAINTING_HOOKS, ...ANALOG_HOOKS, ...DIGITAL_HOOKS, ...FUTURE_HOOKS, ...NEVER_CAME_HOOKS];

/** every era on every lane: the past as it was, the future, and the past as it was imagined */
export const ALL_ERAS: Era[] = [...PAST_ERAS, ...FUTURE_ERAS, ...NEVER_CAME_ERAS];

/** the era whose snap point is nearest to a year (the timeline snaps to it on release) */
export function eraAt(year: number): Era {
  return PAST_ERAS.reduce((best, e) => (Math.abs(e.snap - year) < Math.abs(best.snap - year) ? e : best));
}
