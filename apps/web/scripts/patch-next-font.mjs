// next/font/google names each font file it saves after the extension at the end of the file's Google URL. Google
// sometimes answers with a URL that has none (https://fonts.gstatic.com/l/font?kit=…), and then `next build` stops
// with "TypeError: Cannot read properties of null (reading '1')" (#T42). Next 16 handles such URLs itself
// (find-font-files-in-css.js), Next 15.5 does not. Until the upgrade, this makes such a file a woff2, which it is:
// next/font asks Google for woff2. npm runs it before every `npm run build` ("prebuild" in package.json).
import { readFileSync, writeFileSync } from "node:fs";
import { createRequire } from "node:module";

const file = createRequire(import.meta.url).resolve("next/dist/compiled/@next/font/dist/google/loader.js");
const before = "/\\.(woff|woff2|eot|ttf|otf)$/.exec(googleFontFileUrl)[1]";
const after = '(/\\.(woff|woff2|eot|ttf|otf)$/.exec(googleFontFileUrl)?.[1] ?? "woff2")';
const code = readFileSync(file, "utf8");

if (code.includes(before)) {
  writeFileSync(file, code.replace(before, after));
  console.log("patch-next-font: next/font/google now takes font URLs without an extension (#T42)");
} else if (!code.includes(after)) {
  console.warn(
    'patch-next-font: next/font/google no longer has the line this script fixes. If this Next handles font URLs without an extension (Next 16 does), delete this script and the "prebuild" entry (#T42).',
  );
}
