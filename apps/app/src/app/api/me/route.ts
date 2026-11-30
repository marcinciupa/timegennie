import { headers } from "next/headers";
import { NextResponse } from "next/server";
import { currentUserId, devLinksEnabled, googleEnabled } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import { FREE_STARDUST_PER_DAY, freeImagesLeft, freeImagesPerDay, stardustSummary } from "@/lib/allowance";
import { isAdminEmail } from "@/lib/admin";
import { clientIp } from "@/lib/clientIp";
import { ownPicture } from "@/lib/profile";
import { noteIp } from "@/lib/userIp";

export async function GET() {
  const userId = await currentUserId();
  // Signed out is a normal state on the open pages, not an error. A 401 would also count towards the nginx 4xx ban.
  if (!userId) return NextResponse.json({ guest: true, google: googleEnabled, devLinks: devLinksEnabled, freeImagesPerDay: await freeImagesPerDay(), freeStardustPerDay: FREE_STARDUST_PER_DAY });
  // The app opens with this call, so it notes the address the account is used from (lib/userIp.ts).
  await noteIp(userId, clientIp(await headers()));
  const u = await prisma.user.findUnique({ where: { id: userId }, select: { email: true, name: true, nickname: true, credits: true, image: true, useGooglePicture: true } });
  const stardust = await stardustSummary(userId, u?.credits ?? 0);
  // Running out is worth a warning; a new account at zero is not, its free Moments works.
  const hadCredits = (u?.credits ?? 0) > 0 || !!(await prisma.creditEntry.findFirst({ where: { userId, amount: { gt: 0 } }, select: { id: true } }));
  // The link changes with the picture, so the browser can keep it. The address at Google stays on the server.
  const avatar = u ? ownPicture(u) : null;
  // adReward.dev: the apps may show a simulated "Watch an ad" that calls /api/rewards/ad (never on a public server).
  return NextResponse.json({
    email: u?.email,
    name: u?.name,
    nickname: u?.nickname ?? null,
    avatar,
    hadCredits,
    isAdmin: isAdminEmail(u?.email),
    ...stardust,
    adReward: { ...stardust.adReward, dev: devLinksEnabled },
    freeImagesLeft: await freeImagesLeft(userId),
    freeImagesPerDay: await freeImagesPerDay(userId),
  });
}

// Remove the account ("Remove account" in the apps). The User row goes with everything that
// cascades from it in the schema (sessions, accounts, uploads, generations, ledger, redemptions, likes);
// the rows that only carry a userId without a relation are cleared here. Media files stay on disk.
export async function DELETE() {
  const userId = await currentUserId();
  if (!userId) return NextResponse.json({ error: "Sign in required" }, { status: 401 });
  await prisma.$transaction([
    prisma.oAuthToken.deleteMany({ where: { userId } }),
    prisma.oAuthCode.deleteMany({ where: { userId } }),
    prisma.castItem.deleteMany({ where: { userId } }),
    prisma.user.delete({ where: { id: userId } }),
  ]);
  return NextResponse.json({ ok: true });
}
