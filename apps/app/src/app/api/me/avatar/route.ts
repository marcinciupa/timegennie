import { currentUserId } from "@/lib/auth";
import { noPicture, pictureResponse } from "@/lib/avatar";
import { prisma } from "@/lib/prisma";

// The signed-in person's Google picture (lib/avatar.ts). It serves even when they chose the letter, so the profile page
// can offer the picture back. /api/me puts a version of the address in the link, so a new picture gets a new link and
// this one can stay for a week.
export async function GET() {
  const userId = await currentUserId();
  if (!userId) return noPicture();
  const user = await prisma.user.findUnique({ where: { id: userId }, select: { image: true } });
  return pictureResponse(user?.image, "private, max-age=604800");
}
