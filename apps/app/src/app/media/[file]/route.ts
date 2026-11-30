import { currentAdmin } from "@/lib/admin";
import { currentUserId } from "@/lib/auth";
import { mediaPath } from "@/lib/media";
import { prisma } from "@/lib/prisma";
import { contentType, serveFile } from "@/lib/serveFile";

// Results: public, unguessable URLs (cuid file names) for the owner's own app, MCP results and downloads.
// Public share pages never show these: they stream through /s/<shareId>/<file>, so stopping a share really stops it.
// Uploads (people's own photos): only the owner and admins. Everyone else gets the same 404 as a missing file.
export async function GET(req: Request, ctx: { params: Promise<{ file: string }> }) {
  const { file } = await ctx.params;
  const p = mediaPath(file);
  if (!p) return new Response("Not found", { status: 404 });
  const upload = await prisma.upload.findFirst({ where: { fileName: file }, select: { userId: true } });
  if (upload) {
    const allowed = (await currentUserId()) === upload.userId || (await currentAdmin()) !== null;
    if (!allowed) return new Response("Not found", { status: 404 });
    return serveFile(req, p, { type: contentType(file), cache: "private, no-store" });
  }
  return serveFile(req, p, { type: contentType(file), cache: "public, max-age=31536000, immutable" });
}
