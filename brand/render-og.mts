// Renders TimeGennie's share cards (Open Graph and X, 1200 x 630 JPEG) from pictures already in the landing. Every page
// someone may share has one:
//   landing (apps/web/public)
//     og.jpg              the site's card (the home page): one face along the timeline, past on the left, the selfie
//                         at Now (the red dot), the future on the right
//     og/blog.jpg         the blog: each stop page's portrait on the same timeline
//     og/<page>.jpg       about and the legal pages: the page's title and a fan of the same face in three times
//     examples/stops/<stop>/<card>.jpg
//                         each stop page: its own hero (the selfie and the portrait it became), its eyebrow and H1, on
//                         the tone the timeline has at that stop (timeTone.ts: warm past, neutral Now, cold future)
//   panel (apps/app/public)
//     og.jpg              the panel's default and the Timeline: the site's card
//     og/explore.jpg      the Exhibition: a wall of examples
//     og/login.jpg        sign in
// The share page of a creation (/s/<token>) shows the creation itself and has no card here.
// The stop pages are read from apps/web/src/app/through-time/*/page.tsx, so a new stop page gets its card with one run.
// Feeds show a card at about 500 px wide (40% of its size): no text under 24 px on a card, or it cannot be read there.
// No model call, nothing charged: the cards only lay out curated examples.
//
//   apps/app/node_modules/.bin/tsx brand/render-og.mts [--only <name>] [--out <dir>]
// <name>: site, blog, explore, login, about, privacy, … or a stop page's slug. --out writes every card there, named by
// its page, to look before it replaces the served ones.
// Needs Playwright's headless Chromium in ~/.local/applamp-headless (see ../scripts/look.mjs) and the network for the
// Google fonts.
import { createRequire } from "module";
import { mkdirSync, readFileSync, readdirSync } from "fs";
import { dirname, join } from "path";
import { fileURLToPath } from "url";
import { toneAt } from "../apps/web/src/timeTone";

const require = createRequire(process.env.HOME + "/.local/applamp-headless/");
const { chromium } = require("playwright-core");
const here = dirname(fileURLToPath(import.meta.url));
const web = join(here, "../apps/web/public");
const app = join(here, "../apps/app/public");
const pages = join(here, "../apps/web/src/app/through-time");
const arg = (k: string) => (process.argv.includes(k) ? process.argv[process.argv.indexOf(k) + 1] : undefined);
const outDir = arg("--out");
const only = arg("--only");

const W = 1200;
const H = 630;
// a path in the landing's public folder, or "app:<path>" in the panel's
const img = (path: string) => `data:image/${path.endsWith(".jpg") ? "jpeg" : "webp"};base64,${readFileSync(path.startsWith("app:") ? join(app, path.slice(4)) : join(web, path)).toString("base64")}`;
const esc = (s: string) => s.replace(/&/g, "&amp;").replace(/</g, "&lt;");

const TAG = "Photo time machine"; // under the name, so a card says what TimeGennie is
const NOW = toneAt(0.57);
const WARM = toneAt(0.2);
const COLD = toneAt(0.95);

