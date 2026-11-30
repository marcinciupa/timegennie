import "server-only";
import { Prisma } from "@prisma/client";
import { EFFECTS, type Effect } from "./effects";
import type { ExploreItem, ExploreKind, ExploreTab } from "./exploreTypes";
import { modelName } from "./modelNames";
import { prisma } from "./prisma";
import { publicMaker } from "./profile";
import { publicFiles, shareTitle } from "./share";
import { HOME } from "./home";

// Explore (#T1553, Patryk 12.11: "wpada to do jednego miejsca … taki feed … żeby dało się dawać serduszka"):
// what people shared as Public, in one place, newest first or most liked first, with hearts.
//
// A shared creation is Public or Link only, and its owner says which when they share it (ShareBlock, "Who can find
// it"). Public is listed here and its page may be indexed; Link only is what every link was before: off TimeGennie's pages
// and never indexed. The public never sees a creation's own id, its prompt or its file names: only the link's id.

export const EXPLORE_PAGE = 24;

/** Still shared and there to be watched: finished, not taken down, its owner not blocked. */
export const SHARED = {
  shareId: { not: null },
  status: "DONE",
  resultPath: { not: null },
  removedAt: null,
  user: { blockedAt: null },
} satisfies Prisma.GenerationWhereInput;

/** On Explore: shared, and its owner chose Public. */
export const ON_EXPLORE = { ...SHARED, listedAt: { not: null } } satisfies Prisma.GenerationWhereInput;

// The create form's mode for each kind of job (the form's own words: lib/modes.ts).
const MODE_OF: Record<string, string> = { image: "image", "image-to-video": "animate", "reference-to-video": "ingredients", talking: "talking" };

/** What ending a link takes with it: its place on Explore, its views and its hearts, and being a post by TimeGennie. A
 *  new link starts from nothing. */
export const UNSHARED = { shareId: null, sharedAt: null, shareViews: 0, listedAt: null, likeCount: 0, official: false, publicTitle: null } as const;

/** TimeGennie itself as the maker of what staff posted in its name (scripts/explore-post.mjs). */
export const TIMEGENNIE_MAKER = { name: "TimeGennie", picture: null, official: true } as const;

/** What a viewer can do with a post by TimeGennie that an effect did not make: the form, with its words in it. */
// (the skeleton has no free-text form, so these lead to the product's way in)
export const useWords = (_kind: string, _words: string) => ({ label: "Make your own", href: HOME });

const has = (v: unknown) => (Array.isArray(v) ? v.length > 0 : typeof v === "string" && v !== "");

/**
 * Made from a picture somebody uploaded (a photo to animate, an end frame, a face, reference pictures, pictures to
 * edit), or from something that was: the video that animates such an image, its HD version, a scene with a character
 * whose picture came from a photo. Most likely it shows a real person, so sharing offers it as Link only first
 * (GDPR art. 25(2): not public to everyone without the person's own step). Asked once, when the job is created.
 */
export async function madeFromPhoto(
  job: { inputs: Record<string, unknown> | null; sourceId?: string | null; parentId?: string | null },
  db: Prisma.TransactionClient | typeof prisma = prisma,
): Promise<boolean> {
  const i = job.inputs ?? {};
  if (has(i.first) || has(i.last) || has(i.face) || has(i.faceFile) || has(i.refs) || has(i.images)) return true;
  const castIds = Array.isArray(i.castIds) ? i.castIds.filter((x): x is string => typeof x === "string") : [];
  const cast = castIds.length ? await db.castItem.findMany({ where: { id: { in: castIds } }, select: { generationId: true } }) : [];
  const from = [job.sourceId, job.parentId, ...cast.map((c) => c.generationId)].filter((x): x is string => !!x);
  if (!from.length) return false;
  return (await db.generation.count({ where: { id: { in: from }, fromPhoto: true } })) > 0;
}

