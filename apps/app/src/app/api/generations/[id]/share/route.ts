import { NextResponse } from "next/server";
import { Prisma } from "@prisma/client";
import { currentUserId } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import { OWNER_VISIBLE, toDto } from "@/lib/dto";
import { UNSHARED } from "@/lib/explore";
import { canShare, newShareId } from "@/lib/share";

// The owner turns the link on (POST), says who can find it (POST and PATCH: `listed`), or turns it off (DELETE).
// Public (`listed: true`) puts it on the Exhibition and lets search engines index its page; Link only keeps it off TimeGennie's
// pages (#T1553). Without a word about it a new link is Link only: whoever asks for Public says so.
// Turning it on again returns the same link.

type Ctx = { params: Promise<{ id: string }> };

async function own(ctx: Ctx) {
  const userId = await currentUserId();
  if (!userId) return NextResponse.json({ error: "Sign in required" }, { status: 401 });
  const { id } = await ctx.params;
  const g = await prisma.generation.findFirst({ where: { id, userId, ...OWNER_VISIBLE }, include: { user: { select: { blockedAt: true } } } });
  return g ?? NextResponse.json({ error: "Not found" }, { status: 404 });
}

/** `listed` as the request says it: true, false, or nothing said. Anything else is an error, not a guess. */
async function listedOf(req: Request): Promise<boolean | undefined | NextResponse> {
  const text = await req.text().catch(() => "");
  if (!text.trim()) return undefined;
  let body: unknown;
  try {
    body = JSON.parse(text);
  } catch {
    return NextResponse.json({ error: "Send JSON." }, { status: 400 });
  }
  const v = (body as { listed?: unknown } | null)?.listed;
  if (v === undefined) return undefined;
  if (typeof v !== "boolean") return NextResponse.json({ error: "`listed` is true (Public) or false (Link only)." }, { status: 400 });
  return v;
}

const OFF_EXPLORE = "This one can't be Public. It was taken off the Exhibition after a review. You can still share its link.";

export async function POST(req: Request, ctx: Ctx) {
  const g = await own(ctx);
  if (g instanceof NextResponse) return g;
  const listed = await listedOf(req);
  if (listed instanceof NextResponse) return listed;
  if (g.shareId) return NextResponse.json({ item: toDto(g) });
  if (!canShare(g)) return NextResponse.json({ error: "Only finished pictures can be shared." }, { status: 409 });
  if (g.shareBlockedAt || g.user.blockedAt) return NextResponse.json({ error: "This one can't be shared." }, { status: 403 });
  if (listed && g.exploreBlockedAt) return NextResponse.json({ error: OFF_EXPLORE }, { status: 403 });
  for (let attempt = 0; attempt < 3; attempt++) {
    try {
      const now = new Date();
      const made = await prisma.$transaction(async (tx) => {
        // Only while there is no link yet (two clicks at once still end with one link), and only while nothing staff
        // decided stands against it: the checks above looked at a row read a moment ago, and this is when it counts.
        const r = await tx.generation.updateMany({
          where: { id: g.id, shareId: null, shareBlockedAt: null, removedAt: null, user: { blockedAt: null }, ...(listed ? { exploreBlockedAt: null } : {}) },
          data: { shareId: newShareId(), sharedAt: now, shareViews: 0, likeCount: 0, listedAt: listed ? now : null },
        });
        // A new link starts without hearts: none given to an earlier one may be left on the creation.
        if (r.count) await tx.like.deleteMany({ where: { generationId: g.id } });
        return r.count;
      });
      const fresh = await prisma.generation.findUniqueOrThrow({ where: { id: g.id } });
      // Nothing was made and there is no link: staff got there first.
      if (!made && !fresh.shareId) return NextResponse.json({ error: listed && fresh.exploreBlockedAt && !fresh.shareBlockedAt ? OFF_EXPLORE : "This one can't be shared." }, { status: 403 });
      return NextResponse.json({ item: toDto(fresh) });
    } catch (e) {
      if (!(e instanceof Prisma.PrismaClientKnownRequestError && e.code === "P2002")) throw e; // id taken: draw another
    }
  }
  return NextResponse.json({ error: "Could not make a link. Try again." }, { status: 500 });
}

/** Who can find a link that exists: `{ listed: true }` for Public, `{ listed: false }` for Link only. */
export async function PATCH(req: Request, ctx: Ctx) {
  const g = await own(ctx);
  if (g instanceof NextResponse) return g;
  const listed = await listedOf(req);
  if (listed instanceof NextResponse) return listed;
  if (listed === undefined) return NextResponse.json({ error: "`listed` is true (Public) or false (Link only)." }, { status: 400 });
  if (!g.shareId) return NextResponse.json({ error: "Share it first." }, { status: 409 });
  if (listed && g.exploreBlockedAt) return NextResponse.json({ error: OFF_EXPLORE }, { status: 403 });
  // Public again keeps the day it first went up only while it stayed up: taken off and put back, it is new again.
  // The link must still be there when the change lands (a Stop sharing in another tab must not be undone by it).
  await prisma.generation.updateMany({
    where: { id: g.id, shareId: g.shareId, ...(listed ? { listedAt: null, exploreBlockedAt: null } : {}) },
    data: { listedAt: listed ? new Date() : null },
  });
  return NextResponse.json({ item: toDto(await prisma.generation.findUniqueOrThrow({ where: { id: g.id } })) });
}

export async function DELETE(_req: Request, ctx: Ctx) {
  const g = await own(ctx);
  if (g instanceof NextResponse) return g;
  // The link goes, and with it its place on the Exhibition, its views and its hearts. The creation's row first: a heart on
  // its way waits for it and then finds no link, instead of landing after the hearts were deleted (lib/explore.ts).
  const [fresh] = await prisma.$transaction([
    prisma.generation.update({ where: { id: g.id }, data: UNSHARED }),
    prisma.like.deleteMany({ where: { generationId: g.id } }),
  ]);
  return NextResponse.json({ item: toDto(fresh) });
}
