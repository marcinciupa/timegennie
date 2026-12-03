import { randomUUID } from "node:crypto";
import { mkdir, rm, writeFile } from "node:fs/promises";
import os from "node:os";
import path from "node:path";
import { NextResponse } from "next/server";
import { getJob, submitImageEdit } from "@/lib/deapi";
import { ALL_ERAS } from "@/lib/eras";
import { effectAllowed } from "@/lib/eras/campaigns";
import { formatOf } from "@/lib/eras/formats";
import { agePrompt, presetPrompt } from "@/lib/eras/prompt";

// Development only (Marcin, 30.11.2026: let me test on my own material). "Develop" on the timeline sends the photo in
// the slot through the same edit the era examples use: today's prompt (lib/eras/prompt.ts, built here on the server,
// never sent to the page), Nano Banana 2.1 on deAPI v2, at the size of the picked format (lib/eras/formats.ts). No account, no credits and no job row: the real
// pipeline (jobs, credits, the poller) comes later. Every call costs real money (about $0.05).
// Each try is kept on this machine only, so it can be compared with the source material and the prompt fixed (Marcin,
// 30.11.2026): data/dev-develop/<time>-<era>/ holds the photo, the result and meta.json (era, preset, ages, prompt,
// cost). data/ is git-ignored and these are personal photos: they never leave this machine.
export const maxDuration = 180;
// review 30.11.2026: a dev server listens on the network and any page could post here, and every call costs money. So
// only the app's own pages on this machine may call it (the Origin must be a localhost one), and at most 40 an hour.
const LOCAL = /^http:\/\/(localhost|127\.0\.0\.1)(:\d+)?$/;
const calls: number[] = [];
const CAP = 40;
const MODEL = "nano-banana-2.1";

export async function POST(req: Request) {
  if (process.env.NODE_ENV !== "development") return NextResponse.json({ error: "Not available" }, { status: 404 });
  const origin = req.headers.get("origin");
  if (!origin || !LOCAL.test(origin)) return NextResponse.json({ error: "Only from this machine" }, { status: 403 });
  const hourAgo = Date.now() - 3_600_000;
  while (calls.length && calls[0] < hourAgo) calls.shift();
  if (calls.length >= CAP) return NextResponse.json({ error: `The dev cap of ${CAP} edits an hour is reached` }, { status: 429 });
  calls.push(Date.now());
  const form = await req.formData();
  const photo = form.get("photo");
  // Now is no era: there the dial alone makes the picture (agePrompt), only older or younger
  const now = form.get("era") === "now";
  const era = ALL_ERAS.find((e) => e.id === form.get("era"));
  const preset = String(form.get("preset") ?? "");
  const from = Number(form.get("from"));
  const to = Number(form.get("to"));
  if (!(photo instanceof File) || !photo.type.startsWith("image/") || photo.size > 15_000_000) return NextResponse.json({ error: "A photo up to 15 MB" }, { status: 400 });
  if (!now && (!era || !era.presets.some((p) => p.id === preset))) return NextResponse.json({ error: "Unknown era or preset" }, { status: 400 });
  const age = from >= 5 && from <= 95 && to >= 5 && to <= 95 ? { from, to } : undefined;
  // a campaign effect on top (lib/eras/campaigns.ts): only on a stop and a day that offer it, never at Now
  const fx = String(form.get("fx") ?? "");
  if (fx && (now || !effectAllowed(era!, fx))) return NextResponse.json({ error: "This effect is not available here" }, { status: 400 });
  const prompt = now ? agePrompt(age) : presetPrompt(era!, preset, {}, age, fx || undefined);
  if (!prompt) return NextResponse.json({ error: "At Now, move the age to show at least 5 years first" }, { status: 400 });
  const eraId = now ? "now" : era!.id;
  const format = formatOf(String(form.get("format") ?? ""));

  const dir = path.join(os.tmpdir(), "timegennie-dev");
  await mkdir(dir, { recursive: true });
  const file = path.join(dir, `${randomUUID()}${photo.type === "image/png" ? ".png" : ".jpg"}`);
  const photoBytes = Buffer.from(await photo.arrayBuffer());
  await writeFile(file, photoBytes);
  try {
    // the page let go before anything was spent (Cancel): nothing is sent (review round 3)
    if (req.signal.aborted) return NextResponse.json({ error: "Cancelled" }, { status: 499 });
    const id = await submitImageEdit({ prompt, model: MODEL, width: format.size[0], height: format.size[1] }, [file]);
    await rm(file, { force: true });
    for (let i = 0; i < 45; i++) {
      // cancelled after sending: the edit is paid already, so stop only the waiting (nothing is kept)
      if (req.signal.aborted) return NextResponse.json({ error: "Cancelled" }, { status: 499 });
      await new Promise((r) => setTimeout(r, 3000));
      const job = await getJob(id);
      if (job.status === "error") return NextResponse.json({ error: job.error_reason || job.error_code || "The edit failed" }, { status: 502 });
      if (job.status === "done" && job.result_url) {
        // deAPI result URLs expire (about 5 h): the bytes go straight back to the page
        const res = await fetch(job.result_url);
        if (!res.ok) return NextResponse.json({ error: `Download ${res.status}` }, { status: 502 });
        const bytes = Buffer.from(await res.arrayBuffer());
        const keep = path.join(process.cwd(), "..", "..", "data", "dev-develop", `${new Date().toISOString().replace(/[:.]/g, "-")}-${eraId}`);
        await mkdir(keep, { recursive: true });
        await writeFile(path.join(keep, photo.type === "image/png" ? "photo.png" : "photo.jpg"), photoBytes);
        await writeFile(path.join(keep, "result.png"), bytes);
        await writeFile(path.join(keep, "meta.json"), JSON.stringify({ era: eraId, preset, ...(fx ? { fx } : {}), format: format.id, age, prompt, model: MODEL, cost: job.price?.amount ?? null, at: new Date().toISOString() }, null, 2));
        return new NextResponse(bytes, {
          headers: { "Content-Type": res.headers.get("content-type") ?? "image/png", "X-Cost": String(job.price?.amount ?? ""), "Cache-Control": "no-store" },
        });
      }
    }
    return NextResponse.json({ error: "The edit took too long" }, { status: 504 });
  } catch (e) {
    return NextResponse.json({ error: (e as Error).message }, { status: 502 });
  } finally {
    await rm(file, { force: true });
  }
}
