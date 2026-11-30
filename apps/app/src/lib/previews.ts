import "server-only";
import { spawn } from "node:child_process";
import path from "node:path";
import { MEDIA_DIR } from "./media";

// Grids never load full videos: a first-frame JPG (poster) and a small silent MP4 (hover preview).
// Same pattern as Higgsfield / Pika / Midjourney galleries.

function ffmpeg(args: string[]): Promise<boolean> {
  return new Promise((resolve) => {
    const p = spawn("ffmpeg", ["-y", "-v", "error", ...args]);
    p.on("error", () => resolve(false));
    p.on("close", (code) => resolve(code === 0));
  });
}

function durationOf(file: string): Promise<number | null> {
  return new Promise((resolve) => {
    let out = "";
    const p = spawn("ffprobe", ["-v", "error", "-show_entries", "format=duration", "-of", "csv=p=0", file]);
    p.stdout.on("data", (d) => (out += d));
    p.on("error", () => resolve(null));
    p.on("close", () => {
      const n = parseFloat(out);
      resolve(Number.isFinite(n) ? n : null);
    });
  });
}

/** Makes `<id>p.jpg` and `<id>s.mp4` next to the video. Returns the file names that were created. */
export async function makePreviews(id: string, videoFile: string): Promise<{ poster: string | null; preview: string | null }> {
  const src = path.join(MEDIA_DIR, videoFile);
  const poster = `${id}p.jpg`;
  const preview = `${id}s.mp4`;
  // Poster = frame at ~55% of the clip: reveals and transformations are finished by then, openings are often dark.
  const at = ((await durationOf(src)) ?? 1) * 0.55;
  const okPoster = await ffmpeg(["-ss", at.toFixed(2), "-i", src, "-frames:v", "1", "-vf", "scale='min(540,iw)':-2", "-q:v", "4", path.join(MEDIA_DIR, poster)]);
  const okPreview = await ffmpeg([
    "-i", src, "-an", "-vf", "scale='min(480,iw)':-2,fps=24", "-c:v", "libx264", "-preset", "veryfast", "-crf", "30",
    "-pix_fmt", "yuv420p", "-movflags", "+faststart", path.join(MEDIA_DIR, preview),
  ]);
  return { poster: okPoster ? poster : null, preview: okPreview ? preview : null };
}

/** Makes `<id>p.jpg` for a finished image: a 540 px JPG for the grids (web Library, Constellation, the mobile
 *  tiles), so no list ever loads the full result (a PNG runs to 1.5 MB). Returns the file name, or null. */
export async function makeImagePoster(id: string, imageFile: string): Promise<string | null> {
  const src = path.join(MEDIA_DIR, imageFile);
  const poster = `${id}p.jpg`;
  const ok = await ffmpeg(["-i", src, "-frames:v", "1", "-vf", "scale='min(540,iw)':-2", "-q:v", "4", path.join(MEDIA_DIR, poster)]);
  return ok ? poster : null;
}