// "Collectible figure" → "collectible figure", but "FPV dive" and "3D character" stay as they are.
const lowerFirst = (s: string) => s.replace(/^[A-Z][a-z]/, (m) => m.toLowerCase());

/** What a viewer can do next: make their own with the same effect, or open the form in the mode this was made in. */
export function makeOwn(kind: string, fx?: Effect): { label: string; href: string } {
  if (fx) return { label: `Make your own ${lowerFirst(fx.name)}`, href: `/effects/${fx.id}` };
  return { label: `Make your own ${kind === "image" ? "image" : "video"}`, href: HOME };
}

// ─── The list ───

const ROW = { include: { user: { select: { blockedAt: true, nickname: true, showOnShares: true, image: true, useGooglePicture: true } } } } as const;
type Row = Prisma.GenerationGetPayload<typeof ROW>;

/** What the public sees of shared creations. `at`: when each took its place in the list being shown. */
async function toItems(rows: Row[], userId: string | null, at: (g: Row) => Date): Promise<ExploreItem[]> {
  if (!rows.length) return [];
  // An HD version shows the effect and the kind of the clip it was made from (as its own page does).
  const parentIds = rows.flatMap((g) => (g.kind === "upscale" && g.parentId ? [g.parentId] : []));
  const [parents, mine] = await Promise.all([
    parentIds.length ? prisma.generation.findMany({ where: { id: { in: parentIds } }, select: { id: true, kind: true, effect: true } }) : [],
    userId ? prisma.like.findMany({ where: { userId, generationId: { in: rows.map((g) => g.id) } }, select: { generationId: true } }) : [],
  ]);
  const liked = new Set(mine.map((l) => l.generationId));
  return rows.map((g) => {
    const origin = (g.kind === "upscale" && parents.find((p) => p.id === g.parentId)) || g;
    const fx = origin.effect ? EFFECTS.find((e) => e.id === origin.effect) : undefined;
    const files = publicFiles(g);
    const base = `/s/${g.shareId}`;
    return {
      id: g.shareId!,
      path: base,
      kind: g.kind === "image" ? "image" : "video",
      aspect: g.aspect,
      seconds: g.seconds,
      // A post by TimeGennie has its own title and shows its words; a person's creation says what it is and no more.
      title: (g.official && g.publicTitle) || shareTitle(origin.kind, fx, g.kind === "upscale"),
      words: g.official && g.prompt ? g.prompt : null,
      effect: fx ? { id: fx.id, name: fx.name, blurb: fx.blurb } : null,
      model: modelName(g),
      make: g.official && g.prompt && !fx ? useWords(origin.kind, g.prompt) : makeOwn(origin.kind, fx),
      src: `${base}/${files.main}`,
      poster: files.poster ? `${base}/${files.poster}` : null,
      preview: files.preview ? `${base}/${files.preview}` : null,
      maker: g.official ? TIMEGENNIE_MAKER : publicMaker(g.user, g.shareId!),
      likes: g.likeCount,
      liked: liked.has(g.id),
      listed: !!g.listedAt,
      at: at(g).toISOString(),
    };
  });
}

// Where a page ended, as the next request gets it back: the values the list is ordered by, of its last row.
type Cursor = { t: string; id: string; n?: number };
const pack = (c: Cursor) => Buffer.from(JSON.stringify(c)).toString("base64url");
function unpack(s: string | null | undefined): (Cursor & { at: Date }) | null {
  if (!s || s.length > 200) return null;
  try {
    const c = JSON.parse(Buffer.from(s, "base64url").toString("utf8")) as Cursor;
    const at = new Date(c.t);
    // Only what the database can take: a date in this century, a count that fits its column. Anything else is no
    // cursor at all (the first page), never an error.
    if (typeof c.id !== "string" || !c.id || c.id.length > 40 || typeof c.t !== "string" || !(at.getTime() >= 946684800000 && at.getTime() <= 4102444800000)) return null;
    if (c.n !== undefined && !(Number.isInteger(c.n) && c.n >= 0 && c.n <= 2147483647)) return null;
    return { ...c, at };
  } catch {
    return null;
  }
}

