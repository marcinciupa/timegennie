import { cookies } from "next/headers";
import { PREVIEW_COOKIE, previewDate } from "@/lib/seasonPreview";
import { existsSync, readdirSync, readFileSync } from "node:fs";
import path from "node:path";
import type { Metadata } from "next";
import { eraBands, formatTime, timeToX } from "@/lib/eras/bands";
import { FUTURE_ERAS, NEVER_CAME_ERAS, PAST_ERAS, type Era } from "@/lib/eras";
import SUBJECTS from "@/lib/subjects.json";
import { live, stageSeason } from "@/lib/seasons";
import { TimeMachine, type TimelineEra } from "./TimeMachine";

// The Timeline: TimeGennie's way in (lib/product.ts PRODUCT_TABS), where the Garage is in NitroGennie. The photo in the
// middle, the age dial beside it, the era's presets under it and the full-width timeline at the bottom, all above the
// fold (applamp rule). The page gets a slim copy of the eras: names, moments, palettes and preset names, never the
// prompts. One timeline: the past, the future, and among them the futures fiction imagined (marked, not a lane).

export const metadata: Metadata = {
  title: "Timeline: your photo through time | TimeGennie",
  description: "Drag the timeline and see your photo as a cave painting, a mirror plate, an instant square, a neon 2077 or the last light of the universe.",
};

// an era's example pictures on the sample people (examples/eras, scripts/render-era-examples.mts): every file named
// <era>-<who>[-<more>].jpg, newest round last
const EXAMPLES = path.join(process.cwd(), "public/examples/eras");
// read on every render, not once per module (Marcin, 30.11.2026: new examples did not show until the module reloaded)
let files: string[] = [];
// the sample person's age in each example (scripts/example-ages.mjs)
let AGES: Record<string, number> = {};
let PRESETS: Record<string, string> = {};
function readExamples() {
  files = existsSync(EXAMPLES) ? readdirSync(EXAMPLES).filter((f) => f.endsWith(".jpg")) : [];
  AGES = existsSync(path.join(EXAMPLES, "ages.json")) ? JSON.parse(readFileSync(path.join(EXAMPLES, "ages.json"), "utf8")) : {};
  PRESETS = existsSync(path.join(EXAMPLES, "presets.json")) ? JSON.parse(readFileSync(path.join(EXAMPLES, "presets.json"), "utf8")) : {};
}
const examplesOf = (id: string) =>
  files
    .map((f) => ({ f, m: new RegExp(`^${id.replace(/[-]/g, "\\-")}-(${WHO})(?:-(.+))?\\.jpg$`).exec(f) }))
    .filter((x) => x.m)
    .map(({ f, m }) => ({ src: `/examples/eras/${f}`, who: SUBJECTS.find((x) => x.id === m![1])?.name ?? m![1], from: SUBJECTS.find((x) => x.id === m![1])?.age ?? 30, age: AGES[f] ?? 30, preset: PRESETS[f] ?? "", note: m![2]?.replace(/-/g, " ") ?? "round 1" }))
    // the newest round first
    .sort((a, b) => b.note.localeCompare(a.note, "en", { numeric: true }));
// the sample people (lib/subjects.json): longest ids first, so "man2" is never read as "man"
const WHO = SUBJECTS.map((x) => x.id).sort((a, b) => b.length - a.length).join("|");
const bandOf = new Map(eraBands.map((b) => [b.id, b]));

// Now's examples mixed (Marcin, 30.11.2026): the same order on every render (no hydration change), never the same
// person twice in a row, older and younger taking turns where they can
const hash = (t: string) => [...t].reduce((h, c) => (h * 31 + c.charCodeAt(0)) >>> 0, 7);
function mixed<T extends { src: string; who: string; preset: string }>(list: T[]): T[] {
  const rest = [...list].sort((a, b) => hash(a.src) - hash(b.src));
  const out: T[] = [];
  while (rest.length) {
    const prev = out[out.length - 1];
    const way = (x: T) => (x.preset.includes("younger") ? "y" : "o");
    const iBoth = rest.findIndex((x) => !prev || (x.who !== prev.who && way(x) !== way(prev)));
    const iWho = rest.findIndex((x) => !prev || x.who !== prev.who);
    const i = iBoth >= 0 ? iBoth : iWho >= 0 ? iWho : 0;
    out.push(rest.splice(i, 1)[0]);
  }
  return out;
}

