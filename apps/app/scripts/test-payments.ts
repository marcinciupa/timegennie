// Tests money handling against a real Postgres, with Stripe's objects written by hand (no network). Refuses any database whose name lacks "test".
// The real thing (card on Stripe's page, signed webhook) is checked by hand in the sandbox: see README.
import assert from "node:assert/strict";
import type Stripe from "stripe";
import { debit } from "../src/lib/credits";
import { TERMS_VERSION } from "../src/lib/legal";
import { APP_TAG, createCheckout, fulfillSession, handleStripeEvent, paymentDisputed, paymentFailed, paymentRefunded, sendPendingReceipts } from "../src/lib/payments";
import { WITHDRAWAL_TEXT, creditsFor, quotePack } from "../src/lib/packs";
import { prisma } from "../src/lib/prisma";
import { checkoutOpenFor, getStripe, webhookSecret } from "../src/lib/stripe";

assert.match(process.env.DATABASE_URL ?? "", /\/[^/?]*test[^/?]*(\?|$)/, "DATABASE_URL must point at a test database");
process.env.STRIPE_MODE = "test";

let n = 0;
type Mail = { to: string; subject: string; text: string; html?: string; kind?: string };
const noMail = async () => true;
const user = async () => (await prisma.user.create({ data: { email: `pay${++n}-${Date.now()}@timegennie.test` } })).id;
const balance = async (id: string) => (await prisma.user.findUniqueOrThrow({ where: { id } })).credits;

async function buy(userId: string, usd = 25, status = "CREATED") {
  const q = quotePack("custom", usd)!;
  const sid = `cs_test_${++n}_${Date.now()}`;
  const p = await prisma.purchase.create({
    data: { userId, mode: "test", status, pick: "custom", priceCents: usd * 100, paidCredits: q.paidCredits, bonusCredits: q.bonusCredits, stripeSessionId: sid, withdrawalAckAt: new Date("2026-11-05T10:00:00Z"), withdrawalText: WITHDRAWAL_TEXT, termsVersion: TERMS_VERSION },
  });
  return { p, sid, pi: `pi_${sid}` };
}
const session = (b: { p: { id: string; priceCents: number }; sid: string; pi: string }, over: Partial<Stripe.Checkout.Session> = {}) =>
  ({
    id: b.sid,
    object: "checkout.session",
    livemode: false,
    status: "complete",
    payment_status: "paid",
    amount_total: b.p.priceCents,
    currency: "usd",
    payment_intent: b.pi,
    metadata: { app: APP_TAG, purchaseId: b.p.id },
    total_details: { amount_tax: 381, amount_discount: 0, amount_shipping: 0 },
    customer_details: { address: { country: "MT" } },
    consent: { terms_of_service: "accepted" },
    ...over,
  }) as unknown as Stripe.Checkout.Session;
const charge = (b: { p: { id: string }; pi: string }, refunded: number) =>
  ({ id: `ch_${b.pi}`, amount_refunded: refunded, payment_intent: b.pi, metadata: { app: APP_TAG, purchaseId: b.p.id } }) as unknown as Stripe.Charge;
const dispute = (b: { pi: string }) => ({ id: `dp_${b.pi}`, payment_intent: b.pi, reason: "fraudulent" }) as unknown as Stripe.Dispute;
const step = async (name: string, f: () => Promise<void>) => {
  await f();
  console.log("ok  ", name);
};

