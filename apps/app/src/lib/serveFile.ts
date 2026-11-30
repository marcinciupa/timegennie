import "server-only";
import { createReadStream, type ReadStream } from "node:fs";
import { fileSize } from "./media";

const TYPES: Record<string, string> = { mp4: "video/mp4", png: "image/png", jpg: "image/jpeg", jpeg: "image/jpeg", webp: "image/webp", mp3: "audio/mpeg" };

export const contentType = (fileName: string) => TYPES[fileName.split(".").pop()!.toLowerCase()] ?? "application/octet-stream";

// Browsers abort video range requests all the time (seeking, scrolling away).
// Readable.toWeb() throws "Controller is already closed" on abort and crashes the
// process, so the file is wrapped by hand and the stream is torn down quietly.
function fileStream(p: string, start?: number, end?: number): ReadableStream<Uint8Array> {
  let rs: ReadStream;
  let closed = false;
  return new ReadableStream<Uint8Array>({
    start(controller) {
      rs = createReadStream(p, { start, end });
      rs.on("data", (chunk) => {
        if (closed) return;
        controller.enqueue(new Uint8Array(chunk as Buffer));
        if ((controller.desiredSize ?? 1) <= 0) rs.pause();
      });
      rs.on("end", () => {
        if (!closed) {
          closed = true;
          controller.close();
        }
      });
      rs.on("error", (e) => {
        if (!closed) {
          closed = true;
          controller.error(e);
        }
      });
    },
    pull() {
      rs?.resume();
    },
    cancel() {
      closed = true;
      rs?.destroy();
    },
  });
}

/** Streams a file from MEDIA_DIR with Range support (browsers need it to seek in <video>). */
export async function serveFile(req: Request, p: string, opts: { type: string; cache: string; headers?: Record<string, string> }): Promise<Response> {
  const size = await fileSize(p);
  if (size === null) return new Response("Not found", { status: 404 });
  const headers: Record<string, string> = { "Content-Type": opts.type, "Accept-Ranges": "bytes", "Cache-Control": opts.cache, ...opts.headers };

  const range = req.headers.get("range");
  if (range) {
    const m = /bytes=(\d*)-(\d*)/.exec(range);
    const start = m && m[1] ? Number(m[1]) : 0;
    const end = m && m[2] ? Math.min(Number(m[2]), size - 1) : size - 1;
    if (start >= size || start > end) {
      return new Response(null, { status: 416, headers: { "Content-Range": `bytes */${size}` } });
    }
    return new Response(fileStream(p, start, end), {
      status: 206,
      headers: { ...headers, "Content-Range": `bytes ${start}-${end}/${size}`, "Content-Length": String(end - start + 1) },
    });
  }
  return new Response(fileStream(p), { headers: { ...headers, "Content-Length": String(size) } });
}
