// Tests the credit lots against a real Postgres. Refuses any database whose name lacks "test".
// Needs DATABASE_URL with migrations applied; with EMAIL_SERVER set it also sends one real reminder to Resend's test inbox.
import assert from "node:assert/strict";
import { prisma } from "../src/lib/prisma";
import { credit, debit, expireDueCredits, grantTx, nextExpiry, sendExpiryReminders, takeTx, unusedPurchased, validUntil } from "../src/lib/credits";
import { sendMail, type Mail } from "../src/lib/mail";

assert.match(process.env.DATABASE_URL ?? "", /\/[^/?]*test[^/?]*(\?|$)/, "DATABASE_URL must point at a test database");
const DAY = 86_400_000;
const inDays = (n: number) => new Date(Date.now() + n * DAY);
let n = 0;
const user = async (email?: string) => (await prisma.user.create({ data: { email: email ?? `u${++n}@timegennie.test` } })).id;
const give = (id: string, amount: number, source: "PURCHASE" | "BONUS" | "PROMO" | "ADMIN", expiresAt: Date) =>
  prisma.$transaction((tx) => grantTx(tx, id, amount, source === "BONUS" ? "PURCHASE" : source, { source, expiresAt }));
const lots = (id: string) => prisma.creditLot.findMany({ where: { userId: id }, orderBy: [{ expiresAt: "asc" }, { amount: "asc" }] });
async function balanced(id: string) {
  const u = await prisma.user.findUniqueOrThrow({ where: { id } });
  const sum = (await lots(id)).reduce((a, l) => a + l.remaining, 0);
  assert.equal(u.credits, sum, "User.credits must equal the sum of remaining");
  assert.ok(u.credits >= 0);
  return u.credits;
}
const step = async (name: string, f: () => Promise<void>) => {
  await f();
  console.log("ok  ", name);
};

