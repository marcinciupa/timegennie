import "server-only";
import { createHash, randomInt } from "node:crypto";
import type { Generation } from "@prisma/client";
import { EFFECTS, type Effect } from "./effects";
import { BASE } from "./oauth";
import { prisma } from "./prisma";

// Public links: /s/<shareId>. Ten random base62 characters (~59 bits): unguessable, short enough to paste anywhere.
// Stopping a share clears the id; sharing again makes a new one, so an old link never comes back to life.

const ALPHABET = "0123456789ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz";
export const SHARE_ID = /^[0-9A-Za-z]{10}$/;

export function newShareId(): string {
  let s = "";
  for (let i = 0; i < 10; i++) s += ALPHABET[randomInt(ALPHABET.length)];
  return s;
}

export const APP_URL = BASE; // absolute, for Open Graph tags
export const SITE_URL = (process.env.NEXT_PUBLIC_SITE_URL || "https://timegennie.app").replace(/\/$/, "");

/** Only finished work with a file can have a public link. */
export const canShare = (g: Pick<Generation, "status" | "resultPath">) => g.status === "DONE" && !!g.resultPath;

/** File names under /s/<id>/ — the page never reveals the cuid names in MEDIA_DIR. `preview`: the small silent clip
 *  a tile on Explore plays (videos only, when it was made). */
export function publicFiles(g: Pick<Generation, "kind" | "resultPath" | "posterPath"> & { previewPath?: string | null }) {
  if (g.kind === "image") {
    const image = `image.${(g.resultPath ?? "").split(".").pop()?.toLowerCase()}`;
    // Newer images carry a 540 px poster (previews.ts); older ones use the image itself.
    return { main: image, poster: g.posterPath ? "poster.jpg" : image, preview: null };
  }
  return { main: "video.mp4", poster: g.posterPath ? "poster.jpg" : null, preview: g.previewPath ? "preview.mp4" : null };
}

// Link previews (WhatsApp, Slack, X…), crawlers and scripts do not count as views.
export const BOT_UA =
  /bot|crawl|spider|slurp|preview|facebookexternalhit|facebot|whatsapp|telegram|discord|slack|skype|linkedin|twitter|pinterest|embedly|quora|vkshare|headless|lighthouse|curl|wget|python|go-http/i;

/** The job a result comes from: an HD upscale shows the effect and kind of the clip it upscaled. */
export async function originOf(g: Pick<Generation, "kind" | "effect" | "parentId">): Promise<{ kind: string; fx?: Effect }> {
  let src: { kind: string; effect: string | null } = g;
  if (g.kind === "upscale" && g.parentId) {
    src = (await prisma.generation.findUnique({ where: { id: g.parentId }, select: { kind: true, effect: true } })) ?? g;
  }
  return { kind: src.kind, fx: src.effect ? EFFECTS.find((e) => e.id === src.effect) : undefined };
}

/** "Collectible figure video", "Talking photo in HD", "AI image": the page title and the link preview title. */
export function shareTitle(kind: string, fx: Effect | undefined, upscaled: boolean): string {
  const base = fx
    ? /video$/i.test(fx.name)
      ? fx.name
      : `${fx.name} video`
    : ({ image: "AI image", talking: "Talking photo", "image-to-video": "Animated photo", "reference-to-video": "AI video from photos" } as Record<string, string>)[kind] ?? "AI video";
  return upscaled ? `${base} in HD` : base;
}

/** Same person reporting again is recognised without storing the IP. */
export function ipHash(req: Request): string | null {
  const ip = req.headers.get("x-forwarded-for")?.split(",")[0]?.trim() || req.headers.get("x-real-ip") || "";
  return ip ? createHash("sha256").update(`${ip}|${process.env.NEXTAUTH_SECRET ?? ""}`).digest("hex").slice(0, 32) : null;
}
