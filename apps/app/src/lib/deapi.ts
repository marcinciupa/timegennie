import "server-only";
import { readFile } from "node:fs/promises";
import path from "node:path";

// deAPI client — API v2 ONLY (https://docs.deapi.ai/llms.txt). No v1 endpoints.

const BASE = (process.env.DEAPI_BASE_URL || "https://api.deapi.ai/api/v2").replace(/\/$/, ""); // the variable is for tests only

function key(): string {
  const k = process.env.DEAPI_API_KEY;
  if (!k) throw new Error("DEAPI_API_KEY is not set");
  return k;
}

export class DeapiError extends Error {
  constructor(
    message: string,
    public status: number,
    public body?: unknown,
  ) {
    super(message);
  }
}

async function call<T>(method: "GET" | "POST", p: string, body?: Record<string, unknown> | FormData): Promise<T> {
  const headers: Record<string, string> = { Authorization: `Bearer ${key()}`, Accept: "application/json" };
  let payload: BodyInit | undefined;
  if (body instanceof FormData) payload = body;
  else if (body) {
    headers["Content-Type"] = "application/json";
    payload = JSON.stringify(body);
  }
  let res: Response;
  try {
    res = await fetch(`${BASE}${p}`, { method, headers, body: payload, cache: "no-store" });
  } catch (e) {
    // undici hides the real reason in `cause` (ECONNRESET, UND_ERR_SOCKET, ENOTFOUND…) — surface it in the log.
    const cause = (e as { cause?: { code?: string; message?: string } }).cause;
    console.error(`[deapi] ${method} ${p} network error:`, cause?.code ?? "", cause?.message ?? (e as Error).message);
    throw new DeapiError(`deAPI ${method} ${p} → network error (${cause?.code ?? (e as Error).message})`, 0);
  }
  const text = await res.text();
  let json: unknown = undefined;
  try {
    json = text ? JSON.parse(text) : undefined;
  } catch {
    /* non-JSON error page */
  }
  if (!res.ok) {
    const msg = (json as { message?: string })?.message ?? text.slice(0, 200) ?? res.statusText;
    throw new DeapiError(`deAPI ${method} ${p} → ${res.status}: ${msg}`, res.status, json);
  }
  return json as T;
}

const seed = () => Math.floor(Math.random() * 2_147_483_647);

// ─── Prices ───

/**
 * What a /price endpoint answers. On our own fleet the amount is exact. For an external model (Seedance, Kling, GPT Image,
 * Nano Banana) it is an estimate, and `basis` says from what: "price_matrix" is deAPI's own table, "request_params" what
 * jobs with these same fields were billed, "model_history" the model's past jobs whatever their size and quality,
 * "model_default" a fallback while the model has no history. deAPI's fifth answer, "unavailable", comes with a price of
 * 0.0 that its documentation says must not be relied on: that is no price, and price() refuses it, so nothing is ever
 * sold at the one credit a zero would make.
 */
export interface Quote {
  usd: number;
  estimated: boolean;
  basis: string | null;
}

type PriceAnswer = { price?: number; data?: { price?: number; is_estimated?: boolean | null; estimate_basis?: string | null } };

async function price(p: string, body: Record<string, unknown> | FormData): Promise<Quote> {
  const r = await call<PriceAnswer>("POST", p, body);
  const usd = r.data?.price ?? r.price;
  if (typeof usd !== "number" || !Number.isFinite(usd) || usd < 0) throw new DeapiError(`deAPI POST ${p} gave no price`, 502, r);
  const estimated = r.data?.is_estimated === true;
  const basis = r.data?.estimate_basis ?? null;
  if (basis === "unavailable" || (estimated && usd <= 0)) throw new DeapiError(`deAPI POST ${p} has no price for this job yet (${basis ?? "an estimate of zero"})`, 502, r);
  return { usd, estimated, basis };
}

