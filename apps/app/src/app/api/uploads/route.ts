import { NextResponse } from "next/server";
import { writeFile, mkdir } from "node:fs/promises";
import path from "node:path";
import { currentUserId } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import { MEDIA_DIR } from "@/lib/media";

// Type comes from the file's own bytes: the browser's claim can say anything.
function sniff(b: Buffer): { ext: string; mime: string } | null {
  if (b.length >= 8 && b.subarray(0, 8).equals(Buffer.from([0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a]))) return { ext: "png", mime: "image/png" };
  if (b.length >= 3 && b[0] === 0xff && b[1] === 0xd8 && b[2] === 0xff) return { ext: "jpg", mime: "image/jpeg" };
  if (b.length >= 12 && b.toString("latin1", 0, 4) === "RIFF" && b.toString("latin1", 8, 12) === "WEBP") return { ext: "webp", mime: "image/webp" };
  return null;
}
const MAX_BYTES = 10 * 1024 * 1024; // deAPI limit for image inputs

export async function POST(req: Request) {
  const userId = await currentUserId();
  if (!userId) return NextResponse.json({ error: "Sign in required" }, { status: 401 });
  const form = await req.formData().catch(() => null);
  const file = form?.get("file");
  if (!(file instanceof File)) return NextResponse.json({ error: "Choose an image" }, { status: 400 });
  if (file.size > MAX_BYTES) return NextResponse.json({ error: "Images can be up to 10 MB" }, { status: 400 });
  if (file.size < 1024) return NextResponse.json({ error: "That image looks empty" }, { status: 400 });

  const bytes = Buffer.from(await file.arrayBuffer());
  const type = sniff(bytes);
  if (!type) return NextResponse.json({ error: "Use a PNG, JPG or WebP image" }, { status: 400 });

  const up = await prisma.upload.create({ data: { userId, fileName: "pending", mime: type.mime, bytes: file.size } });
  const fileName = `${up.id}.${type.ext}`;
  await mkdir(MEDIA_DIR, { recursive: true });
  await writeFile(path.join(MEDIA_DIR, fileName), bytes);
  await prisma.upload.update({ where: { id: up.id }, data: { fileName } });
  return NextResponse.json({ id: up.id, url: `/media/${fileName}` });
}

// Recent uploads + the user's own finished images, for "pick from my images".
export async function GET() {
  const userId = await currentUserId();
  if (!userId) return NextResponse.json({ error: "Sign in required" }, { status: 401 });
  const ups = await prisma.upload.findMany({ where: { userId }, orderBy: { createdAt: "desc" }, take: 24 });
  return NextResponse.json({ items: ups.map((u) => ({ id: u.id, url: `/media/${u.fileName}` })) });
}
