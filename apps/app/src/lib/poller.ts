import "server-only";
import { prisma } from "./prisma";
import { providerOf } from "./providers";
import { mediaPath } from "./media";
import { burnText, hasOverlay, type TextOverlay } from "./captions";
import { makeImagePoster, makePreviews } from "./previews";
import { embedMetadata } from "./embedMeta";
import { saveFromUrl } from "./media";
import { refundOnce } from "./credits";
import { syncCatalogNow } from "./modelConfig";
import { settlePayments } from "./invoices";
import { priceWatchDaily } from "./priceWatch";
import { noteCost, settleCosts, voiceCostInputs } from "./realCost";
import { purgeDaily } from "./retention";

// One in-process loop per app container. deAPI webhooks need a public HTTPS URL,
// so polling works the same locally and in production; webhooks are a TODO.

const INTERVAL_MS = 4000;
const ORPHAN_MS = 10 * 60 * 1000;
const STALL_MS = 40 * 60 * 1000; // give up (and refund) on a job that has not finished in 40 min — deAPI queues can be long
const MENU_STALL_MS = 90 * 60 * 1000; // models from the menu (lib/menu.ts): long clips at an outside provider

const g = globalThis as unknown as { __gtPoller?: boolean; __gtPollerState?: PollerState };
let running = false;

// For the admin System page: when the loop last finished a tick and the last error it hit.
interface PollerState {
  startedAt: Date | null;
  lastTickAt: Date | null;
  lastError: { at: Date; message: string } | null;
}
const state = (g.__gtPollerState ??= { startedAt: null, lastTickAt: null, lastError: null });
export const pollerState = (): Readonly<PollerState> => state;

export function startPoller() {
  if (g.__gtPoller) return;
  g.__gtPoller = true;
  state.startedAt = new Date();
  console.log("[poller] started");
  setInterval(() => {
    if (running) return;
    running = true;
    tick()
      .then(() => (state.lastTickAt = new Date()))
      .catch((e) => {
        state.lastError = { at: new Date(), message: String((e as Error)?.message ?? e).slice(0, 300) };
        console.error("[poller] tick failed:", e);
      })
      .finally(() => (running = false));
  }, INTERVAL_MS);
}

async function fail(id: string, userId: string, credits: number, error: string) {
  const updated = await prisma.generation.updateMany({
    where: { id, status: { in: ["QUEUED", "PROCESSING", "SAVING"] } },
    data: { status: "FAILED", error, finishedAt: new Date() },
  });
  // Refund only once — updateMany guards against double refunds.
  if (updated.count === 1 && credits > 0) await refundOnce(userId, credits, id, error.slice(0, 120));
}

// A SAVING job untouched for this long was interrupted (crash, failed download) — the next tick retries it.
const SAVE_RETRY_MS = 2 * 60 * 1000;