const FONTS = `<link href="https://fonts.googleapis.com/css2?family=Instrument+Serif:ital@0;1&family=Saira+Condensed:wght@500&family=Hanken+Grotesk:wght@500;600&family=JetBrains+Mono:wght@500;700&display=block" rel="stylesheet">`;
const BASE = `
  html,body{margin:0;width:${W}px;height:${H}px;overflow:hidden}
  *{box-sizing:border-box}
  body{font-family:'Hanken Grotesk',sans-serif;color:var(--ink)}
  .mark{font-size:50px;line-height:1;color:var(--ink);white-space:nowrap}
  .mark .t{font-family:'Instrument Serif',serif;font-style:italic}
  .mark .g{font-family:'Saira Condensed',sans-serif;font-weight:500}
  .mark .d{display:inline-block;width:.17em;height:.17em;margin:0 .09em;border-radius:50%;background:#FF5F45;
           vertical-align:.16em;box-shadow:0 0 0 .07em rgba(255,95,69,.28)}
  .tag{margin-top:6px;font-size:28px;font-weight:600;color:var(--ink);opacity:.72;letter-spacing:.01em}
  em{color:#FF5F45}
`;
const brand = (size = 50) => `<div class="mark" style="font-size:${size}px"><span class="t">Time</span><span class="d"></span><span class="g">Gennie</span></div><div class="tag" style="font-size:${Math.round(size * 0.56)}px">${TAG}</div>`;
const page = (css: string, body: string, ink = NOW["--color-ink"]) =>
  `<!doctype html><html><head>${FONTS}<style>${BASE}body{--ink:${ink}}${css}</style></head><body>${body}</body></html>`;
// the darkroom, warm on the left and cold on the right, as the timeline runs
const GROUND = `background:linear-gradient(90deg,${WARM["--color-bg"]},${NOW["--color-bg"]} 50%,${COLD["--color-bg"]})`;

// Ivy (the landing's "One face, through time" strip) from the first paintings to the end of time
const L = (f: string) => `examples/landing/${f}.webp`;
const IVY = [
  { f: L("rock-shelter"), year: "6000 BCE" },
  { f: L("egyptian-relief"), year: "1350 BCE" },
  { f: L("neoclassical-oil"), year: "1800" },
  { f: L("round-snapshot"), year: "1890" },
  { f: L("subject-woman2"), year: "Now", now: true },
  { f: L("hue-scan"), year: "2112" },
  { f: L("neptune-choir"), year: "Far future" },
];

type Shot = { f: string; year: string; now?: boolean };

/** The name, a title on the right, and seven pictures on the timeline's axis with their years. */
function timelineHtml(title: string, shots: Shot[]) {
  const tile = 140;
  const tileH = Math.round(tile * 4 / 3);
  const top = 262;
  const gap = 18;
  const strip = shots.length * tile + (shots.length - 1) * gap;
  const left = (W - strip) / 2;
  return page(`
    body{${GROUND}}
    .brand{position:absolute;left:${left}px;top:44px}
    .brand .mark{font-size:58px}
    h1{position:absolute;right:${left}px;top:44px;margin:0;text-align:right;font-family:'Instrument Serif',serif;font-weight:400;
       font-size:64px;line-height:1.02;letter-spacing:-.01em}
    .strip{position:absolute;left:${left}px;top:${top}px;display:flex;gap:${gap}px}
    .s img{width:${tile}px;height:${tileH}px;object-fit:cover;border-radius:12px;display:block}
    .s.now img{outline:4px solid #FF5F45;outline-offset:5px}
    .axis{position:absolute;left:${left - 20}px;width:${strip + 40}px;top:${top + tileH + 34}px;height:3px;
          background:linear-gradient(90deg,${WARM["--color-brand"]}00,${WARM["--color-brand"]} 12%,#FF5F45 50%,${COLD["--color-brand"]} 88%,${COLD["--color-brand"]}00)}
    .tick{position:absolute;top:-6px;width:3px;height:15px;background:var(--ink);opacity:.55}
    .dot{position:absolute;top:-11px;width:25px;height:25px;margin-left:-11px;border-radius:50%;background:#FF5F45;
         box-shadow:0 0 0 7px rgba(255,95,69,.25),0 0 22px rgba(255,95,69,.6)}
    .yr{position:absolute;top:${top + tileH + 58}px;width:${tile + gap}px;margin-left:${-(tile + gap) / 2}px;text-align:center;
        font-size:26px;font-weight:600;color:var(--ink);opacity:.8;white-space:nowrap}
    .yr.now{color:#FF5F45;opacity:1}`, `
    <div class="brand">${brand(58)}</div>
    <h1>${title}</h1>
    <div class="strip">${shots.map((s) => `<div class="s${s.now ? " now" : ""}"><img src="${img(s.f)}"></div>`).join("")}</div>
    <div class="axis">${shots.map((s, i) => {
      const x = 20 + i * (tile + gap) + tile / 2;
      return s.now ? `<i class="dot" style="left:${x}px"></i>` : `<i class="tick" style="left:${x - 1}px"></i>`;
    }).join("")}</div>
    ${shots.map((s, i) => `<div class="yr${s.now ? " now" : ""}" style="left:${left + i * (tile + gap) + tile / 2}px">${esc(s.year)}</div>`).join("")}`);
}

