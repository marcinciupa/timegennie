import "server-only";
import { createWriteStream } from "node:fs";
import { mkdir, rename, stat, unlink } from "node:fs/promises";
import path from "node:path";
import { Readable } from "node:stream";
import { pipeline } from "node:stream/promises";

// deAPI result URLs are signed for ~5 h, so every result is copied here at once.
export const MEDIA_DIR = process.env.MEDIA_DIR || path.join(process.cwd(), "..", "..", "data", "media");

export async function saveFromUrl(url: string, fileName: string): Promise<string> {
  await mkdir(MEDIA_DIR, { recursive: true });
  const res = await fetch(url);
  if (!res.ok || !res.body) throw new Error(`download failed: ${res.status}`);
  const final = path.join(MEDIA_DIR, fileName);
  const tmp = `${final}.part`;
  await pipeline(Readable.fromWeb(res.body as never), createWriteStream(tmp));
  await rename(tmp, final);
  return fileName;
}

export function mediaPath(fileName: string): string | null {
  if (!/^[a-z0-9]+\.(mp4|png|jpe?g|webp|mp3)$/i.test(fileName)) return null; // cuid + optional p/s/v suffix
  return path.join(MEDIA_DIR, fileName);
}

/** Deletes files from MEDIA_DIR. Names that do not look like ours are skipped; a file already gone is fine. Returns how many went. */
export async function removeMedia(names: (string | null | undefined)[]): Promise<number> {
  let n = 0;
  for (const name of new Set(names)) {
    const p = name ? mediaPath(name) : null;
    if (!p) continue;
    try {
      await unlink(p);
      n++;
    } catch (e) {
      if ((e as NodeJS.ErrnoException).code !== "ENOENT") console.error(`[media] could not delete ${name}:`, (e as Error).message);
    }
  }
  return n;
}

export async function fileSize(p: string): Promise<number | null> {
  try {
    return (await stat(p)).size;
  } catch {
    return null;
  }
}
