import { noPicture, pictureResponse } from "@/lib/avatar";
import { prisma } from "@/lib/prisma";
import { publicMaker } from "@/lib/profile";
import { SHARE_ID, canShare } from "@/lib/share";

// The picture of whoever made a shared creation, for its public page (#T1482): only while the link is on and the
// person shows their nickname and picture (lib/profile.ts). A day in caches; the link changes with the picture, and a
// page whose maker hides it stops linking it at once.
export async function GET(_req: Request, ctx: { params: Promise<{ token: string }> }) {
  const { token } = await ctx.params;
  if (!SHARE_ID.test(token)) return noPicture();
  const g = await prisma.generation.findUnique({
    where: { shareId: token },
    select: { status: true, resultPath: true, user: { select: { nickname: true, showOnShares: true, image: true, useGooglePicture: true, blockedAt: true } } },
  });
  if (!g || !canShare(g) || !publicMaker(g.user, token)?.picture) return noPicture();
  return pictureResponse(g.user.image, "public, max-age=86400");
}
