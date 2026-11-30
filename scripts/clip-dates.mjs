#!/usr/bin/env node
// Writes apps/web/src/clip-dates.json: when each effect clip last changed in git.
// Effect pages print these dates in their VideoObject data, and the clips aren't on the server to ask.
import { execFileSync } from "node:child_process";
import { writeFileSync } from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";

const root = path.join(path.dirname(fileURLToPath(import.meta.url)), "..");
const git = (...args) => execFileSync("git", args, { cwd: root, encoding: "utf8", maxBuffer: 1 << 28 });

const CLIP = /^examples\/effects\/[^/]+\.mp4$/;
const isClip = (file) => CLIP.test(file) && !file.endsWith(".p.mp4");
const current = new Set(git("ls-files", "examples/effects").split("\n").filter(isClip));

// Newest commit first, so the first date seen for a file is its last change.
const dates = new Map();
let date = "";
for (const line of git("log", "--format=%x00%aI", "--name-only", "--", "examples/effects").split("\n")) {
  if (line.startsWith("\0")) date = line.slice(1);
  else if (current.has(line) && !dates.has(line)) dates.set(line, date);
}

const missing = [...current].filter((file) => !dates.has(file));
if (missing.length) {
  console.error(`No commit found for: ${missing.join(", ")}. Commit the clips first.`);
  process.exit(1);
}

const list = Object.fromEntries([...dates].sort(([a], [b]) => a.localeCompare(b)).map(([file, when]) => [`/${file}`, when]));
writeFileSync(path.join(root, "apps/web/src/clip-dates.json"), `${JSON.stringify(list, null, 1)}\n`);
console.log(`${dates.size} clips in apps/web/src/clip-dates.json`);
