// Demo data for presentations (Marcin, 13.11.2026): runs on top of seed-examples.mjs and fills the pages that are
// empty on a new database: a Moments balance with its history and two paid packs (Get Moments, Payments), the
// Characters studio (characters and places), Explore and the Constellation (Public posts with hearts and nicknames),
// and the Library. Idempotent: run it again and it updates the same rows. Local databases only.
//
//   cd apps/app && DATABASE_URL=… MEDIA_DIR=… node prisma/seed-examples.mjs you@example.com
//   cd apps/app && DATABASE_URL=… MEDIA_DIR=… node prisma/seed-demo.mjs you@example.com
import { PrismaClient } from "@prisma/client";
import { copyFileSync, existsSync, mkdirSync } from "node:fs";
import path from "node:path";

const prisma = new PrismaClient();
const ROOT = path.resolve(process.cwd(), "..", "..");
const EXAMPLES = path.join(ROOT, "examples");
const MEDIA_DIR = process.env.MEDIA_DIR || path.join(ROOT, "data", "media");
const email = (process.argv[2] || "marcin.ciupa@gamerhash.com").toLowerCase();
const DAY = 86_400_000;
const now = Date.now();

if (!/localhost|127\.0\.0\.1|@db:/.test(process.env.DATABASE_URL ?? "")) {
  console.error("seed-demo is for local databases only (DATABASE_URL must point at localhost)");
  process.exit(1);
}

function copy(src, destName) {
  const from = path.join(EXAMPLES, src);
  if (!existsSync(from)) return null;
  mkdirSync(MEDIA_DIR, { recursive: true });
  copyFileSync(from, path.join(MEDIA_DIR, destName));
  return destName;
}

// ── The presenter's account: a nickname, Moments from two packs and a few days of history ──
const user = await prisma.user.upsert({
  where: { email },
  update: { nickname: "TimeGennie Studio", showOnShares: true },
  create: { email, nickname: "TimeGennie Studio" },
});

const BALANCE = 486;
await prisma.creditEntry.deleteMany({ where: { userId: user.id, note: { startsWith: "demo:" } } });
await prisma.creditLot.deleteMany({ where: { userId: user.id, source: { in: ["PURCHASE", "BONUS", "PROMO"] }, purchaseId: { startsWith: "demo" } } });
await prisma.purchase.deleteMany({ where: { userId: user.id, stripeSessionId: { startsWith: "demo_" } } });

const packs = [
  { pick: "popular", priceCents: 2000, paid: 2000, bonus: 200, daysAgo: 9, brand: "visa", last4: "4242" },
  { pick: "starter", priceCents: 1000, paid: 1000, bonus: 0, daysAgo: 2, brand: "mastercard", last4: "4444" },
];
const history = [];
for (const [i, p] of packs.entries()) {
  const paidAt = new Date(now - p.daysAgo * DAY);
  const purchase = await prisma.purchase.create({
    data: {
      userId: user.id,
      mode: "test",
      status: "PAID",
      pick: p.pick,
      priceCents: p.priceCents,
      paidCredits: p.paid,
      bonusCredits: p.bonus,
      stripeSessionId: `demo_${user.id}_${i}`,
      withdrawalAckAt: paidAt,
      withdrawalText: "Demo purchase (seed-demo.mjs).",
      termsVersion: "demo",
      termsConsentAt: paidAt,
      paidAt,
      creditsExpireAt: new Date(paidAt.getTime() + 365 * DAY),
      cardBrand: p.brand,
      cardLast4: p.last4,
      payMethod: "card",
      createdAt: paidAt,
    },
  });
  history.push({ at: paidAt, amount: p.paid, reason: "PURCHASE", note: `demo:${p.pick} pack` });
  if (p.bonus) history.push({ at: new Date(paidAt.getTime() + 1000), amount: p.bonus, reason: "PROMO", note: "demo:pack bonus" });
  void purchase;
}
history.push({ at: new Date(now - 6 * DAY), amount: 5, reason: "AD_REWARD", note: "demo:ad watched" });
history.push({ at: new Date(now - 1 * DAY), amount: 5, reason: "AD_REWARD", note: "demo:ad watched" });
// What the library cost, so the balance adds up to BALANCE.
const credited = history.reduce((s, h) => s + h.amount, 0);
const spent = credited - BALANCE;
for (const [i, part] of [0.45, 0.3, 0.25].entries()) {
  history.push({ at: new Date(now - (7 - i * 3) * DAY), amount: -Math.round(spent * part), reason: "GENERATION", note: "demo:videos" });
}
const drift = history.reduce((s, h) => s + h.amount, 0) - BALANCE;
history[history.length - 1].amount -= drift;
history.sort((a, b) => a.at - b.at);
let running = 0;
for (const h of history) {
  running += h.amount;
  await prisma.creditEntry.create({ data: { userId: user.id, amount: h.amount, balanceAfter: running, reason: h.reason, note: h.note, createdAt: h.at } });
}
await prisma.creditLot.create({
  data: { userId: user.id, source: "PURCHASE", amount: BALANCE, remaining: BALANCE, expiresAt: new Date(now + 300 * DAY), purchaseId: "demo-lot" },
});
await prisma.user.update({ where: { id: user.id }, data: { credits: BALANCE } });
console.log(`${email}: ${BALANCE} Moments, ${packs.length} paid packs, ${history.length} ledger rows`);

