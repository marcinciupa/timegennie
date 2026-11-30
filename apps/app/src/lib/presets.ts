// Presets exposed to users. Every size/frame value here was checked
// against GET /api/v2/models limits on 2026-09-26 — re-check when models change.
//
// FLUX.2 Klein 4B: w/h multiple of 16, 256–1536, steps fixed 4
// LTX-2.5:    w/h multiple of 64, ≤1,032,192 px, side ≤1344, aspect ≤2, frames 49–241 @24fps
// MiniMax H3: w/h multiple of 32, ≤1,032,192 px, side ≤1344,            frames 56–243 @24fps

export type VideoPresetId = "fast" | "premium";
export type Aspect = "9:16" | "16:9" | "1:1";
export type Seconds = 5 | 10;
export type Kind = "image" | "text-to-video" | "image-to-video";

export const ASPECTS: Aspect[] = ["9:16", "16:9", "1:1"];
export const SECONDS: Seconds[] = [5, 10];

export const IMAGE_PRESET = {
  model: "Flux_2_Klein_4B_BF16",
  steps: 4,
  sizes: { "9:16": [768, 1344], "16:9": [1344, 768], "1:1": [1024, 1024] } as Record<Aspect, [number, number]>,
};

/** Characters, places and scene frames: GPT Image 2 keeps a person and a place the same across pictures. Never free. */
export const PRO_IMAGE_PRESET = {
  model: "gpt-image-2",
  quality: "high",
  sizes: { "9:16": [768, 1344], "16:9": [1344, 768], "1:1": [1024, 1024] } as Record<Aspect, [number, number]>,
};

interface VideoPresetDef {
  id: VideoPresetId;
  model: string;
  fps: number;
  sizes: Record<Aspect, [number, number]>;
  frames: Record<Seconds, number>;
}

export const VIDEO_PRESETS: Record<VideoPresetId, VideoPresetDef> = {
  fast: {
    id: "fast",
    model: "Ltx2_5_22B_Dist_INT8",
    fps: 24,
    sizes: { "9:16": [704, 1280], "16:9": [1280, 704], "1:1": [960, 960] },
    frames: { 5: 121, 10: 241 },
  },
  premium: {
    id: "premium",
    model: "MiniMaxH3_33B_Turbo_INT8",
    fps: 24,
    sizes: { "9:16": [736, 1312], "16:9": [1312, 736], "1:1": [992, 992] },
    frames: { 5: 120, 10: 240 },
  },
};

export interface ResolvedJob {
  kind: Kind;
  preset: "image" | VideoPresetId;
  model: string;
  aspect: Aspect;
  seconds: number; // 0 for images
  width: number;
  height: number;
  frames: number; // 0 for images
  fps: number; // 0 for images
  steps?: number;
}

export function resolveImage(aspect: string): ResolvedJob | null {
  if (!ASPECTS.includes(aspect as Aspect)) return null;
  const [width, height] = IMAGE_PRESET.sizes[aspect as Aspect];
  return {
    kind: "image",
    preset: "image",
    model: IMAGE_PRESET.model,
    aspect: aspect as Aspect,
    seconds: 0,
    width,
    height,
    frames: 0,
    fps: 0,
    steps: IMAGE_PRESET.steps,
  };
}

export function resolveVideo(kind: "text-to-video" | "image-to-video", preset: string, aspect: string, seconds: number): ResolvedJob | null {
  if (!(preset in VIDEO_PRESETS)) return null;
  if (!ASPECTS.includes(aspect as Aspect)) return null;
  if (!SECONDS.includes(seconds as Seconds)) return null;
  const p = VIDEO_PRESETS[preset as VideoPresetId];
  const [width, height] = p.sizes[aspect as Aspect];
  return {
    kind,
    preset: p.id,
    model: p.model,
    aspect: aspect as Aspect,
    seconds,
    width,
    height,
    frames: p.frames[seconds as Seconds],
    fps: p.fps,
  };
}