async function main() {
  await step("test and live keys cannot mix; test mode is closed to the public", async () => {
    const saved = { ...process.env };
    process.env.STRIPE_TEST_SECRET_KEY = "sk_test_x";
    process.env.STRIPE_LIVE_SECRET_KEY = "sk_live_x";
    process.env.STRIPE_TEST_WEBHOOK_SECRET = "whsec_t";
    process.env.STRIPE_LIVE_WEBHOOK_SECRET = "whsec_l";
    process.env.STRIPE_MODE = "test";
    assert.deepEqual([checkoutOpenFor(false), checkoutOpenFor(true), webhookSecret()], [false, true, "whsec_t"]);
    process.env.STRIPE_MODE = "live";
    assert.deepEqual([checkoutOpenFor(false), checkoutOpenFor(true), webhookSecret()], [true, true, "whsec_l"]);
    process.env.STRIPE_LIVE_SECRET_KEY = "sk_test_x"; // a test key under the live name
    assert.deepEqual([getStripe(), checkoutOpenFor(true)], [null, false]);
    process.env.STRIPE_MODE = "test";
    process.env.STRIPE_TEST_SECRET_KEY = "sk_live_x"; // a live key under the test name
    assert.deepEqual([getStripe(), checkoutOpenFor(true)], [null, false]);
    process.env.STRIPE_MODE = "anything";
    assert.equal(webhookSecret(), "whsec_t"); // anything but "live" means test
    Object.assign(process.env, saved);
    process.env.STRIPE_MODE = "test";
  });

  await step("prices come from the server; the page's numbers hold", async () => {
    assert.deepEqual([creditsFor(10), creditsFor(25), creditsFor(50), creditsFor(5), creditsFor(1000)], [1000, 2750, 6000, 500, 120000]);
    assert.deepEqual(quotePack("popular"), { pick: "popular", usd: 25, paidCredits: 2500, bonusCredits: 250 });
    assert.equal(quotePack("custom", 4), null);
    assert.equal(quotePack("custom", 1001), null);
    assert.equal(quotePack("custom", 9.5), null);
    assert.equal(quotePack("free"), null);
  });

  await step("checkout refuses without the withdrawal tick and without a price, before calling Stripe", async () => {
    const id = await user();
    process.env.STRIPE_TEST_SECRET_KEY = "sk_test_never_called";
    const a = await createCheckout({ userId: id, email: "a@timegennie.test", pick: "popular", customUsd: 0, agreed: false });
    assert.equal("error" in a && a.status, 400);
    const b = await createCheckout({ userId: id, email: "a@timegennie.test", pick: "custom", customUsd: 1, agreed: true });
    assert.equal("error" in b && b.status, 400);
    assert.equal(await prisma.purchase.count({ where: { userId: id } }), 0);
  });

  await step("payment adds pack and bonus as two lots with one date; receipt repeats the tick", async () => {
    const id = await user();
    const b = await buy(id, 25);
    const mails: Mail[] = [];
    assert.equal(await fulfillSession(session(b), async (m) => (mails.push(m), true)), "granted");
    assert.equal(await balance(id), 2750);
    const lots = await prisma.creditLot.findMany({ where: { userId: id }, orderBy: { amount: "asc" } });
    assert.deepEqual(lots.map((l) => [l.source, l.amount, l.purchaseId]), [["BONUS", 250, b.p.id], ["PURCHASE", 2500, b.p.id]]);
    assert.equal(lots[0].expiresAt.getTime(), lots[1].expiresAt.getTime());
    const row = await prisma.purchase.findUniqueOrThrow({ where: { id: b.p.id } });
    assert.deepEqual([row.status, row.taxCents, row.country, row.paymentIntentId], ["PAID", 381, "MT", b.pi]);
    assert.ok(row.termsConsentAt && row.receiptSentAt);
    assert.equal(mails.length, 1);
    assert.ok(mails[0].text.includes(WITHDRAWAL_TEXT));
    assert.ok(mails[0].text.includes(TERMS_VERSION));
    assert.ok(mails[0].text.includes("$3.81 VAT"));
    assert.match(mails[0].subject, /^\[TEST\] 2,750 credits added to your TimeGennie balance$/);
    // The same facts in the HTML version, the statement word for word.
    assert.equal(mails[0].kind, "purchase");
    assert.ok(mails[0].html?.includes(`“${WITHDRAWAL_TEXT}”`));
    assert.ok(mails[0].html?.includes("including $3.81 VAT"));
    assert.ok(mails[0].html?.includes(`version ${TERMS_VERSION}`));
  });

  await step("the same session delivered 8 times at once pays out once", async () => {
    const id = await user();
    const b = await buy(id, 10);
    let mails = 0;
    const r = await Promise.all(Array.from({ length: 8 }, () => fulfillSession(session(b), async () => (mails++, true))));
    assert.equal(r.filter((x) => x === "granted").length, 1);
    assert.equal(r.filter((x) => x === "already").length, 7);
    assert.equal(await balance(id), 1000);
    assert.equal(mails, 1);
  });

  await step("other projects' events never touch a balance", async () => {
    const id = await user();
    const b = await buy(id, 10);
    assert.equal(await fulfillSession(session(b, { metadata: {} }), noMail), "ignored");
    assert.equal(await fulfillSession(session(b, { metadata: { app: "something-else", purchaseId: b.p.id } }), noMail), "ignored");
    assert.equal(await fulfillSession(session(b, { id: "cs_test_other" }), noMail), "ignored");
    assert.equal(await fulfillSession(session(b, { livemode: true }), noMail), "ignored");
    await paymentRefunded({ id: "ch_x", amount_refunded: 500, payment_intent: "pi_other", metadata: {} } as unknown as Stripe.Charge);
    await paymentDisputed({ id: "dp_x", payment_intent: "pi_other", reason: "general" } as unknown as Stripe.Dispute);
    await handleStripeEvent({ type: "checkout.session.completed", livemode: true, data: { object: session(b) } } as unknown as Stripe.Event);
    assert.equal(await balance(id), 0);
    assert.equal((await prisma.purchase.findUniqueOrThrow({ where: { id: b.p.id } })).status, "CREATED");
  });

  await step("a different amount adds nothing", async () => {
    const id = await user();
    const b = await buy(id, 25);
    assert.equal(await fulfillSession(session(b, { amount_total: 100 }), noMail), "ignored");
    assert.equal(await fulfillSession(session(b, { currency: "eur" }), noMail), "ignored");
    assert.equal(await balance(id), 0);
  });

  await step("slow payment: nothing until the bank confirms; failure adds nothing", async () => {
    const id = await user();
    const b = await buy(id, 10);
    assert.equal(await fulfillSession(session(b, { payment_status: "unpaid" }), noMail), "pending");
    assert.equal((await prisma.purchase.findUniqueOrThrow({ where: { id: b.p.id } })).status, "PROCESSING");
    assert.equal(await balance(id), 0);
    assert.equal(await fulfillSession(session(b), noMail), "granted");
    assert.equal(await balance(id), 1000);
    const c = await buy(id, 10);
    await fulfillSession(session(c, { payment_status: "unpaid" }), noMail);
    await paymentFailed(session(c, { payment_status: "unpaid" }));
    assert.equal((await prisma.purchase.findUniqueOrThrow({ where: { id: c.p.id } })).status, "FAILED");
    assert.equal(await fulfillSession(session(c), noMail), "already");
    assert.equal(await balance(id), 1000);
  });

  await step("return page before payment settles adds nothing", async () => {
    const id = await user();
    const b = await buy(id, 10);
    assert.equal(await fulfillSession(session(b, { status: "open", payment_status: "unpaid" }), noMail), "pending");
    assert.equal((await prisma.purchase.findUniqueOrThrow({ where: { id: b.p.id } })).status, "CREATED");
  });

  await step("full refund takes the purchase's credits off, once; other credits stay", async () => {
    const id = await user();
    const other = await buy(id, 10);
    await fulfillSession(session(other), noMail);
    const b = await buy(id, 25);
    await fulfillSession(session(b), noMail);
    assert.equal(await balance(id), 3750);
    await paymentRefunded(charge(b, 2500));
    assert.equal(await balance(id), 1000);
    await paymentRefunded(charge(b, 2500));
    assert.equal(await balance(id), 1000);
    assert.equal((await prisma.purchase.findUniqueOrThrow({ where: { id: b.p.id } })).status, "REFUNDED");
    const e = await prisma.creditEntry.findFirstOrThrow({ where: { userId: id, reason: "PAYMENT_REVERSAL" } });
    assert.deepEqual([e.amount, e.balanceAfter], [-2750, 1000]);
  });

  await step("partial refunds add up; an old delivery changes nothing", async () => {
    const id = await user();
    const b = await buy(id, 50);
    await fulfillSession(session(b), noMail);
    assert.equal(await balance(id), 6000);
    await paymentRefunded(charge(b, 1000));
    assert.equal(await balance(id), 4800);
    await paymentRefunded(charge(b, 500));
    assert.equal(await balance(id), 4800);
    await paymentRefunded(charge(b, 3000));
    assert.equal(await balance(id), 2400);
    await paymentRefunded(charge(b, 5000));
    assert.equal(await balance(id), 0);
  });

  await step("refund after spending: only what is left goes; balance never negative; spent credits are recorded as removed", async () => {
    const id = await user();
    const b = await buy(id, 25);
    await fulfillSession(session(b), noMail);
    assert.equal(await debit(id, 2000, "GENERATION", `spend-${id}`), 750);
    await paymentRefunded(charge(b, 2500));
    assert.equal(await balance(id), 0);
    assert.equal((await prisma.purchase.findUniqueOrThrow({ where: { id: b.p.id } })).removedCredits, 2750);
  });

  await step("spending first counts against the bonus (Terms §11)", async () => {
    const id = await user();
    const b = await buy(id, 25);
    await fulfillSession(session(b), noMail);
    await debit(id, 100, "GENERATION", `bonus-${id}`);
    const lots = await prisma.creditLot.findMany({ where: { userId: id }, orderBy: { amount: "asc" } });
    assert.deepEqual(lots.map((l) => [l.source, l.remaining]), [["BONUS", 150], ["PURCHASE", 2500]]);
  });

  await step("refund before the credits were added: they never are", async () => {
    const id = await user();
    const b = await buy(id, 10);
    await paymentRefunded(charge(b, 1000));
    assert.equal(await fulfillSession(session(b), noMail), "already");
    assert.equal(await balance(id), 0);
  });

  await step("dispute: credits off once, purchases paused until staff clear it", async () => {
    const id = await user();
    const keep = await buy(id, 10);
    await fulfillSession(session(keep), noMail);
    const b = await buy(id, 25);
    await fulfillSession(session(b), noMail);
    await paymentDisputed(dispute(b));
    await paymentDisputed(dispute(b));
    assert.equal(await balance(id), 1000);
    const r = await createCheckout({ userId: id, email: "a@timegennie.test", pick: "popular", customUsd: 0, agreed: true });
    assert.equal("error" in r && r.status, 403);
    assert.equal(await prisma.purchase.count({ where: { userId: id } }), 2);
  });

  await step("refund after a dispute takes nothing twice", async () => {
    const id = await user();
    const b = await buy(id, 25);
    await fulfillSession(session(b), noMail);
    await paymentDisputed(dispute(b));
    assert.equal(await balance(id), 0);
    const other = await buy(id, 10);
    await fulfillSession(session(other), noMail);
    await paymentRefunded(charge(b, 2500));
    assert.equal(await balance(id), 1000);
  });

  await step("receipt that failed goes out on the daily retry, once; refunded purchases get none", async () => {
    await prisma.purchase.updateMany({ data: { receiptSentAt: new Date() } });
    const id = await user();
    const b = await buy(id, 10);
    assert.equal(await fulfillSession(session(b), async () => false), "granted");
    assert.equal(await balance(id), 1000);
    assert.equal((await prisma.purchase.findUniqueOrThrow({ where: { id: b.p.id } })).receiptSentAt, null);
    assert.equal(await sendPendingReceipts(new Date(), noMail), 1);
    assert.equal(await sendPendingReceipts(new Date(), noMail), 0);
    const c = await buy(id, 10);
    await fulfillSession(session(c), async () => false);
    await paymentRefunded(charge(c, 1000));
    assert.equal(await sendPendingReceipts(new Date(), noMail), 0);
  });

  await step("a purchase outlives its deleted account", async () => {
    const id = await user();
    const b = await buy(id, 10);
    await fulfillSession(session(b), noMail);
    await prisma.user.delete({ where: { id } });
    assert.equal((await prisma.purchase.findUniqueOrThrow({ where: { id: b.p.id } })).userId, null);
  });
  console.log("all passed");
}

main()
  .catch((e) => {
    console.error(e);
    process.exitCode = 1;
  })
  .finally(() => prisma.$disconnect());
