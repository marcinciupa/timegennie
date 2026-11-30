import { NextResponse } from "next/server";
import { currentUserId } from "@/lib/auth";
import { prisma } from "@/lib/prisma";

// "Sign out on all devices" from the profile (#T1482): every session started before now stops counting (lib/auth.ts),
// this one too. The page then signs out here and goes to the sign-in page. Claude and ChatGPT connections are separate.
export async function POST() {
  const userId = await currentUserId();
  if (!userId) return NextResponse.json({ error: "Sign in required" }, { status: 401 });
  await prisma.user.update({ where: { id: userId }, data: { sessionsValidFrom: new Date() } });
  await prisma.session.deleteMany({ where: { userId } });
  return NextResponse.json({ ok: true });
}
