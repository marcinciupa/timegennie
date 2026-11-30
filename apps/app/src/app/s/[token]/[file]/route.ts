import { prisma } from "@/lib/prisma";
import { mediaPath } from "@/lib/media";
import { contentType, serveFile } from "@/lib/serveFile";
import { SHARE_ID, canShare, publicFiles } from "@/lib/share";

// Files of a shared link (video.mp4, poster.jpg, image.png, and preview.mp4: the small silent clip a tile on Explore
// plays). Checked on every request and cached only briefly, so when the owner stops sharing, the file is gone within
// minutes too. Search engines may index the files of a Public creation; a Link only one says no (#T1553).
export async function GET(req: Request, ctx: { params: Promise<{ token: string; file: string }> }) {
  const { token, file } = await ctx.params;
  const g = SHARE_ID.test(token)
    ? await prisma.generation.findUnique({
        where: { shareId: token },
        select: { kind: true, status: true, resultPath: true, posterPath: true, previewPath: true, listedAt: true, user: { select: { blockedAt: true } } },
      })
    : null;
  if (!g || !canShare(g) || g.user.blockedAt) return new Response("Not found", { status: 404 });

  const names = publicFiles(g);
  const real =
    file === names.main
      ? g.resultPath
      : file === names.poster
        ? (g.posterPath ?? (g.kind === "image" ? g.resultPath : null))
        : names.preview && file === names.preview
          ? g.previewPath
          : null;
  const p = real ? mediaPath(real) : null;
  if (!real || !p) return new Response("Not found", { status: 404 });
  const isPoster = file === names.poster && file !== names.main;
  return serveFile(req, p, { type: contentType(real), cache: isPoster ? "public, max-age=3600" : "public, max-age=300", headers: g.listedAt ? {} : { "X-Robots-Tag": "noindex" } });
}
