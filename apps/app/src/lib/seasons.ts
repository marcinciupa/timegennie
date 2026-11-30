// The stage (applamp CLAUDE.md, "The stage and off the stage", Marcin 27.11.2026; the pattern is NitroGennie's
// feat/stage-model): on any day exactly one campaign holds the stage and owns everything seasonal the user sees (the
// promo bar and the phone bell, the landing's spotlight, the Chair's season tab, the barbers' season hello, and its own
// looks, colors and details with their tag). An item with a `season` belongs to that one campaign and is listed only on
// the days it holds the stage; a window below says when a campaign MAY take the stage, never when its items show. The
// handover is hard: the old campaign leaves completely, the new one arrives complete.
// Off the stage there are no campaigns. An off-stage mod (OFF_STAGE) is one item for a holiday, a moment or a premiere
// that cannot get the stage: inside its window it stands first in its list with a small "New" badge (no campaign colors),
// after it it stays as an ordinary option. An item stays valid any day (an old look opens again, a link still works);
// only the lists leave it out. The same file in apps/app and apps/web, and in every applamp app: change it in one,
// carry it to the others (`node ../scripts/drift.mjs --carry <from> <to> apps/app/src/lib/seasons.ts`).
// Dates come from applamp/events/calendar.json, as UTC "MM-DD": the first day, and the day after the last.
// Client-safe: no imports.

export type Season = "christmas" | "new-year" | "winter" | "hanukkah" | "halloween" | "awards-night" | "desert-premiere";

// `from`/`to`: "MM-DD" for what comes back every year, "YYYY-MM-DD" for a one-off (a premiere). `to` is the day after.
export const SEASON_WINDOWS: Record<Season, { name: string; from: string; to: string }> = {
  christmas: { name: "Christmas", from: "12-01", to: "12-27" },
  "new-year": { name: "New Year's Eve", from: "12-26", to: "01-03" },
  winter: { name: "Winter", from: "12-01", to: "03-01" },
  // moves every year (Hebrew calendar): 2026 dates, set the next ones from applamp/events/calendar.json. It falls inside
  // Christmas's stage; GennieCut has nothing for it (Marcin 27.11.2026 removed the Winter lights look)
  hanukkah: { name: "Hanukkah", from: "11-27", to: "12-13" },
  halloween: { name: "Halloween", from: "10-01", to: "11-02" },
  // TimeGennie's off-stage moments (applamp/events/calendar.json): they never take the stage, each brings one mod
  "awards-night": { name: "Awards night", from: "2026-12-09", to: "2026-12-12" },
  "desert-premiere": { name: "Desert premiere", from: "2026-12-16", to: "2027-01-04" },
};

/** Who holds the stage in TimeGennie (Marcin, 30.11.2026): Christmas, "Every Christmas since 1890", 01.12 to 25.12;
 *  then New Year's Eve, "Every midnight since 1900", 26.12 to 02.01 (the newer holiday wins, so it stands first).
 *  None open: the standing campaign (the timeline itself). */
export const STAGE_ORDER: Season[] = ["new-year", "christmas"];

/** Off-stage mods: the season and the first day its items were listed (they stay ordinary options from then on). */
export const OFF_STAGE: Partial<Record<Season, string>> = {
  // a premiere and a one-day moment get one mod each (Marcin, 30.11.2026: the stage and off the stage)
  "awards-night": "2026-12-09",
  "desert-premiere": "2026-12-16",
};

/** "Today" for the windows. NEXT_PUBLIC_SEASON_DATE=2026-12-28 (or EXPO_PUBLIC_ on the phone) previews another day. */
export function seasonNow(): Date {
  const env = typeof process !== "undefined" ? process.env.NEXT_PUBLIC_SEASON_DATE || process.env.EXPO_PUBLIC_SEASON_DATE : undefined;
  const d = env ? new Date(`${env}T12:00:00Z`) : new Date();
  return Number.isNaN(d.getTime()) ? new Date() : d;
}

/** Is it inside the season's window? No season = always. A window may run over New Year ("12-26" to "01-03"). */
export function inSeason(season: Season | undefined, now: Date = seasonNow()): boolean {
  if (!season) return true;
  const w = SEASON_WINDOWS[season];
  if (!w) return true;
  if (w.from.length === 10) {
    const d = now.toISOString().slice(0, 10);
    return d >= w.from && d < w.to;
  }
  const day = now.toISOString().slice(5, 10);
  return w.from <= w.to ? day >= w.from && day < w.to : day >= w.from || day < w.to;
}

/** The season on stage: the first open one in STAGE_ORDER, or none (then the standing campaign). */
export function stageSeason(now: Date = seasonNow()): Season | null {
  return STAGE_ORDER.find((s) => inSeason(s, now)) ?? null;
}

/** An off-stage mod's item inside its window: listed first, with a "New" badge. */
export function isNew(season: Season | undefined, now: Date = seasonNow()): boolean {
  return !!season && season in OFF_STAGE && inSeason(season, now);
}

/** An off-stage mod's item once its first window opened: an ordinary option from then on. */
function offStageListed(season: Season, now: Date): boolean {
  const since = OFF_STAGE[season];
  return !!since && now.toISOString().slice(0, 10) >= since;
}

/** What a list shows today: the stage's own items first (with their season, so they carry its tag); then off-stage
 *  mods inside their window (with their season: a "New" badge); then the plain items, and off-stage mods after their
 *  window as ordinary options (their season dropped, no badge). Nothing of another campaign. */
export function live<T extends { season?: Season }>(list: readonly T[], now: Date = seasonNow()): T[] {
  const stage = stageSeason(now);
  const own = list.filter((i) => i.season && i.season === stage);
  const fresh = list.filter((i) => isNew(i.season, now));
  const rest = list
    .filter((i) => !i.season || (!isNew(i.season, now) && offStageListed(i.season, now)))
    .map((i) => (i.season ? { ...i, season: undefined } : i));
  return [...own, ...fresh, ...rest];
}