export const exploreTab = (v: unknown): ExploreTab => (v === "top" || v === "liked" ? v : "new");
export const exploreKind = (v: unknown): ExploreKind => (v === "videos" || v === "images" ? v : "all");

/**
 * One page of Explore. New: by when each was made Public. Top: by hearts, then newest. Liked: what this account gave
 * a heart to, by when (also links that are Link only: whoever liked one had its link).
 */
export async function explorePage(o: { tab: ExploreTab; kind: ExploreKind; after?: string | null; userId: string | null; take?: number }): Promise<{ items: ExploreItem[]; next: string | null }> {
  const take = Math.min(Math.max(o.take ?? EXPLORE_PAGE, 1), 60);
  const c = unpack(o.after);
  const kind: Prisma.GenerationWhereInput = o.kind === "videos" ? { kind: { not: "image" } } : o.kind === "images" ? { kind: "image" } : {};

  if (o.tab === "liked") {
    if (!o.userId) return { items: [], next: null };
    const likes = await prisma.like.findMany({
      where: {
        userId: o.userId,
        generation: { ...SHARED, ...kind },
        ...(c ? { OR: [{ createdAt: { lt: c.at } }, { createdAt: c.at, generationId: { lt: c.id } }] } : {}),
      },
      orderBy: [{ createdAt: "desc" }, { generationId: "desc" }],
      take: take + 1,
      include: { generation: ROW },
    });
    const page = likes.slice(0, take);
    const when = new Map(page.map((l) => [l.generationId, l.createdAt]));
    const last = page[page.length - 1];
    return {
      items: await toItems(page.map((l) => l.generation), o.userId, (g) => when.get(g.id)!),
      next: likes.length > take && last ? pack({ t: last.createdAt.toISOString(), id: last.generationId }) : null,
    };
  }

  const top = o.tab === "top";
  const after: Prisma.GenerationWhereInput = !c
    ? {}
    : top && c.n !== undefined
      ? { OR: [{ likeCount: { lt: c.n } }, { likeCount: c.n, listedAt: { lt: c.at } }, { likeCount: c.n, listedAt: c.at, id: { lt: c.id } }] }
      : { OR: [{ listedAt: { lt: c.at } }, { listedAt: c.at, id: { lt: c.id } }] };
  const rows = await prisma.generation.findMany({
    where: { AND: [ON_EXPLORE, kind, after] },
    orderBy: top ? [{ likeCount: "desc" }, { listedAt: "desc" }, { id: "desc" }] : [{ listedAt: "desc" }, { id: "desc" }],
    take: take + 1,
    ...ROW,
  });
  const page = rows.slice(0, take);
  const last = page[page.length - 1];
  return {
    items: await toItems(page, o.userId, (g) => g.listedAt!),
    next: rows.length > take && last ? pack({ t: last.listedAt!.toISOString(), id: last.id, ...(top ? { n: last.likeCount } : {}) }) : null,
  };
}

/** How many creations are on Explore: the page says so, and an empty one says what to do instead. */
export const exploreCount = () => prisma.generation.count({ where: ON_EXPLORE });

/** Everything on Explore, for the sitemap: the address and when it got there. */
export async function exploreLinks(most = 5000) {
  const rows = await prisma.generation.findMany({
    where: ON_EXPLORE,
    orderBy: [{ listedAt: "desc" }, { id: "desc" }],
    take: most,
    select: { shareId: true, listedAt: true, kind: true, posterPath: true, resultPath: true },
  });
  return rows.map((g) => ({ id: g.shareId!, at: g.listedAt!, image: g.kind === "image", poster: publicFiles(g).poster }));
}

// ─── Hearts ───

