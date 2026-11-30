import { NextResponse } from "next/server";
import { currentUserId } from "@/lib/auth";
import { cleanNickname } from "@/lib/nickname";
import { prisma } from "@/lib/prisma";
import { ownPicture } from "@/lib/profile";

// The signed-in person's profile choices (#T1482). Every field is optional: only what is sent changes.
//   { nickname?: string | null, useGooglePicture?: boolean, showOnShares?: boolean }

const FLAGS = ["useGooglePicture", "showOnShares"] as const;

export async function PATCH(req: Request) {
  const userId = await currentUserId();
  if (!userId) return NextResponse.json({ error: "Sign in required" }, { status: 401 });
  const body: Record<string, unknown> | null = await req.json().catch(() => null);
  if (!body || typeof body !== "object" || Array.isArray(body)) return NextResponse.json({ error: "Send the changes as a JSON object." }, { status: 400 });
  const data: { nickname?: string | null; useGooglePicture?: boolean; showOnShares?: boolean } = {};
  if ("nickname" in body) {
    const n = cleanNickname(body.nickname);
    if (!n.ok) return NextResponse.json({ error: n.error, field: "nickname" }, { status: 400 });
    data.nickname = n.value;
  }
  for (const k of FLAGS) {
    if (!(k in body)) continue;
    if (typeof body[k] !== "boolean") return NextResponse.json({ error: `${k} is true or false.`, field: k }, { status: 400 });
    data[k] = body[k] as boolean;
  }
  const u = await prisma.user.update({ where: { id: userId }, data, select: { nickname: true, useGooglePicture: true, showOnShares: true, image: true } });
  return NextResponse.json({ nickname: u.nickname, useGooglePicture: u.useGooglePicture, showOnShares: u.showOnShares, avatar: ownPicture(u) });
}
