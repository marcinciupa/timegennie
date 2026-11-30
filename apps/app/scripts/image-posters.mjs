// One-time backfill: a 540 px JPG poster for every finished image that has none (newer images get one as they
// finish, lib/previews.ts makeImagePoster). Run inside the app container, where ffmpeg and MEDIA_DIR are:
//   docker compose exec app node scripts/image-posters.mjs           makes the missing posters
//   docker compose exec app node scripts/image-posters.mjs --dry     only counts them
import { spawn } from "node:child_process";
import { existsSync } from "node:fs";
import path from "node:path";
import { PrismaClient } from "@prisma/client";

const MEDIA_DIR = process.env.MEDIA_DIR || "/data/media";
const dry = process.argv.includes("--dry");
const prisma = new PrismaClient();

const ffmpeg = (args) =>
  new Promise((resolve) => {
    const p = spawn("ffmpeg", ["-y", "-v", "error", ...args]);
    p.on("error", () => resolve(false));
    p.on("close", (code) => resolve(code === 0));
  });

const rows = await prisma.generation.findMany({
  where: { kind: "image", status: "DONE", posterPath: null, resultPath: { not: null } },
  select: { id: true, resultPath: true },
});
console.log(`${rows.length} finished images without a poster${dry ? " (dry run)" : ""}`);
let made = 0;
for (const g of rows) {
  const src = path.join(MEDIA_DIR, g.resultPath);
  if (!existsSync(src)) continue;
  if (dry) continue;
  const poster = `${g.id}p.jpg`;
  const ok = await ffmpeg(["-i", src, "-frames:v", "1", "-vf", "scale='min(540,iw)':-2", "-q:v", "4", path.join(MEDIA_DIR, poster)]);
  if (!ok) continue;
  await prisma.generation.update({ where: { id: g.id }, data: { posterPath: poster } });
  made++;
}
console.log(dry ? "nothing written" : `${made} posters made`);
await prisma.$disconnect();
