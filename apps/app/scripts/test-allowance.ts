// Tests the daily free Moments pool against a real Postgres. Refuses any database whose name lacks "test".
// TimeGennie's promise (Marcin, 30.11.2026): the pool buys one developed picture a day (lib/allowance.ts).
import assert from "node:assert/strict";
import { prisma } from "../src/lib/prisma";
import { FREE_STARDUST_PER_DAY, ONE_PICTURE_A_DAY, freeStardustLeft, stardustSummary } from "../src/lib/allowance";

assert.match(process.env.DATABASE_URL ?? "", /\/[^/?]*test[^/?]*(\?|$)/, "DATABASE_URL must point at a test database");
const PICTURE = 21; // the edit's live price on 30.11.2026 (GET /api/public/pricing, items.edit)
let n = 0;
const user = async () => (await prisma.user.create({ data: { email: `a${++n}@timegennie.test` } })).id;
const picture = (userId: string, freeCredits: number, credits: number, status: "QUEUED" | "FAILED" | "DONE" = "DONE") =>
  prisma.generation.create({ data: { userId, kind: "image", status, free: credits === 0, freeCredits, credits, prompt: "test", preset: "image", model: "test", aspect: "1:1", seconds: 0, width: 1024, height: 1024, costUsd: 0.05 } });
const step = async (name: string, f: () => Promise<void>) => {
  await f();
  console.log("ok  ", name);
};

async function main() {
  await step("the pool covers one picture, with room for the price to move", async () => {
    assert.ok(ONE_PICTURE_A_DAY >= PICTURE, `${ONE_PICTURE_A_DAY} must buy a ${PICTURE}-Moment picture`);
    assert.ok(FREE_STARDUST_PER_DAY >= ONE_PICTURE_A_DAY, "the env may raise the pool, never lower it under one picture");
  });

  await step("a new account can develop a picture for free today", async () => {
    const id = await user();
    assert.equal(await freeStardustLeft(id), FREE_STARDUST_PER_DAY);
    const s = await stardustSummary(id, 0);
    assert.ok(s.stardust >= PICTURE, "with no balance, today's free Moments alone buy a picture");
  });

  await step("one picture spends the pool; the second one pays from the balance", async () => {
    const id = await user();
    await picture(id, PICTURE, 0);
    const left = await freeStardustLeft(id);
    assert.equal(left, FREE_STARDUST_PER_DAY - PICTURE);
    // the promise is one free picture; an env that raises the pool past two is a choice, not a bug
    if (FREE_STARDUST_PER_DAY < 2 * PICTURE) assert.ok(left < PICTURE, "a second free picture the same day would make the pool bigger than promised");
  });

  await step("a failed picture gives its share of the pool back", async () => {
    const id = await user();
    await picture(id, PICTURE, 0, "FAILED");
    assert.equal(await freeStardustLeft(id), FREE_STARDUST_PER_DAY);
  });

  await step("yesterday's pictures don't count against today", async () => {
    const id = await user();
    const g = await picture(id, PICTURE, 0);
    await prisma.generation.update({ where: { id: (g as { id: string }).id }, data: { createdAt: new Date(Date.now() - 2 * 86_400_000) } });
    assert.equal(await freeStardustLeft(id), FREE_STARDUST_PER_DAY);
  });
}

main()
  .then(() => prisma.$disconnect())
  .catch(async (e) => {
    console.error(e);
    await prisma.$disconnect();
    process.exit(1);
  });