const form = (fields: Record<string, unknown>): FormData => {
  const fd = new FormData();
  for (const [k, v] of Object.entries(fields)) if (v !== undefined) fd.append(k, String(v));
  return fd;
};

// ─── Images ───

export interface ImageParams {
  prompt: string;
  model: string;
  width: number;
  height: number;
  steps?: number;
  quality?: string; // GPT Image: low | medium | high
}

const imageBody = (p: ImageParams) => ({
  prompt: p.prompt,
  model: p.model,
  width: p.width,
  height: p.height,
  steps: p.steps,
  quality: p.quality,
  seed: seed(),
});

export interface ApiModel {
  name: string;
  slug: string;
  inference_types: string[];
  tags?: string[] | null; // "external": the model runs at an outside provider, so its prices are estimates until a job settles
  status?: string | null;
  info?: { limits?: Record<string, unknown> | null; defaults?: Record<string, unknown> | null; features?: Record<string, unknown> | null } | null;
}

/** GET /models, every page. The list pages itself and ignores per_page, so a short result means stop, not "that's all". */
export async function listModels(): Promise<ApiModel[]> {
  const rows: ApiModel[] = [];
  for (let page = 1; page <= 20; page++) {
    const r = await call<{ data: ApiModel[]; meta?: { total?: number; last_page?: number } }>("GET", `/models?limit=200&page=${page}`);
    rows.push(...r.data);
    if (page >= (r.meta?.last_page ?? 1)) {
      if (r.meta?.total !== undefined && r.meta.total !== rows.length) throw new DeapiError(`deAPI model list is incomplete: ${rows.length} of ${r.meta.total}`, 502);
      return rows;
    }
  }
  throw new DeapiError("deAPI model list has too many pages", 502);
}

/** GET /account/balance → USD left on our deAPI account */
export async function getBalance(): Promise<number> {
  const r = await call<{ data: { balance: number } }>("GET", "/account/balance");
  return r.data.balance;
}

export interface KeyLimit {
  limit: number | null; // USD the key may spend per window; null = no limit on the key
  left: number | null;
  interval: string | null; // daily | weekly | monthly | none
  resetsAt: string | null;
}

/** GET /key: the spend limit of the key we send with, and what is left of it now. Works with any key role. */
export async function getKeyLimit(): Promise<KeyLimit> {
  const r = await call<{ data: { limit?: number | null; limit_remaining?: number | null; reset_interval?: string | null; limit_resets_at?: string | null } }>("GET", "/key");
  const d = r.data ?? {};
  const limit = typeof d.limit === "number" ? d.limit : null;
  return { limit, left: limit === null ? null : typeof d.limit_remaining === "number" ? d.limit_remaining : null, interval: d.reset_interval ?? null, resetsAt: d.limit_resets_at ?? null };
}

/** POST /images/generations/price → USD */
export const quoteImage = (p: ImageParams): Promise<Quote> => price("/images/generations/price", imageBody(p));

/** POST /images/generations → request_id */
export async function submitImage(p: ImageParams): Promise<string> {
  const r = await call<{ data: { request_id: string } }>("POST", "/images/generations", imageBody(p));
  return r.data.request_id;
}

/**
 * POST /images/edits/price (multipart, no file needed) → USD.
 * For external models this answer is a flat number from past jobs, whatever the quality and size: gpt-image-2 says $0.0073 at "high",
 * what a low-quality minimum-size job pays, where generating the same picture is quoted $0.12 to $0.21. An edit makes the same picture
 * and reads one more, so it never costs less than generating it. Both prices or none: a failed quote starts no job.
 */
export async function quoteImageEdit(p: ImageParams): Promise<Quote> {
  const [edit, plain] = await Promise.all([price("/images/edits/price", form(imageBody(p))), quoteImage(p)]);
  return edit.usd >= plain.usd ? edit : plain;
}

/** POST /images/background-removals (Ben2): the subject cut out, as a PNG with a transparent background → request_id.
 *  For a product that needs the subject alone. */