/** A plain page (about, the legal pages, sign in): the name, the page's title and a line, and Ivy in three times. */
function plainHtml(title: string, line: string) {
  const w = 220;
  const h = Math.round(w * 4 / 3);
  const fan = [
    { f: L("rock-shelter"), dx: -150, rot: -9 },
    { f: L("hue-scan"), dx: 150, rot: 9 },
    { f: L("subject-woman2"), dx: 0, rot: 0, now: true },
  ];
  return page(`
    body{${GROUND}}
    .brand{position:absolute;left:60px;top:48px}
    .copy{position:absolute;left:60px;width:560px;top:170px;bottom:40px;display:flex;flex-direction:column;justify-content:center}
    h1{margin:0;font-family:'Instrument Serif',serif;font-weight:400;font-size:88px;line-height:1;letter-spacing:-.01em;text-wrap:balance}
    p{margin:18px 0 0;font-size:32px;font-weight:500;line-height:1.25;opacity:.8;text-wrap:balance}
    .f{position:absolute;top:${(H - h) / 2 + 10}px;width:${w}px;height:${h}px;border-radius:14px;overflow:hidden;box-shadow:0 18px 50px rgba(0,0,0,.55)}
    .f img{width:100%;height:100%;object-fit:cover;display:block}
    .f.now{outline:4px solid #FF5F45;outline-offset:5px;overflow:visible}
    .f.now img{border-radius:14px}`, `
    <div class="brand">${brand()}</div>
    <div class="copy"><h1>${title}</h1><p>${esc(line)}</p></div>
    ${fan.map((c) => `<div class="f${c.now ? " now" : ""}" style="left:${900 - w / 2 + c.dx}px;transform:rotate(${c.rot}deg)"><img src="${img(c.f)}"></div>`).join("")}`);
}

/** The Exhibition: the name and the title on the left, a wall of pictures people (here, the examples) developed. */
function wallHtml(title: string, line: string, shots: string[]) {
  const cols = 4;
  const gap = 12;
  const colW = 128;
  const tileH = Math.round(colW * 4 / 3);
  return page(`
    body{${GROUND}}
    .brand{position:absolute;left:60px;top:48px}
    .copy{position:absolute;left:60px;width:520px;top:170px;bottom:40px;display:flex;flex-direction:column;justify-content:center}
    h1{margin:0;font-family:'Instrument Serif',serif;font-weight:400;font-size:88px;line-height:1;letter-spacing:-.01em;text-wrap:balance}
    p{margin:18px 0 0;font-size:32px;font-weight:500;line-height:1.25;opacity:.8;text-wrap:balance}
    .wall{position:absolute;right:40px;top:${(H - (2 * tileH + gap) - 70) / 2}px;display:flex;gap:${gap}px}
    .col{display:flex;flex-direction:column;gap:${gap}px}
    .col:nth-child(even){margin-top:70px}
    .wall img{width:${colW}px;height:${tileH}px;object-fit:cover;border-radius:10px;display:block}`, `
    <div class="brand">${brand()}</div>
    <div class="copy"><h1>${title}</h1><p>${esc(line)}</p></div>
    <div class="wall">${Array.from({ length: cols }, (_, c) => `<div class="col">${shots.slice(c * 2, c * 2 + 2).map((f) => `<img src="${img(f)}">`).join("")}</div>`).join("")}</div>`);
}