/**
 * Gives or takes back one account's heart on a shared creation, by its link's id. Null when there is no such link.
 * Giving twice is giving once: the row is the heart, and the total moves only when a row came or went.
 *
 * The creation's row is held until the heart and its total are both in. Whatever ends a link (Stop sharing, staff
 * turning it off, a takedown) changes that row first and deletes the hearts after it, so it either came before this
 * (and there is nothing to like any more) or waits and takes this heart with the others. Without the hold a heart
 * could land on a creation that had just stopped being shared, and come back with its next link.
 */
export async function setLike(userId: string, shareId: string, on: boolean): Promise<{ likes: number; liked: boolean } | null> {
  try {
    return await prisma.$transaction(async (tx) => {
      const held = await tx.$queryRaw<{ id: string }[]>`
        SELECT g.id FROM "Generation" g JOIN "User" u ON u.id = g."userId"
        WHERE g."shareId" = ${shareId} AND g.status = 'DONE' AND g."resultPath" IS NOT NULL AND g."removedAt" IS NULL AND u."blockedAt" IS NULL
        FOR UPDATE OF g`;
      const id = held[0]?.id;
      if (!id) return null;
      if (on) {
        // The app's clock, as the link's own dates are: a heart is never older than the link it was given to.
        const made = await tx.like.createMany({ data: [{ userId, generationId: id, createdAt: new Date() }], skipDuplicates: true });
        if (made.count) await tx.generation.update({ where: { id }, data: { likeCount: { increment: 1 } } });
      } else {
        const gone = await tx.like.deleteMany({ where: { userId, generationId: id } });
        if (gone.count) await tx.generation.updateMany({ where: { id, likeCount: { gt: 0 } }, data: { likeCount: { decrement: 1 } } });
      }
      const now = await tx.generation.findUniqueOrThrow({ where: { id }, select: { likeCount: true } });
      return { likes: now.likeCount, liked: on };
    });
  } catch (e) {
    // The account went while its heart was on the way (its last request, as it was deleted): nobody is left to like it.
    if (e instanceof Prisma.PrismaClientKnownRequestError && e.code === "P2003") return null;
    throw e;
  }
}

/** Whether this account gave a heart to this creation. */
export const hasLiked = async (userId: string | null, generationId: string) =>
  !!userId && !!(await prisma.like.findUnique({ where: { userId_generationId: { userId, generationId } }, select: { userId: true } }));

/**
 * What can't be, put right: a creation that is Public without a link, or since before its link was made, and hearts
 * given to an earlier link than the one a creation has now. This code never leaves either behind. An image from
 * before Explore does: it ends a link without knowing of `listedAt` or of hearts, so after going back to such an
 * image and forward again, a creation shared anew in between would be on Explore though its owner never said so.
 * Run when the app starts and once a day, before the recount (lib/retention.ts). Returns how many rows it touched.
 */
export async function tidyExplore(): Promise<number> {
  const off = await prisma.$executeRaw`
    UPDATE "Generation" SET "listedAt" = NULL
    WHERE "listedAt" IS NOT NULL AND ("shareId" IS NULL OR "sharedAt" IS NULL OR "listedAt" < "sharedAt")`;
  const hearts = await prisma.$executeRaw`
    DELETE FROM "Like" l USING "Generation" g
    WHERE g.id = l."generationId" AND (g."shareId" IS NULL OR g."sharedAt" IS NULL OR l."createdAt" < g."sharedAt")`;
  return off + hearts;
}

/**
 * The totals put right against the rows: a deleted account takes its hearts with it, and a total must not keep them.
 * Once a day with the other housekeeping (lib/retention.ts). Returns how many totals were off.
 */
export async function recountLikes(): Promise<number> {
  return prisma.$executeRaw`
    UPDATE "Generation" g SET "likeCount" = c.n
    FROM (
      SELECT x.id, (SELECT count(*)::int FROM "Like" l WHERE l."generationId" = x.id) AS n
      FROM "Generation" x WHERE x."shareId" IS NOT NULL OR x."likeCount" <> 0
    ) c
    WHERE g.id = c.id AND g."likeCount" <> c.n`;
}