export async function submitBackgroundRemoval(image: string): Promise<string> {
  const fd = new FormData();
  fd.append("model", "Ben2");
  await attach(fd, "image", image);
  const r = await call<{ data: { request_id: string } }>("POST", "/images/background-removals", fd);
  return r.data.request_id;
}

/** POST /images/edits — change a picture (or combine up to 3) with a text instruction → request_id */
export async function submitImageEdit(p: ImageParams, images: string[]): Promise<string> {
  const fd = new FormData();
  for (const [k, v] of Object.entries(imageBody(p))) if (v !== undefined) fd.append(k, String(v));
  if (images.length === 1) await attach(fd, "image", images[0]);
  else for (const f of images) await attach(fd, "images[]", f);
  const r = await call<{ data: { request_id: string } }>("POST", "/images/edits", fd);
  return r.data.request_id;
}

// ─── Videos ───

export interface VideoParams {
  prompt: string;
  model: string;
  width: number;
  height: number;
  frames: number;
  fps: number;
}

const videoBody = (p: VideoParams) => ({
  prompt: p.prompt,
  model: p.model,
  width: p.width,
  height: p.height,
  frames: p.frames,
  fps: p.fps,
  seed: seed(),
});

/** POST /videos/generations/price → USD */
export const quoteTextToVideo = (p: VideoParams): Promise<Quote> => price("/videos/generations/price", videoBody(p));

/** POST /videos/generations → request_id */
export async function submitTextToVideo(p: VideoParams): Promise<string> {
  const r = await call<{ data: { request_id: string } }>("POST", "/videos/generations", videoBody(p));
  return r.data.request_id;
}

function videoForm(p: VideoParams): FormData {
  const fd = new FormData();
  for (const [k, v] of Object.entries(videoBody(p))) fd.append(k, String(v));
  return fd;
}

function mimeOf(file: string): string {
  const ext = path.extname(file).slice(1).toLowerCase();
  if (ext === "jpg" || ext === "jpeg") return "image/jpeg";
  if (ext === "webp") return "image/webp";
  if (ext === "mp3") return "audio/mpeg";
  if (ext === "mp4") return "video/mp4";
  return "image/png";
}

async function attach(fd: FormData, field: string, file: string) {
  const bytes = await readFile(file);
  fd.append(field, new Blob([bytes], { type: mimeOf(file) }), path.basename(file));
}

/** POST /videos/animations/price (multipart, no file needed for a quote) → USD */
export const quoteAnimation = (p: VideoParams): Promise<Quote> => price("/videos/animations/price", videoForm(p));

/** POST /videos/animations — first frame (+ optional last frame) → request_id */
export async function submitAnimation(p: VideoParams, firstFrame: string, lastFrame?: string): Promise<string> {
  const fd = videoForm(p);
  await attach(fd, "first_frame_image", firstFrame);
  if (lastFrame) await attach(fd, "last_frame_image", lastFrame);
  const r = await call<{ data: { request_id: string } }>("POST", "/videos/animations", fd);
  return r.data.request_id;
}

/** POST /videos/animations — reference mode: ref_images[i] is <Picture i+1> in the prompt (MiniMax H3, max 3). */
export async function submitReferences(p: VideoParams, refs: string[]): Promise<string> {
  const fd = videoForm(p);
  for (let i = 0; i < refs.length; i++) await attach(fd, `ref_images[${i}]`, refs[i]);
  const r = await call<{ data: { request_id: string } }>("POST", "/videos/animations", fd);
  return r.data.request_id;
}

// ─── Talking photo: voice (TTS) → audio-driven video ───

export interface VoiceParams {
  text: string;
  model: string;
  lang: string;
  voice: string;
}

const voiceBody = (v: VoiceParams) => ({ ...v, format: "mp3", sample_rate: 24000, speed: 1 });

export const quoteVoice = (v: VoiceParams): Promise<Quote> => price("/audio/speech/price", voiceBody(v));

