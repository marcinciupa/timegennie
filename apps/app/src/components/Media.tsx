"use client";

import type { GenerationDto } from "@/lib/dto";
import { EFFECTS } from "@/lib/effects";

export const RATIO_CLASS: Record<string, string> = { "9:16": "aspect-[9/16]", "16:9": "aspect-video", "1:1": "aspect-square" };

export const isVideo = (g: GenerationDto) => g.kind !== "image";

/** The finished file itself — <img> for images, <video> for clips. */
export function MediaView({ g, controls = false, className = "" }: { g: GenerationDto; controls?: boolean; className?: string }) {
  if (!g.url) return null;
  if (!isVideo(g)) {
    // eslint-disable-next-line @next/next/no-img-element
    return <img src={g.url} alt={g.prompt} className={`h-full w-full object-cover ${className}`} />;
  }
  return controls ? (
    <video key={g.url} src={g.url} controls autoPlay loop playsInline className={`h-full w-full object-cover ${className}`} />
  ) : (
    <video src={`${g.url}#t=0.1`} muted playsInline preload="metadata" className={`h-full w-full object-cover ${className}`} />
  );
}

export function statusLine(g: GenerationDto): string {
  if (g.kind === "talking" && g.stage === "voice") return "Recording the voice";
  if (g.status === "QUEUED") return "Waiting for my turn";
  if (g.status === "SAVING") return "Saving";
  if (g.status === "PROCESSING") return g.progress > 0 ? `Rendering ${Math.round(g.progress)}%` : "Rendering";
  if (g.status === "FAILED") return g.credits > 0 ? `${g.error ?? "Failed"}. Moments returned.` : (g.error ?? "Failed");
  return "";
}

export function kindLabel(g: GenerationDto): string {
  if (g.kind === "image") return "Image";
  if (g.kind === "image-to-video") return `Animated, ${g.seconds}s`;
  if (g.kind === "reference-to-video") return g.scenes > 1 ? `Your photos, ${g.scenes} scenes` : `Your photos, ${g.seconds}s`;
  if (g.kind === "talking") return `Talking photo, ${g.seconds}s`;
  if (g.kind === "upscale") return "HD upscale";
  const fx = g.effect ? EFFECTS.find((e) => e.id === g.effect) : undefined;
  if (fx) return `${fx.name}, ${g.seconds}s`;
  return g.scenes > 1 ? `Video, ${g.scenes} scenes` : `Video, ${g.seconds}s`;
}
