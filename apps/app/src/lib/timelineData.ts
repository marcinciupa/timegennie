import { existsSync, readdirSync, readFileSync } from "node:fs";
import path from "node:path";
import { eraBands, formatTime, timeToX } from "@/lib/eras/bands";
import { FUTURE_ERAS, NEVER_CAME_ERAS, PAST_ERAS, type Era } from "@/lib/eras";
import SUBJECTS from "@/lib/subjects.json";
import { stageSeason } from "@/lib/seasons";
import { effectsFor, type LiveEffect } from "@/lib/eras/campaigns";

// The timeline's slim data for the mobile app (api/mobile/timeline): the same stops, presets and examples the
// /timeline page builds (app/timeline/page.tsx), never the prompts. Kept in step with that page by hand for now; the
// page can switch to this module once its own work in progress lands.

export type SlimExample = { src: string; thumb?: string; who: string; from?: number; age: number; preset: string; note: string };
export type SlimEra = {
  id: string;
  name: string;
  line: string;
  label: string;
  x: number;
  band: string;
  palette: string[];
  free: boolean;
  presets: { id: string; name: string; line: string }[];
  /** the campaign effects this stop offers today (lib/eras/campaigns.ts) */
  effects: LiveEffect[];
  madeIn?: number;
  fiction?: boolean;
  context: {
    band: string;
    color: string;
    medium: string;
    made: string;
    madeLine: string;
    people: string;
    region: string;
    mood: string;
    about: boolean;
    inspired?: { kind: string; made?: number; hint: string };
    examples: SlimExample[];
  };
};

const EXAMPLES = path.join(process.cwd(), "public/examples/eras");
// the sample people: longest ids first, so "man2" is never read as "man"
const WHO = SUBJECTS.map((x) => x.id).sort((a, b) => b.length - a.length).join("|");
const bandOf = new Map(eraBands.map((b) => [b.id, b]));

function readExamples() {
  const files = existsSync(EXAMPLES) ? readdirSync(EXAMPLES).filter((f) => /\.(webp|jpg)$/.test(f)) : [];
  const json = (f: string): Record<string, string | number> => (existsSync(path.join(EXAMPLES, f)) ? JSON.parse(readFileSync(path.join(EXAMPLES, f), "utf8")) : {});
  return { files, ages: json("ages.json") as Record<string, number>, presets: json("presets.json") as Record<string, string> };
}

export function timelineData(day?: Date) {
  const { files, ages, presets } = readExamples();
  const examplesOf = (id: string): SlimExample[] =>
    files
      .map((f) => ({ f, m: new RegExp(`^${id.replace(/[-]/g, "\\-")}-(${WHO})(?:-(.+))?\\.(?:webp|jpg)$`).exec(f) }))
      .filter((x) => x.m)
      .map(({ f, m }) => ({
        src: `/examples/eras/${f}`,
        ...(f.endsWith(".webp") ? { thumb: `/examples/eras/thumb/${f}` } : {}),
        who: SUBJECTS.find((x) => x.id === m![1])?.name ?? m![1],
        from: SUBJECTS.find((x) => x.id === m![1])?.age ?? 30,
        age: ages[f] ?? 30,
        preset: presets[f] ?? "",
        note: m![2]?.replace(/-/g, " ") ?? "round 1",
      }))
      .sort((a, b) => b.note.localeCompare(a.note, "en", { numeric: true }));

  const slim = (e: Era): SlimEra => {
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
      presets: e.presets.slice(0, 6).map((p) => ({ id: p.id, name: p.name, line: p.line })),
      effects: effectsFor(e, day),
      ...(e.madeIn !== undefined ? { madeIn: e.madeIn } : {}),
      ...(e.lane === "never-came" || (e.inspired && !["science", "tech"].includes(e.inspired.kind)) ? { fiction: true } : {}),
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
        // in the order of the stop's presets; an example of a preset the stop no longer has (the campaign presets
        // before the effects) leaves until a refresh round renders it again
        examples: examplesOf(e.id)
          // and only a preset with a tile (the first six): every example in the panel stands for a tile, in the tiles' order
          // (Marcin, 03.12.2026: the presets and the examples in one order)
          .filter((x) => e.presets.slice(0, 6).some((q) => q.id === x.preset))
          .map((x, i) => ({ x, i, p: e.presets.findIndex((q) => q.id === x.preset) }))
          .sort((a, b) => (a.p < 0 ? 99 : a.p) - (b.p < 0 ? 99 : b.p) || a.i - b.i)
          .map(({ x }) => x),
      },
    };
  };

  // the digital era's own "now" profile is the timeline's Now stop (the photo as it is), so it is not a second stop
  const eras = [...PAST_ERAS.filter((e) => e.id !== "now"), ...FUTURE_ERAS, ...NEVER_CAME_ERAS].map(slim).sort((a, b) => a.x - b.x);
  return {
    stage: stageSeason(day),
    eras,
    bands: eraBands.map((b) => ({ id: b.id, name: b.name, width: b.width, color: b.color, side: b.side })),
    subjects: SUBJECTS,
    nowExamples: examplesOf("now").sort((a, b) => a.age - b.age),
  };
}
