import type { Generation } from "@prisma/client";
import { modelName } from "./modelNames";
import { ALL_ERAS } from "./eras";
import { formatTime } from "./eras/bands";

// TimeGennie: a print says the stop it was developed at ("Wet plate", "1890"), never its long prompt.
const STOPS = new Map(ALL_ERAS.map((e) => [e.id, { name: e.name, when: formatTime({ year: e.snap, exp10: e.exp10 }) }]));

// What an owner sees of their own jobs: nothing an admin took down, and no model samples an admin ran on their own account.
export const OWNER_VISIBLE = { removedAt: null, platform: { not: "sample" } };

export interface GenerationDto {
  id: string;
  kind: "image" | "text-to-video" | "image-to-video" | "reference-to-video" | "talking" | "upscale";
  stage: string | null;
  parentId: string | null;
  scenes: number;
  sourceId: string | null;
  effect: string | null;
  castSave: boolean; // a pro image made to become a saved character or place
  castIds: string[]; // scene frame: the character and place it was made from
  free: boolean;
  prompt: string;
  finalPrompt: string | null;
  preset: string;
  modelName: string | null; // "Fast (LTX-2.5)", "Seedance 2.5" (lib/modelNames.ts)
  aspect: string;
  seconds: number;
  credits: number;
  status: Generation["status"];
  progress: number;
  url: string | null;
  poster: string | null;
  preview: string | null;
  error: string | null;
  createdAt: string;
  finishedAt: string | null;
  // The live link /s/<id>. `listed`: its owner chose Public, so it is on Explore and search engines may index it
  // (#T1553); otherwise it is Link only. `likes`: its hearts.
  share: { path: string; views: number; listed: boolean; likes: number } | null;
  shareBlocked: boolean; // an admin turned sharing off for this one
  exploreBlocked: boolean; // an admin took it off Explore: it can be shared as Link only, not as Public
  fromPhoto: boolean; // made from an uploaded picture: sharing offers Link only first
  /** made from the product's picks (lib/product.ts): the picks and the photo, to open it again (owner's view only) */
  picks: unknown | null;
  picksFrom: { id: string; url: string } | null;
  /** TimeGennie: the stop on the timeline it was developed at (its effect), or null */
  stop: { name: string; when: string } | null;
  /** the rest the product kept on it (lib/product.ts ProductPlan.meta), owner's view only */
  inputs: Record<string, unknown> | null;
}

export function toDto(g: Generation): GenerationDto {
  return {
    id: g.id,
    kind: g.kind as GenerationDto["kind"],
    stage: g.stage,
    parentId: g.parentId,
    scenes: g.scenes,
    sourceId: g.sourceId,
    effect: g.effect,
    castSave: !!(g.inputs as { cast?: unknown } | null)?.cast,
    castIds: ((g.inputs as { castIds?: string[] } | null)?.castIds ?? []).filter((x) => typeof x === "string"),
    free: g.free,
    prompt: g.prompt,
    finalPrompt: g.finalPrompt,
    preset: g.preset,
    modelName: modelName(g),
    aspect: g.aspect,
    seconds: g.seconds,
    credits: g.credits,
    status: g.status,
    progress: g.progress,
    url: g.resultPath ? `/media/${g.resultPath}` : null,
    poster: g.posterPath ? `/media/${g.posterPath}` : g.kind === "image" && g.resultPath ? `/media/${g.resultPath}` : null,
    preview: g.previewPath ? `/media/${g.previewPath}` : null,
    error: g.error,
    createdAt: g.createdAt.toISOString(),
    finishedAt: g.finishedAt?.toISOString() ?? null,
    share: g.shareId ? { path: `/s/${g.shareId}`, views: g.shareViews, listed: !!g.listedAt, likes: g.likeCount } : null,
    shareBlocked: !!g.shareBlockedAt,
    exploreBlocked: !!g.exploreBlockedAt,
    fromPhoto: g.fromPhoto,
    // made from the product's picks: the picks and the photo (owner's own view; never on public pages)
    picks: (g.inputs as { picks?: unknown } | null)?.picks ?? null,
    picksFrom: (g.inputs as { picksFrom?: { id: string; url: string } } | null)?.picksFrom ?? null,
    inputs: (g.inputs as Record<string, unknown> | null) ?? null,
    stop: (g.effect && STOPS.get(g.effect)) || null,
  };
}