async function main() {
  await step("earliest expiry first; bonus before paid on the same date", async () => {
    const id = await user();
    await give(id, 100, "ADMIN", inDays(300));
    const sameDate = inDays(100);
    await give(id, 50, "PURCHASE", sameDate);
    await give(id, 10, "BONUS", sameDate);
    assert.equal(await debit(id, 30, "GENERATION", "g1"), 130);
    const [bonus, paid, admin] = await lots(id);
    assert.deepEqual([bonus.source, bonus.remaining, paid.source, paid.remaining, admin.remaining], ["BONUS", 0, "PURCHASE", 30, 100]);
    await balanced(id);
  });

  await step("refund returns credits to the same lots, keeps dates", async () => {
    const id = await user();
    await give(id, 10, "PROMO", inDays(10));
    await give(id, 50, "PURCHASE", inDays(100));
    await debit(id, 20, "GENERATION", "g2");
    assert.equal(await credit(id, 20, "REFUND", "g2", "failed"), 60);
    const [promo, paid] = await lots(id);
    assert.deepEqual([promo.remaining, paid.remaining, (await lots(id)).length], [10, 50, 2]);
    assert.equal(await prisma.creditLotUse.count({ where: { generationId: "g2" } }), 0);
    await balanced(id);
  });

  await step("refund for a lot that expired meanwhile: new lot, 30 days", async () => {
    const id = await user();
    await give(id, 20, "PROMO", inDays(5));
    await debit(id, 20, "GENERATION", "g3");
    await prisma.creditLot.updateMany({ where: { userId: id }, data: { expiresAt: inDays(-1) } });
    assert.equal(await credit(id, 20, "REFUND", "g3", "failed"), 20);
    const fresh = (await lots(id)).find((l) => l.remaining === 20)!;
    assert.equal(fresh.source, "REFUND");
    assert.ok(fresh.expiresAt > inDays(29) && fresh.expiresAt < inDays(31));
    await balanced(id);
  });

  await step("refund of a job from before lots: new lot, 12 months", async () => {
    const id = await user();
    assert.equal(await credit(id, 20, "REFUND", "legacy-job", "failed"), 20);
    assert.ok((await lots(id))[0].expiresAt > inDays(360));
    await balanced(id);
  });

  await step("expired credits are not spendable, even before the nightly job", async () => {
    const id = await user();
    await give(id, 40, "ADMIN", inDays(-1));
    await give(id, 10, "ADMIN", inDays(50));
    assert.equal(await debit(id, 20, "GENERATION", "g4"), null);
    assert.equal(await balanced(id), 10);
    const e = await prisma.creditEntry.findFirstOrThrow({ where: { userId: id, reason: "EXPIRY" } });
    assert.deepEqual([e.amount, e.balanceAfter], [-40, 10]);
  });

  await step("nightly job expires only what is due, once", async () => {
    const a = await user();
    const b = await user();
    await give(a, 7, "ADMIN", inDays(-2));
    await give(a, 3, "ADMIN", inDays(2));
    await give(b, 5, "ADMIN", inDays(2));
    assert.ok((await expireDueCredits()) >= 7);
    assert.equal(await expireDueCredits(), 0);
    assert.equal(await balanced(a), 3);
    assert.equal(await balanced(b), 5);
  });

  await step("removal larger than the balance is refused; admin grants and removals keep lots right", async () => {
    const id = await user();
    assert.equal(await prisma.$transaction((tx) => grantTx(tx, id, 100, "ADMIN", { note: "x" })), 100);
    assert.ok((await lots(id))[0].expiresAt > inDays(360));
    assert.equal(await prisma.$transaction((tx) => takeTx(tx, id, 500, "ADMIN", { note: "x" })), null);
    assert.equal(await prisma.$transaction((tx) => takeTx(tx, id, 40, "ADMIN", { note: "x" })), 60);
    assert.equal(await balanced(id), 60);
  });

  await step("parallel debits never overspend", async () => {
    const id = await user();
    await give(id, 30, "ADMIN", inDays(10));
    await give(id, 70, "PURCHASE", inDays(100));
    const r = await Promise.all(Array.from({ length: 12 }, (_, i) => debit(id, 20, "GENERATION", `p${i}`)));
    assert.equal(r.filter((x) => x !== null).length, 5);
    assert.equal(await balanced(id), 0);
    const used = await prisma.creditLotUse.aggregate({ where: { lot: { userId: id } }, _sum: { amount: true } });
    assert.equal(used._sum.amount, 100);
  });

  await step("reminder: one email per account, not repeated; failed send retried; late lots not included", async () => {
    await prisma.creditLot.updateMany({ data: { reminderSentAt: new Date() } });
    const id = await user("reminder@timegennie.test");
    await give(id, 5, "ADMIN", inDays(10));
    await give(id, 6, "PURCHASE", inDays(20));
    await give(id, 100, "ADMIN", inDays(200));
    const mails: Mail[] = [];
    assert.equal(await sendExpiryReminders(new Date(), async () => false), 0);
    assert.equal(await prisma.creditLot.count({ where: { userId: id, reminderSentAt: { not: null } } }), 0);
    assert.equal(await sendExpiryReminders(new Date(), async (m) => (mails.push(m), true)), 1);
    assert.equal(mails.length, 1);
    assert.equal(mails[0].to, "reminder@timegennie.test");
    assert.equal(mails[0].kind, "credits-expiring");
    assert.match(mails[0].text, /^Your credits expire soon\n\n11 credits on your TimeGennie account will expire:/);
    assert.match(mails[0].text, /^\w+ \d+, \d{4}: 5 credits$/m);
    assert.match(mails[0].text, /^\w+ \d+, \d{4}: 6 credits$/m);
    assert.match(mails[0].html ?? "", /11 credits<\/strong> on your TimeGennie account will expire/);
    assert.equal(await sendExpiryReminders(new Date(), async (m) => (mails.push(m), true)), 0);
    assert.equal(await prisma.creditLot.count({ where: { userId: id, reminderSentAt: { not: null } } }), 2);
  });

  await step("next expiry and refundable amount (spending counts against bonus and promo first)", async () => {
    const id = await user();
    await give(id, 100, "PURCHASE", inDays(100));
    await give(id, 20, "BONUS", inDays(100));
    await give(id, 30, "PROMO", inDays(400));
    assert.equal(unusedPurchased(await lots(id)), 100);
    await debit(id, 40, "GENERATION", "r1");
    assert.equal(unusedPurchased(await lots(id)), 100); // 40 spent, 50 of bonus and promo cover it
    await debit(id, 60, "GENERATION", "r2");
    assert.equal(unusedPurchased(await lots(id)), 50);
    assert.equal((await nextExpiry(id))?.credits, 20);
    const old = (await lots(id)).map((l) => ({ ...l, expiresAt: inDays(-1) }));
    assert.equal(unusedPurchased(old), 0);
  });

  await step("12 months is a calendar year", async () => {
    assert.equal(validUntil(new Date("2026-11-05T10:00:00Z")).toISOString(), "2027-11-05T10:00:00.000Z");
  });

  if (process.env.EMAIL_SERVER) {
    await step("real email through EMAIL_SERVER to Resend's test inbox", async () => {
      await prisma.creditLot.updateMany({ data: { reminderSentAt: new Date() } });
      const id = await user("delivered@resend.dev");
      await give(id, 5, "ADMIN", inDays(10));
      assert.equal(await sendExpiryReminders(new Date(), sendMail), 1);
    });
  }
  console.log("all passed");
}

main()
  .catch((e) => {
    console.error(e);
    process.exitCode = 1;
  })
  .finally(() => prisma.$disconnect());