async function tick() {
  await purgeDaily(); // retention cleanup, at most once a day (lib/retention.ts)
  syncCatalogNow(); // the provider's model list, every few hours; not awaited, a slow answer must not hold up jobs
  // What finished jobs were billed, for amounts that settle after the job (lib/realCost.ts). Once a minute, not awaited either.
  void settleCosts().catch((e) => console.warn("[cost] settle round failed:", (e as Error).message));
  // The daily price watch: the platform's models and prices against ours, once a day (lib/priceWatch.ts). Not awaited.
  void priceWatchDaily();
  // Invoices and receipts of fresh payments, credit notes for refunds (lib/invoices.ts). Once a minute, not awaited.
  void settlePayments().catch((e) => console.warn("[invoices] round failed:", (e as Error).message));
  // A start cut short (a crash between the charge and the platform) has no platform id, so nothing below ever looks at it.
  // Without this it stays "running" for good and holds one of the account's places in line.
  const cutShort = await prisma.generation.findMany({ where: { status: "QUEUED", requestId: null, createdAt: { lt: new Date(Date.now() - ORPHAN_MS) } }, take: 25 });
  for (const g of cutShort) {
    const charged = await prisma.creditEntry.findFirst({ where: { generationId: g.id, reason: "GENERATION" }, select: { id: true } });
    await fail(g.id, g.userId, charged ? g.credits : 0, "Could not start");
  }
  const jobs = await prisma.generation.findMany({
    where: { status: { in: ["QUEUED", "PROCESSING", "SAVING"] }, requestId: { not: null } },
    orderBy: { createdAt: "asc" },
    take: 25,
  });
  for (const g of jobs) {
    try {
      // A model from the menu (Seedance, Kling…) renders long clips at its provider, up to 30 seconds in 1080p: more time.
      const menuJob = (g.kind === "text-to-video" || g.kind === "image-to-video") && g.preset !== "fast" && g.preset !== "premium";
      if (Date.now() - g.createdAt.getTime() > (menuJob ? MENU_STALL_MS : STALL_MS)) {
        await fail(g.id, g.userId, g.credits, "Timed out");
        continue;
      }
      if (g.status === "SAVING" && g.lastPolledAt && Date.now() - g.lastPolledAt.getTime() < SAVE_RETRY_MS) continue;
      // A talking photo's voice may run on another platform than its video.
      const voiceAt = (g.inputs as { voiceProvider?: string } | null)?.voiceProvider;
      const j = await providerOf(g.stage === "voice" && voiceAt ? voiceAt : g.provider).getJob(g.requestId!);
      if (j.status === "done" && j.result_url && g.kind === "talking" && g.stage === "voice") {
        // Step 2 of a talking photo: the voice is ready — drive the video with it.
        const audio = await saveFromUrl(j.result_url, `${g.id}v.mp3`);
        const faceFile = (g.inputs as { faceFile?: string } | null)?.faceFile;
        const face = faceFile ? mediaPath(faceFile) : null;
        const audioPath = mediaPath(audio);
        if (!face || !audioPath) {
          await fail(g.id, g.userId, g.credits, "The face photo is missing");
          continue;
        }
        const requestId = await providerOf(g.provider).submit({
          op: "audio-sync",
          params: { prompt: g.finalPrompt ?? g.prompt, model: g.model, width: g.width, height: g.height, frames: g.frames, fps: g.fps },
          audio: audioPath,
          face,
        });
        // The voice's request id goes now, so its price stays with the job until the video's comes.
        const inputs = voiceCostInputs(g.inputs, j.price);
        await prisma.generation.update({ where: { id: g.id }, data: { requestId, stage: "video", status: "PROCESSING", progress: 0, lastPolledAt: new Date(), ...(inputs ? { inputs } : {}) } });
        continue;
      }
      if (j.status === "done" && j.result_url) {
        await prisma.generation.update({ where: { id: g.id }, data: { status: "SAVING", progress: 100, lastPolledAt: new Date() } });
        const ext = g.kind === "image" ? (new URL(j.result_url).pathname.match(/\.(png|jpe?g|webp)$/i)?.[1] ?? "png") : "mp4";
        const file = await saveFromUrl(j.result_url, `${g.id}.${ext.toLowerCase()}`);
        const overlay = (g.inputs as { overlay?: TextOverlay } | null)?.overlay;
        const full = mediaPath(file);
        if (ext === "mp4" && full && hasOverlay(overlay)) await burnText(full, g.width, g.height, overlay);
        // The file carries its own story: prompt, mode, model, format, date, "made with TimeGennie" (lib/embedMeta.ts).
        if (full) await embedMetadata(full, g);
        const pv = ext === "mp4" ? await makePreviews(g.id, file) : { poster: await makeImagePoster(g.id, file), preview: null };
        await prisma.generation.update({
          where: { id: g.id },
          data: { status: "DONE", resultPath: file, posterPath: pv.poster, previewPath: pv.preview, finishedAt: new Date(), lastPolledAt: new Date() },
        });
        // Characters & places: a finished pro image made to be saved becomes a cast item.
        const cast = (g.inputs as { cast?: { kind: string; name: string } } | null)?.cast;
        if (cast && g.kind === "image")
          await prisma.castItem
            .create({ data: { userId: g.userId, kind: cast.kind, name: cast.name, description: g.prompt, fileName: file, generationId: g.id } })
            .catch(() => {}); // unique generationId: a retried SAVING never saves twice
        await noteCost(g, j.price).catch((e) => console.warn(`[cost] ${g.id}:`, (e as Error).message));
        console.log(`[poller] ${g.id} done`);
      } else if (j.status === "error") {
        await noteCost(g, j.price).catch((e) => console.warn(`[cost] ${g.id}:`, (e as Error).message));
        await fail(g.id, g.userId, g.credits, j.error_reason || j.error_code || "Generation failed");
      } else {
        await prisma.generation.update({
          where: { id: g.id },
          data: {
            status: j.status === "processing" ? "PROCESSING" : "QUEUED",
            progress: typeof j.progress === "number" ? j.progress : g.progress,
            lastPolledAt: new Date(),
          },
        });
      }
    } catch (e) {
      console.warn(`[poller] ${g.id}:`, (e as Error).message);
    }
  }
}