export async function submitVoice(v: VoiceParams): Promise<string> {
  const r = await call<{ data: { request_id: string } }>("POST", "/audio/speech", voiceBody(v));
  return r.data.request_id;
}

export const quoteAudioSync = (p: VideoParams): Promise<Quote> => price("/videos/audio-syncs/price", videoForm(p));

/** POST /videos/audio-syncs — the audio drives the video; first frame = the face photo. */
export async function submitAudioSync(p: VideoParams, audio: string, firstFrame: string): Promise<string> {
  const fd = videoForm(p);
  await attach(fd, "audio", audio);
  await attach(fd, "first_frame_image", firstFrame);
  const r = await call<{ data: { request_id: string } }>("POST", "/videos/audio-syncs", fd);
  return r.data.request_id;
}

// ─── Upscale ───

export interface UpscaleParams {
  model: string; // RealESRGAN_Vid_x2 | FlashVSR_Tiny
  scale?: number; // FlashVSR only
  width: number;
  height: number;
  seconds: number;
}

export const quoteUpscale = (u: UpscaleParams): Promise<Quote> =>
  price("/videos/upscales/price", { model: u.model, width: u.width, height: u.height, duration: u.seconds, ...(u.scale ? { scale: u.scale } : {}) });

export async function submitUpscale(u: UpscaleParams, video: string): Promise<string> {
  const fd = new FormData();
  fd.append("model", u.model);
  if (u.scale) fd.append("scale", String(u.scale));
  await attach(fd, "video", video);
  const r = await call<{ data: { request_id: string } }>("POST", "/videos/upscales", fd);
  return r.data.request_id;
}

// ─── Prompt booster ───

export type BoostType = "images.generations" | "videos.generations" | "videos.animations";

/**
 * POST /prompts/enhancements/price (multipart) → USD for one rewrite. Priced on a long prompt (an effect's template with
 * its subject runs to several hundred characters), so the quote is never below what a real rewrite costs.
 */
export const quoteBoost = (type: BoostType, modelSlug: string): Promise<Quote> =>
  price("/prompts/enhancements/price", form({ prompt: "A cinematic shot. ".repeat(50).trim(), type, model_slug: modelSlug }));

/** POST /prompts/enhancements (multipart). Returns null when it fails — caller keeps the raw prompt. */
export async function boostPrompt(prompt: string, modelSlug: string, type: BoostType, imageFile?: string): Promise<string | null> {
  const fd = new FormData();
  fd.append("prompt", prompt);
  fd.append("type", type);
  fd.append("model_slug", modelSlug);
  if (imageFile) {
    const bytes = await readFile(imageFile);
    fd.append("image", new Blob([bytes], { type: "image/png" }), path.basename(imageFile));
  }
  try {
    const r = await call<{ prompt?: string; data?: { prompt?: string } }>("POST", "/prompts/enhancements", fd);
    const out = r.prompt ?? r.data?.prompt;
    return out && out.trim().length > 0 ? out.trim() : null;
  } catch (e) {
    console.warn("[deapi] prompt booster failed, using raw prompt:", (e as Error).message);
    return null;
  }
}

// ─── Jobs ───

export interface JobStatus {
  status: "pending" | "processing" | "done" | "error";
  progress?: number | null;
  result_url?: string | null;
  error_code?: string | null;
  error_reason?: string | null;
  retryable?: boolean | null;
  refunded?: boolean | null;
  // What the job cost us, once it is done or failed (0 after a refund). External models settle later under the same id:
  // until then the amount is the estimate from the start and is_estimated is true.
  price?: { amount: number; is_estimated: boolean } | null;
}

/** GET /jobs/{id} */
export async function getJob(requestId: string): Promise<JobStatus> {
  const r = await call<{ data: JobStatus }>("GET", `/jobs/${encodeURIComponent(requestId)}`);
  return r.data;
}
