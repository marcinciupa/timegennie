// Renders the phone app's icons from Marcin's T•G icon (brand/icon-tg.html), each the way its platform wants it:
//   icon.png         1024, square and opaque: iOS and old Androids cut the corners themselves (no baked-in radius,
//                    no transparency, which iOS refuses and Android shows as a white or black corner)
//   adaptive-icon.png 1024, the foreground of Android's adaptive icon: transparent, the icon's square drawn into the
//                    middle two thirds (the 72 dp a launcher's mask shows of the 108 dp layer), so a round, squircle
//                    or square mask shows T•G whole instead of a big dot; the background is app.json's #14120F
//   splash-icon.png  1024, as icon.png (the splash's ground is the same #14120F)
// The design is untouched: the same letters, sizes and dot, only scaled and framed per platform.
//
//   node brand/render-icons.mjs [out dir, default apps/mobile/assets]
// Needs Playwright's headless Chromium in ~/.local/applamp-headless (see ../scripts/look.mjs) and the network for
// the two Google fonts.
import { createRequire } from "module";
import { readFileSync } from "fs";
import { dirname, join, resolve } from "path";
import { fileURLToPath } from "url";

const require = createRequire(process.env.HOME + "/.local/applamp-headless/");
const { chromium } = require("playwright-core");
const here = dirname(fileURLToPath(import.meta.url));
const out = resolve(process.argv[2] ?? join(here, "../apps/mobile/assets"));
const src = readFileSync(join(here, "icon-tg.html"), "utf8");
const head = src.slice(0, src.indexOf("</head>"));
const body = src.match(/<div class="i" id="i">[\s\S]*?<\/div><\/div>/)[0];

// scale: how big the 512 px icon square is drawn on the 1024 canvas; ground: the canvas fill
const icons = [
  { file: "icon.png", scale: 2, ground: "#14120F" },
  { file: "splash-icon.png", scale: 2, ground: "#14120F" },
  { file: "adaptive-icon.png", scale: 2 * (72 / 108), ground: "transparent" },
];

const browser = await chromium.launch();
const page = await browser.newPage({ viewport: { width: 1024, height: 1024 } });
for (const { file, scale, ground } of icons) {
  const html = `${head}<style>
    html,body{width:1024px;height:1024px;overflow:hidden;background:${ground}}
    .i{border-radius:0;position:absolute;left:50%;top:50%;margin:-256px 0 0 -256px;transform:scale(${scale});
       background:${ground}}
    ${ground === "transparent" ? ".i{overflow:visible}" : ""}
  </style></head><body>${body}</body></html>`;
  await page.setContent(html, { waitUntil: "networkidle" });
  await page.evaluate(() => document.fonts.ready);
  await page.screenshot({ path: join(out, file), omitBackground: ground === "transparent" });
  console.log(join(out, file));
}
await browser.close();
