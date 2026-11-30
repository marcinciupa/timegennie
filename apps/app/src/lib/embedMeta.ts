import "server-only";
import { spawn } from "node:child_process";
import { promises as fs } from "node:fs";
import { EFFECTS } from "./effects";
import { SITE_URL } from "./share";

// Every finished file carries its own story (decided 09.11.2026): the prompt, what made it and when, and that it
// came from TimeGennie. Readers: file properties, Lightroom and Photos, exiftool, ffprobe, the browsers' image info.
//   PNG   standard text chunks (Title, Description, Software, Creation Time, Source, Comment as JSON)
//   MP4   the container's tags (title, description, comment, artist, date, encoder) written by ffmpeg, stream copy
// JPEG and WebP results (rare) are left as they are. Nothing personal goes in: no name, no email, no user id.

export type MetaSource = {
  id: string;
  kind: string;
  effect: string | null;
  prompt: string;
  finalPrompt: string | null;
  preset: string;
  model: string;
  aspect: string;
  seconds: number;
  width: number;
  height: number;
  createdAt: Date;
};

const KIND_NAME: Record<string, string> = {
  image: "Image",
  "text-to-video": "Video",
  "image-to-video": "Animate",
  "reference-to-video": "Ingredients",
  talking: "Talk",
  upscale: "Upscale",
};

function describe(g: MetaSource) {
  const fx = g.effect ? EFFECTS.find((e) => e.id === g.effect) : undefined;
  const mode = fx ? `${fx.name} effect` : (KIND_NAME[g.kind] ?? g.kind);
  const title = g.prompt.trim().slice(0, 120) || mode;
  const video = g.kind !== "image";
  const info = {
    source: "TimeGennie",
    url: SITE_URL,
    id: g.id,
    mode,
    kind: g.kind,
    effect: g.effect ?? undefined,
    prompt: g.prompt,
    finalPrompt: g.finalPrompt && g.finalPrompt !== g.prompt ? g.finalPrompt : undefined,
    quality: g.preset,
    model: g.model,
    aspect: g.aspect,
    seconds: video ? g.seconds : undefined,
    width: g.width,
    height: g.height,
    created: g.createdAt.toISOString(),
  };
  return {
    title,
    description: g.prompt,
    software: `TimeGennie (${SITE_URL})`,
    created: g.createdAt.toISOString(),
    comment: JSON.stringify(info),
  };
}

// ---- PNG: text chunks before IEND ----
const CRC_TABLE = (() => {
  const t = new Uint32Array(256);
  for (let n = 0; n < 256; n++) {
    let c = n;
    for (let k = 0; k < 8; k++) c = c & 1 ? 0xedb88320 ^ (c >>> 1) : c >>> 1;
    t[n] = c >>> 0;
  }
  return t;
})();
function crc32(buf: Buffer): number {
  let c = 0xffffffff;
  for (const b of buf) c = CRC_TABLE[(c ^ b) & 0xff] ^ (c >>> 8);
  return (c ^ 0xffffffff) >>> 0;
}
/** iTXt: UTF-8 text, so prompts in any script survive. */
function itxt(key: string, text: string): Buffer {
  const data = Buffer.concat([Buffer.from(key, "latin1"), Buffer.from([0, 0, 0, 0, 0]), Buffer.from(text, "utf8")]);
  const type = Buffer.from("iTXt", "latin1");
  const len = Buffer.alloc(4);
  len.writeUInt32BE(data.length);
  const crc = Buffer.alloc(4);
  crc.writeUInt32BE(crc32(Buffer.concat([type, data])));
  return Buffer.concat([len, type, data, crc]);
}
async function embedPng(file: string, g: MetaSource) {
  const png = await fs.readFile(file);
  if (png.length < 12 || png.readUInt32BE(0) !== 0x89504e47) return;
  const iend = png.lastIndexOf(Buffer.from([0, 0, 0, 0, 0x49, 0x45, 0x4e, 0x44]));
  if (iend < 0) return;
  const d = describe(g);
  const chunks = [itxt("Title", d.title), itxt("Description", d.description), itxt("Software", d.software), itxt("Creation Time", d.created), itxt("Source", SITE_URL), itxt("Comment", d.comment)];
  await fs.writeFile(file, Buffer.concat([png.subarray(0, iend), ...chunks, png.subarray(iend)]));
}

// ---- MP4: container tags, stream copy ----
function ffmpeg(args: string[]): Promise<boolean> {
  return new Promise((resolve) => {
    const p = spawn("ffmpeg", ["-y", "-v", "error", ...args]);
    p.on("error", () => resolve(false));
    p.on("close", (code) => resolve(code === 0));
  });
}
async function embedMp4(file: string, g: MetaSource) {
  const d = describe(g);
  const tmp = `${file}.meta.mp4`;
  const ok = await ffmpeg([
    "-i", file, "-map", "0", "-c", "copy", "-movflags", "+faststart+use_metadata_tags",
    "-metadata", `title=${d.title}`,
    "-metadata", `description=${d.description}`,
    "-metadata", `comment=${d.comment}`,
    "-metadata", `artist=TimeGennie`,
    "-metadata", `encoder=${d.software}`,
    "-metadata", `date=${d.created}`,
    tmp,
  ]);
  if (ok) await fs.rename(tmp, file);
  else await fs.rm(tmp, { force: true });
}

/** Writes the generation's metadata into the finished file in place. Never throws: a file without tags is still a result. */
export async function embedMetadata(file: string, g: MetaSource): Promise<void> {
  try {
    if (/\.png$/i.test(file)) await embedPng(file, g);
    else if (/\.mp4$/i.test(file)) await embedMp4(file, g);
  } catch (e) {
    console.warn("[embedMeta]", g.id, (e as Error).message);
  }
}
