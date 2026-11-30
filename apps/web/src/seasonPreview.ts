// The campaign preview, a tool for Marcin and the team (applamp CLAUDE.md "The campaign preview is ours"): on a dev
// server only, a cookie holds the day to preview (a whole day of that campaign: the bar, the bell, the presets and their
// examples). In a production build nothing reads it: no address, cookie or flag turns it on there.
import { SEASON_WINDOWS, stageSeason, type Season } from "./seasons";

export const PREVIEW_COOKIE = "tg-season-preview";
export const PREVIEW_ON = process.env.NODE_ENV === "development";

/** The days the switcher offers, in the family's three rows (GennieCut's PromoSwitcher): the campaigns on the stage, days
 *  with no campaign, and the off-stage moments (each previewed on a day inside it; `has` says what TimeGennie shows for
 *  it, empty means nothing yet). Dates from applamp/events/calendar.json. */
export const PREVIEW_DAYS: { id: string; label: string; date: string | null; row: "stage" | "none" | "off"; has?: string[] }[] = [
  { id: "today", label: "Today", date: null, row: "stage" },
  { id: "christmas", label: SEASON_WINDOWS.christmas.name, date: "2026-12-15", row: "stage" },
  { id: "new-year", label: SEASON_WINDOWS["new-year"].name, date: "2026-12-30", row: "stage" },
  { id: "november", label: "Late November", date: "2026-11-20", row: "none" },
  { id: "winter", label: "Winter, January", date: "2027-01-15", row: "none" },
  { id: "spring", label: "Spring", date: "2027-04-15", row: "none" },
  { id: "awards-night", label: "Awards night", date: "2026-12-10", row: "off", has: ["mod: Awards night"] },
  { id: "desert-premiere", label: "Desert premiere", date: "2026-12-20", row: "off", has: ["mod: Sand sea"] },
  { id: "hanukkah", label: "Hanukkah", date: "2026-12-05", row: "off", has: [] },
  { id: "awards-season", label: "Awards season", date: "2027-01-20", row: "off", has: [] },
  { id: "lunar-new-year", label: "Lunar New Year", date: "2027-02-06", row: "off", has: [] },
  { id: "valentines", label: "Valentine's", date: "2027-02-14", row: "off", has: [] },
];

/** The day a cookie value stands for, on a dev server only. */
export function previewDate(value: string | undefined): Date | undefined {
  if (!PREVIEW_ON || !value || !/^\d{4}-\d{2}-\d{2}$/.test(value)) return undefined;
  const d = new Date(`${value}T12:00:00Z`);
  return Number.isNaN(d.getTime()) ? undefined : d;
}

/** In the browser: the previewed day from the cookie (dev only), else undefined. */
export function clientPreviewDate(): Date | undefined {
  if (!PREVIEW_ON || typeof document === "undefined") return undefined;
  const m = new RegExp(`(?:^|; )${PREVIEW_COOKIE}=([^;]+)`).exec(document.cookie);
  return previewDate(m?.[1]);
}

export const stageOn = (d?: Date): Season | null => stageSeason(d);