// ── Characters studio: characters and places ──
const CAST = [
  ["character", "Agent Vee", "A confident secret agent in a tailored pink suit, sleek blonde bob, gold earrings, film-noir lighting", "cast/agent-character.png"],
  ["character", "Storybook Hero", "A cheerful young adventurer with a red scarf and a leather satchel, soft storybook illustration style", "showcase/story-character.png"],
  ["character", "Studio Host", "A friendly presenter with curly hair and a warm smile, plain studio background, looking at the camera", "showcase/talking-face.png"],
  ["place", "Pink Villa", "A sunlit Mediterranean villa with a pink facade, palm trees and a turquoise pool, golden hour", "cast/villa-place.png"],
  ["place", "Villa Terrace", "The villa's terrace at dusk, string lights, a long dinner table, the sea behind", "cast/villa-frame.png"],
];
for (const [i, [kind, name, description, src]] of CAST.entries()) {
  const fileName = copy(src, `seedcast${i}${path.extname(src)}`);
  if (!fileName) continue;
  const existing = await prisma.castItem.findFirst({ where: { userId: user.id, name } });
  const data = { userId: user.id, kind, name, description, fileName, createdAt: new Date(now - (CAST.length - i) * DAY) };
  if (existing) await prisma.castItem.update({ where: { id: existing.id }, data });
  else await prisma.castItem.create({ data });
}
console.log(`characters studio: ${CAST.length} items`);

// ── Explore and the Constellation: every seeded share is Public, with hearts and makers' nicknames ──
const NICKS = {
  "demo-aurora@timegennie.test": "Aurora Pink",
  "demo-nova@timegennie.test": "Nova Glam",
  "demo-lyra@timegennie.test": "Lyra Loves Lilac",
  "demo-vega@timegennie.test": "Vega Vogue",
  "demo-orion@timegennie.test": "Orion Edits",
  "demo-sirius@timegennie.test": "Sirius Style",
  "demo-mira@timegennie.test": "Mira Makes",
  "demo-altair@timegennie.test": "Altair Atelier",
};
const crowd = [];
for (const [e, nickname] of Object.entries(NICKS)) crowd.push(await prisma.user.upsert({ where: { email: e }, update: { nickname, showOnShares: true }, create: { email: e, nickname } }));

const shared = await prisma.generation.findMany({ where: { requestId: { startsWith: "seed:" }, shareId: { not: null } }, select: { id: true, sharedAt: true, fromPhoto: true } });
let k = 0;
for (const g of shared) {
  // Deterministic hearts: a few posts get many, most a handful.
  const hearts = (k * 37) % 11 === 0 ? 6 + (k % 3) : (k * 13) % 5;
  await prisma.like.deleteMany({ where: { generationId: g.id, userId: { in: crowd.map((c) => c.id) } } });
  const fans = crowd.slice(0, Math.min(hearts, crowd.length));
  if (fans.length) await prisma.like.createMany({ data: fans.map((c) => ({ userId: c.id, generationId: g.id })), skipDuplicates: true });
  const total = await prisma.like.count({ where: { generationId: g.id } });
  await prisma.generation.update({ where: { id: g.id }, data: { listedAt: g.sharedAt, likeCount: total } });
  k++;
}
console.log(`explore: ${shared.length} public posts with hearts`);
await prisma.$disconnect();
