import "server-only";
import { spawn } from "node:child_process";
import { rename, rm, writeFile } from "node:fs/promises";

// Text burned into finished videos with ffmpeg + libass (installed in the app Docker image with the Inter font).
// Two looks: TikTok-style captions for talking photos, and an ad headline + button for "Your photos & logo".
// If ffmpeg (or libass) is missing — e.g. Homebrew ffmpeg in local dev — the video is kept as it is.

export interface TextOverlay {
  captions?: string; // the script, split into short chunks over the video length
  headline?: string;
  cta?: string;
}

function run(cmd: string, args: string[]): Promise<{ code: number; out: string }> {
  return new Promise((resolve) => {
    const p = spawn(cmd, args);
    let out = "";
    p.stdout.on("data", (d) => (out += d));
    p.stderr.on("data", (d) => (out += d));
    p.on("error", () => resolve({ code: -1, out: "not found" }));
    p.on("close", (code) => resolve({ code: code ?? -1, out }));
  });
}

async function duration(file: string): Promise<number | null> {
  const r = await run("ffprobe", ["-v", "error", "-show_entries", "format=duration", "-of", "csv=p=0", file]);
  const n = parseFloat(r.out);
  return r.code === 0 && Number.isFinite(n) ? n : null;
}

const t = (s: number) => {
  const h = Math.floor(s / 3600);
  const m = Math.floor((s % 3600) / 60);
  const sec = (s % 60).toFixed(2).padStart(5, "0");
  return `${h}:${String(m).padStart(2, "0")}:${sec}`;
};
const esc = (s: string) => s.replace(/[{}\\]/g, "").replace(/[\r\n]+/g, " ");

/** Split a script into 2–4 word chunks timed by their share of characters. */
function chunks(script: string, total: number): { start: number; end: number; text: string }[] {
  const words = script.trim().split(/\s+/).filter(Boolean);
  const groups: string[] = [];
  let cur: string[] = [];
  for (const w of words) {
    cur.push(w);
    if (cur.length >= 4 || /[.!?,]$/.test(w)) {
      groups.push(cur.join(" "));
      cur = [];
    }
  }
  if (cur.length) groups.push(cur.join(" "));
  const weight = groups.map((g) => g.length + 4);
  const sum = weight.reduce((a, b) => a + b, 0);
  const lead = 0.15;
  const usable = Math.max(0.5, total - lead - 0.1);
  let at = lead;
  return groups.map((text, i) => {
    const d = (weight[i] / sum) * usable;
    const c = { start: at, end: at + d, text };
    at += d;
    return c;
  });
}

function ass(width: number, height: number, total: number, o: TextOverlay): string {
  const cap = Math.round(height * 0.052);
  const head = Math.round(height * 0.058);
  const btn = Math.round(height * 0.036);
  const styles = [
    // Captions: white, heavy outline, lower third
    `Style: Cap,Inter,${cap},&H00FFFFFF,&H00FFFFFF,&H00000000,&H64000000,-1,0,0,0,100,100,0,0,1,${Math.max(3, Math.round(cap / 12))},0,2,60,60,${Math.round(height * 0.2)},1`,
    // Headline: white on a see-through dark box, top (with BorderStyle 3 the box colour is OutlineColour)
    `Style: Head,Inter,${head},&H00FFFFFF,&H00FFFFFF,&H5A000000,&H78000000,-1,0,0,0,100,100,0,0,3,${Math.round(head * 0.35)},0,8,70,70,${Math.round(height * 0.08)},1`,
    // Button: dark text on the brand blue box, bottom
    `Style: Btn,Inter,${btn},&H0021100A,&H0021100A,&H00FFAA60,&H00FFAA60,-1,0,0,0,100,100,0,0,3,${Math.round(btn * 0.55)},0,2,70,70,${Math.round(height * 0.08)},1`,
  ];
  const ev: string[] = [];
  if (o.captions) for (const c of chunks(o.captions, total)) ev.push(`Dialogue: 0,${t(c.start)},${t(c.end)},Cap,,0,0,0,,${esc(c.text)}`);
  if (o.headline) ev.push(`Dialogue: 0,${t(0.3)},${t(total)},Head,,0,0,0,,{\\fad(350,0)}${esc(o.headline)}`);
  if (o.cta) ev.push(`Dialogue: 0,${t(Math.max(0.5, total - 2.2))},${t(total)},Btn,,0,0,0,,{\\fad(250,0)}${esc(o.cta)}`);
  return [
    "[Script Info]",
    "ScriptType: v4.00+",
    `PlayResX: ${width}`,
    `PlayResY: ${height}`,
    "WrapStyle: 0",
    "",
    "[V4+ Styles]",
    "Format: Name, Fontname, Fontsize, PrimaryColour, SecondaryColour, OutlineColour, BackColour, Bold, Italic, Underline, StrikeOut, ScaleX, ScaleY, Spacing, Angle, BorderStyle, Outline, Shadow, Alignment, MarginL, MarginR, MarginV, Encoding",
    ...styles,
    "",
    "[Events]",
    "Format: Layer, Start, End, Style, Name, MarginL, MarginR, MarginV, Effect, Text",
    ...ev,
    "",
  ].join("\n");
}

export function hasOverlay(o: TextOverlay | null | undefined): o is TextOverlay {
  return !!o && !!(o.captions || o.headline || o.cta);
}

/** Burns the overlay into `file` in place. Returns false (file untouched) when ffmpeg cannot do it. */
export async function burnText(file: string, width: number, height: number, o: TextOverlay): Promise<boolean> {
  const total = (await duration(file)) ?? 5;
  const assFile = `${file}.ass`;
  const tmp = `${file}.txt.mp4`;
  await writeFile(assFile, ass(width, height, total, o));
  const r = await run("ffmpeg", ["-y", "-v", "error", "-i", file, "-vf", `ass=${assFile}`, "-c:v", "libx264", "-preset", "veryfast", "-crf", "19", "-c:a", "copy", "-movflags", "+faststart", tmp]);
  await rm(assFile, { force: true });
  if (r.code !== 0) {
    console.warn("[captions] skipped:", r.out.split("\n").slice(-3).join(" ").slice(0, 200));
    await rm(tmp, { force: true });
    return false;
  }
  await rename(tmp, file);
  return true;
}
