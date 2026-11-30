import "server-only";
import { createHash } from "node:crypto";
import { prisma } from "./prisma";
import { publicFiles } from "./share";
import { ON_EXPLORE } from "./explore";

// The old feed (the Constellation) for app builds from before 13.11.2026, which still call /api/constellation;
// the current apps read Explore (lib/explore.ts). Same rules as Explore: only what was shared as Public, and a person's
// prompt is never shown. Media goes through the share routes, never /media, so a stopped share really disappears.
// Authors stay anonymous (a stable handle).

export interface ConstellationItem {
  id: string;
  kind: "image" | "video";
  effect: string | null;
  prompt: string;
  aspect: string;
  seconds: number;
  author: string;
  views: number;
  url: string;
  poster: string | null;
  page: string;
  at: string;
}

const TAKE = 60;
export const MAX_TAKE = 120;

export function authorHandle(userId: string): string {
  const h = createHash("sha256").update(userId).digest("hex");
  return `Stargazer ${(parseInt(h.slice(0, 6), 16) % 9000) + 1000}`;
}

export async function listConstellation(take = TAKE): Promise<ConstellationItem[]> {
  const rows = await prisma.generation.findMany({
    // Only what its owner shared as Public (Patryk's Explore, 12.11): a "Link only" share never shows in a feed.
    where: { ...ON_EXPLORE, shareBlockedAt: null, exploreBlockedAt: null },
    orderBy: { listedAt: "desc" },
    take,
    select: { shareId: true, listedAt: true, userId: true, kind: true, effect: true, prompt: true, aspect: true, seconds: true, resultPath: true, posterPath: true, shareViews: true, sharedAt: true, createdAt: true },
  });
  return rows.map((g) => {
    const files = publicFiles(g);
    const base = `/s/${g.shareId}`;
    return {
      id: g.shareId!,
      kind: g.kind === "image" ? "image" : "video",
      effect: g.effect,
      prompt: "", // Explore never shows a person's prompt (Patryk, 12.11)
      aspect: g.aspect,
      seconds: g.seconds,
      author: authorHandle(g.userId),
      views: g.shareViews,
      url: `${base}/${files.main}`,
      poster: files.poster ? `${base}/${files.poster}` : null,
      page: base,
      at: (g.listedAt ?? g.sharedAt ?? g.createdAt).toISOString(),
    };
  });
}