const slim = (e: Era): TimelineEra => {
  const when = e.exp10 !== undefined ? { exp10: e.exp10 } : { year: e.snap };
  const hero = e.presets.find((p) => p.hero) ?? e.presets[0];
  const medium = e.recorders.find((r) => r.id === hero?.recorder) ?? e.recorders[0];
  return {
    id: e.id,
    name: e.name,
    line: e.line,
    label: `${e.certainty === "about" ? "about " : ""}${formatTime(when)}`,
    x: timeToX(when),
    band: e.band,
    palette: e.palette.slice(0, 4),
    free: e.cost === "code",
    // a campaign's presets only while it holds the stage, first in the row, with its season (lib/seasons.ts)
    presets: live(e.presets, DAY)
      .slice(0, 6)
      .map((p) => ({ id: p.id, name: p.name, line: p.line, ...(p.season ? { season: p.season } : {}) })),
    ...(e.madeIn !== undefined ? { madeIn: e.madeIn } : {}),
    ...(e.lane === "never-came" || (e.inspired && !["science", "tech"].includes(e.inspired.kind)) ? { fiction: true } : {}),
    // the side box: the context of the time and its look
    context: {
      band: bandOf.get(e.band)?.name ?? "",
      color: bandOf.get(e.band)?.color ?? "#999999",
      medium: medium?.name ?? "",
      made: medium?.facts ?? "",
      madeLine: medium?.line ?? "",
      people: e.people,
      region: e.region ?? "",
      mood: e.mood ?? "",
      about: e.certainty === "about" || e.certainty === "style",
      ...(e.inspired ? { inspired: e.inspired } : {}),
      // in the order of the stop's presets (Marcin, 30.11.2026), the newest first within one preset, any others last
      examples: examplesOf(e.id)
        // a campaign preset's examples show only while it is on stage (nothing seasonal off the stage)
        .filter((x) => { const p = e.presets.find((q) => q.id === x.preset); return !p?.season || live(e.presets, DAY).some((q) => q.id === p.id); })
        .map((x, i) => ({ x, i, p: live(e.presets, DAY).findIndex((q) => q.id === x.preset) }))
        .sort((a, b) => (a.p < 0 ? 99 : a.p) - (b.p < 0 ? 99 : b.p) || a.i - b.i)
        .map(({ x }) => x),
    },
  };
};

// a fresh list on each request (the folder changes as rounds land); production will read a manifest (review 30.11.2026)
export const dynamic = "force-dynamic";

let STAGE: string | null = null;
let DAY: Date | undefined;
export default async function TimelinePage() {
  readExamples();
  DAY = previewDate(process.env.NODE_ENV === "development" ? (await cookies()).get(PREVIEW_COOKIE)?.value : undefined);
  STAGE = stageSeason(DAY);
  // the digital era's own "now" profile is the page's Now stop (the photo as it is), so it is not a second stop
  const eras = [...PAST_ERAS.filter((e) => e.id !== "now"), ...FUTURE_ERAS].map(slim);
  const neverCame = NEVER_CAME_ERAS.map(slim);
  const bands = eraBands.map((b) => ({ id: b.id, name: b.name, width: b.width, color: b.color, side: b.side }));
  // Now's own examples: the sample people only older or younger (round 34, Marcin 30.11.2026)
  const nowExamples = mixed(examplesOf("now"));
  return <TimeMachine eras={eras} neverCame={neverCame} bands={bands} nowExamples={nowExamples} />;
}
