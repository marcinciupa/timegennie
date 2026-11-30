import { NextResponse } from "next/server";
import { currentUserId } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import { OWNER_VISIBLE, toDto } from "@/lib/dto";
import { unlink } from "node:fs/promises";
import path from "node:path";

export async function GET(_req: Request, ctx: { params: Promise<{ id: string }> }) {
  const userId = await currentUserId();
  if (!userId) return NextResponse.json({ error: "Sign in required" }, { status: 401 });
  const { id } = await ctx.params;
  const g = await prisma.generation.findFirst({ where: { id, userId, ...OWNER_VISIBLE } });
  if (!g) return NextResponse.json({ error: "Not found" }, { status: 404 });
  return NextResponse.json({ item: toDto(g) });
}

// DELETE: remove one of my creations (not while it renders). The row goes, and with it any public
// link; the files are removed best-effort. Upscales and animations keep only a string reference, so
// nothing else breaks.
export async function DELETE(_req: Request, ctx: { params: Promise<{ id: string }> }) {
  const userId = await currentUserId();
  if (!userId) return NextResponse.json({ error: "Sign in required" }, { status: 401 });
  const { id } = await ctx.params;
  const g = await prisma.generation.findFirst({ where: { id, userId } });
  if (!g) return NextResponse.json({ error: "Not found" }, { status: 404 });
  if (g.status === "QUEUED" || g.status === "PROCESSING" || g.status === "SAVING") return NextResponse.json({ error: "Still rendering. Wait for it to finish." }, { status: 409 });
  await prisma.generation.delete({ where: { id } });
  const dir = process.env.MEDIA_DIR || path.join(process.cwd(), "..", "..", "data", "media");
  for (const f of [g.resultPath, g.posterPath, g.previewPath]) if (f) await unlink(path.join(dir, path.basename(f))).catch(() => {});
  return NextResponse.json({ ok: true, id });
}
