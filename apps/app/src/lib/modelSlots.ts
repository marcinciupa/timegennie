// The places in the product that use a model. People choose Fast or Premium; the admin decides what runs behind them.
// These defaults are what ran before the Models page existed: with nothing published, jobs go out exactly as they did.
// Client-safe: no server code here.

import { IMAGE_PRESET, PRO_IMAGE_PRESET, VIDEO_PRESETS, type Aspect } from "./presets";

export const SLOT_IDS = ["image", "image-pro", "fast", "premium", "talking", "voice-en", "voice-intl", "upscale-hd", "upscale-hd-pro", "edit"] as const;
export type SlotId = (typeof SLOT_IDS)[number];
export const isSlot = (v: unknown): v is SlotId => SLOT_IDS.includes(v as SlotId);

export interface SlotConfig {
  provider: string;
  model: string;
  enabled: boolean;
  steps?: number;
  quality?: string;
  fps?: number;
  sizes?: Record<Aspect, [number, number]>;
  frames?: Record<string, number>; // seconds → frames; "max" for the talking photo, which asks for the most and is trimmed to the voice
  scale?: number;
}

export const SLOT_INFO: Record<SlotId, { label: string; note: string; needs: string[]; shape: "image" | "video" | "talking" | "voice" | "upscale" }> = {
  image: { label: "Image", note: "Image mode, and the free images", needs: ["txt2img", "img2img"], shape: "image" },
  "image-pro": { label: "Pro image", note: "Characters, places and scene frames", needs: ["txt2img", "img2img"], shape: "image" },
  fast: { label: "Fast video", note: "Fast in the form, and effects without “Premium”", needs: ["txt2video", "img2video"], shape: "video" },
  premium: { label: "Premium video", note: "Premium, scenes, ingredients and photo effects", needs: ["txt2video", "img2video"], shape: "video" },
  talking: { label: "Talking photo", note: "The video that follows the voice", needs: ["audio2video"], shape: "talking" },
  "voice-en": { label: "English voices", note: "Three voices in Talking photo", needs: ["txt2audio"], shape: "voice" },
  "voice-intl": { label: "Polish, Spanish, German voices", note: "Three voices in Talking photo", needs: ["txt2audio"], shape: "voice" },
  "upscale-hd": { label: "HD upscale", note: "Library: make it HD", needs: ["vid-upscale"], shape: "upscale" },
  "upscale-hd-pro": { label: "HD Pro upscale", note: "Library: make it HD Pro", needs: ["vid-upscale"], shape: "upscale" },
  edit: { label: "Photo edit", note: "The product's own edits of a user's photo (lib/product.ts)", needs: ["img2img"], shape: "image" },
};

const fps = VIDEO_PRESETS.fast.fps;

export const DEFAULT_SLOTS: Record<SlotId, SlotConfig> = {
  image: { provider: "deapi", model: IMAGE_PRESET.model, enabled: true, steps: IMAGE_PRESET.steps, sizes: IMAGE_PRESET.sizes },
  "image-pro": { provider: "deapi", model: PRO_IMAGE_PRESET.model, enabled: true, quality: PRO_IMAGE_PRESET.quality, sizes: PRO_IMAGE_PRESET.sizes },
  fast: { provider: "deapi", model: VIDEO_PRESETS.fast.model, enabled: true, fps, sizes: VIDEO_PRESETS.fast.sizes, frames: VIDEO_PRESETS.fast.frames },
  premium: { provider: "deapi", model: VIDEO_PRESETS.premium.model, enabled: true, fps: VIDEO_PRESETS.premium.fps, sizes: VIDEO_PRESETS.premium.sizes, frames: VIDEO_PRESETS.premium.frames },
  // Always the most frames: audio-sync trims the video to the voice, so a long script is never cut off.
  talking: { provider: "deapi", model: VIDEO_PRESETS.fast.model, enabled: true, fps, sizes: VIDEO_PRESETS.fast.sizes, frames: { max: 241 } },
  "voice-en": { provider: "deapi", model: "Kokoro", enabled: true },
  "voice-intl": { provider: "deapi", model: "Chatterbox", enabled: true },
  "upscale-hd": { provider: "deapi", model: "RealESRGAN_Vid_x2", enabled: true },
  "upscale-hd-pro": { provider: "deapi", model: "FlashVSR_Tiny", enabled: true, scale: 2 },
  // The product's edits of a photo (lib/product.ts): Nano Banana 2.1 keeps a face or a hand as it is. The job is sized to the photo's own shape (lib/jobs.ts); these
  // sizes price it and stand in when the photo can't be read.
  edit: { provider: "deapi", model: "nano-banana-2.1", enabled: true, sizes: { "9:16": [768, 1344], "16:9": [1344, 768], "1:1": [1024, 1024] } },
};
