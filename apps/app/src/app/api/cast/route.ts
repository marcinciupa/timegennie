import { NextResponse } from "next/server";
import { currentUserId } from "@/lib/auth";
import { prisma } from "@/lib/prisma";

export interface CastDto {
  id: string;
  kind: "character" | "place";
  name: string;
  description: string;
  url: string;
  generationId: string | null; // the pro image that made it (lets the page find what it just created)
}

// The user's saved characters and places (made on /characters with GPT Image 2).
export async function GET() {
  const userId = await currentUserId();
  if (!userId) return NextResponse.json({ error: "Sign in required" }, { status: 401 });
  const rows = await prisma.castItem.findMany({ where: { userId }, orderBy: { createdAt: "desc" } });
  const items: CastDto[] = rows.map((r) => ({ id: r.id, kind: r.kind as CastDto["kind"], name: r.name, description: r.description, url: `/media/${r.fileName}`, generationId: r.generationId }));
  return NextResponse.json({ items });
}