type Stop = { slug: string; stop: string; x: number; card: string; eyebrow: string; h1: string; year: string; before: string; after: string; look: string; who: string };

// the stop pages' configs, read from their source (the StopConfig literal in each page.tsx)
function stops(): Stop[] {
  return readdirSync(pages).map((slug) => {
    const src = readFileSync(join(pages, slug, "page.tsx"), "utf8");
    const str = (k: string) => src.match(new RegExp(`\\b${k}:\\s*"([^"]*)"`))?.[1] ?? "";
    const hero = src.match(/hero:\s*\{\s*look:\s*(\d+),\s*before:\s*"([^"]*)",\s*after:\s*"([^"]*)"/)!;
    const looks = [...src.matchAll(/\{\s*preset:[^}]*?\bf:\s*"([^"]+)",\s*who:\s*"([^"]+)"/g)];
    const look = looks[Number(hero[1])];
    return {
      slug, stop: str("stop"), x: Number(src.match(/\bx:\s*([\d.]+)/)![1]), card: src.match(/card:\s*\{\s*f:\s*"([^"]+)"/)![1],
      eyebrow: str("eyebrow"), h1: str("h1"), year: str("year"), before: hero[2], after: hero[3], look: look[1], who: look[2],
    };
  }).sort((a, b) => a.x - b.x);
}

function stopHtml(s: Stop) {
  const t = toneAt(s.x);
  const face = t["--font-title"].includes("future") ? "'Saira Condensed',sans-serif" : t["--font-title"].includes("mono") ? "'JetBrains Mono',monospace" : "'Instrument Serif',serif";
  const size = face.includes("Saira") ? 80 : face.includes("Mono") ? 60 : 84;
  const r = parseInt(t["--radius-lg"]);
  const shotH = H - 2 * 40;
  const shotW = Math.round(shotH * 3 / 4);
  const selfieW = 190;
  const ring = 7;
  // the selfie's chip says only "Selfie" (the name would not fit at a readable size); the Now page says the age
  const before = /selfie$/i.test(s.before) ? "Selfie" : s.before;
  return page(`
    body{background:radial-gradient(120% 90% at 85% 50%,${t["--color-raised"]},${t["--color-bg"]} 60%)}
    .brand{position:absolute;left:60px;top:48px}
    .copy{position:absolute;left:60px;width:${W - shotW - 40 - 60 - 150}px;top:170px;bottom:40px;display:flex;flex-direction:column;justify-content:center}
    .eb{font-size:30px;font-weight:600;color:${t["--color-brand"]}}
    h1{margin:12px 0 0;font-family:${face};font-weight:${face.includes("Saira") ? 500 : 400};font-size:${size}px;line-height:1;letter-spacing:-.005em;text-wrap:balance}
    .shot{position:absolute;right:40px;top:40px;width:${shotW}px;height:${shotH}px;border-radius:${r}px;overflow:hidden;
          box-shadow:0 20px 60px rgba(0,0,0,.45)}
    .shot img{width:100%;height:100%;object-fit:cover;display:block}
    .cap{position:absolute;font-size:24px;font-weight:600;padding:6px 14px;border-radius:${Math.max(2, r - 4)}px;background:rgba(0,0,0,.62);color:#fff;white-space:nowrap}
    .selfie{position:absolute;right:${40 + shotW - 80}px;bottom:52px;width:${selfieW + 2 * ring}px;padding:${ring}px;border-radius:${r + ring}px;background:${t["--color-bg"]};
            transform:rotate(-3deg);box-shadow:0 14px 40px rgba(0,0,0,.5)}
    .selfie img{width:${selfieW}px;height:${Math.round(selfieW * 4 / 3)}px;object-fit:cover;border-radius:${r}px;display:block}`, `
    <div class="brand">${brand()}</div>
    <div class="copy"><span class="eb">${esc(s.eyebrow)}</span><h1>${esc(s.h1)}</h1></div>
    <div class="shot"><img src="${img(`examples/stops/${s.stop}/${s.look}.webp`)}"><span class="cap" style="right:16px;bottom:16px">${esc(s.after)}</span></div>
    <div class="selfie"><img src="${img(`examples/stops/selfie-${s.who}.webp`)}"><span class="cap" style="left:${ring + 10}px;bottom:${ring + 10}px">${esc(before)}</span></div>`, t["--color-ink"]);
}

// the plain pages: the card's title (short enough to read in a feed) and one line
const PLAIN: Record<string, [string, string]> = {
  about: ["About <em>TimeGennie</em>", "Your own face as a picture of any time, from a cave wall to the far future."],
  privacy: ["Privacy policy", "What we keep, why, for how long, and your rights."],
  terms: ["Terms of service", "Accounts, Moments, payments and your creations."],
  cookies: ["Cookie policy", "Only what keeps you signed in. Analytics if you say yes. No ads."],
  "content-policy": ["Content policy", "What you can make, and how to report a picture."],
  legal: ["Legal information", "CoinAxe Ltd, Malta. Built on deAPI."],
};

// the Exhibition's wall: examples of many times, the sample people mixed
// (the panel's curated era examples, all four sample people, two per column)
const WALL = [
  "rock-shelter-woman2-round-23", "studio-glamour-man-round-5", "cabinet-card-woman-round-12", "disposable-man2-round-22-beach",
  "color-slide-woman-round-2", "neon-bay-woman-round-23-club", "hue-scan-man2-round-23-flat", "mind-of-stars-man2-round-39-stars",
].map((f) => `app:examples/eras/${f}.webp`);

const all = stops();
// each card's page is laid out only when it is rendered, so one card never needs every other card's pictures (04.12.2026:
// the site card's strip went stale when the landing's examples changed, and it stopped every --only run)
const jobs: { name: string; out: string; html: () => string }[] = [];
const site = () => timelineHtml("Your face,<br><em>in any time</em>", IVY);
jobs.push({ name: "site", out: join(web, "og.jpg"), html: site });
jobs.push({ name: "app", out: join(app, "og.jpg"), html: site });
jobs.push({
  name: "blog",
  out: join(web, "og/blog.jpg"),
  html: () => timelineHtml("Stories from<br><em>the timeline</em>", all.map((s) => ({
    f: `examples/stops/${s.stop}/${s.look}.webp`,
    year: s.year.includes("years") ? "Far future" : s.year,
    now: s.stop === "now",
  }))),
});
for (const [name, [title, line]] of Object.entries(PLAIN)) jobs.push({ name, out: join(web, `og/${name}.jpg`), html: () => plainHtml(title, line) });
jobs.push({ name: "login", out: join(app, "og/login.jpg"), html: () => plainHtml("Sign in to <em>TimeGennie</em>", "Free Moments every day. Try it on our sample people first.") });
jobs.push({ name: "explore", out: join(app, "og/explore.jpg"), html: () => wallHtml("The <em>Exhibition</em>", "Faces through time, developed with TimeGennie.", WALL) });
for (const s of all) jobs.push({ name: s.slug, out: join(web, `examples/stops/${s.stop}/${s.card}.jpg`), html: () => stopHtml(s) });

const browser = await chromium.launch();
const tab = await browser.newPage({ viewport: { width: W, height: H } });
for (const { name, out, html } of jobs) {
  if (only && only !== name) continue;
  const path = outDir ? join(outDir, `${name}.jpg`) : out;
  mkdirSync(dirname(path), { recursive: true });
  await tab.setContent(html(), { waitUntil: "networkidle" });
  await tab.evaluate(() => document.fonts.ready);
  await tab.screenshot({ path, type: "jpeg", quality: 84 });
  console.log(path);
}
await browser.close();
