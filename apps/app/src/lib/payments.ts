import "server-only";
import type Stripe from "stripe";
import { adminLog, type Actor } from "./admin";
import { grantTx, removePurchaseCreditsTx, validUntil } from "./credits";
import { paymentsAlertEmail, purchaseEmail } from "./email/kinds";
import { render } from "./email/render";
import { invoiceCreation, noteDocuments, syncCreditNotes } from "./invoices";
import { COMPANY, TERMS_VERSION } from "./legal";
import { mailOf, sendMail } from "./mail";
import { OpError } from "./opError";
import { WITHDRAWAL_TEXT, quotePack } from "./packs";
import { livePricing } from "./prices";
import { prisma } from "./prisma";
import { APP_TAG, collectTermsConsent, getStripe, stripeMode, taxCode } from "./stripe";

// Stripe Checkout for credit packs. The account also carries other projects' events (the sandbox gets the team's RC),
// so only sessions with our `app` tag and a matching Purchase row ever touch a balance.
export { APP_TAG };
const DAY = 86_400_000;
const MAX_OPEN_PER_10_MIN = 10;

const appUrl = () => (process.env.NEXTAUTH_URL || "https://app.timegennie.app").replace(/\/$/, "");
const money = (cents: number) => `$${(cents / 100).toFixed(2)}`;

export type CheckoutResult = { url: string } | { error: string; status: number };

export async function createCheckout(input: { userId: string; email: string; pick: unknown; customUsd: unknown; agreed: unknown }): Promise<CheckoutResult> {
  const stripe = getStripe();
  if (!stripe) return { error: "Checkout is not available right now.", status: 503 };
  if (input.agreed !== true) return { error: "Please confirm the statement about your right of withdrawal.", status: 400 };
  const terms = await livePricing();
  const pack = quotePack(input.pick, input.customUsd, terms);
  if (!pack) return { error: `Choose a pack or a whole amount from $${terms.customMinUsd} to $${terms.customMaxUsd.toLocaleString("en-US")}.`, status: 400 };

  // Terms §9: a reversed payment pauses further purchases until it is sorted out.
  const paused = await prisma.purchase.count({ where: { userId: input.userId, disputedAt: { not: null }, disputeClearedAt: null } });
  if (paused) return { error: `Purchases are paused on this account because of a disputed payment. Contact ${COMPANY.email}.`, status: 403 };
  const recent = await prisma.purchase.count({ where: { userId: input.userId, status: "CREATED", createdAt: { gt: new Date(Date.now() - 600_000) } } });
  if (recent >= MAX_OPEN_PER_10_MIN) return { error: "Too many checkouts opened. Try again in a few minutes.", status: 429 };

  const purchase = await prisma.purchase.create({
    data: {
      userId: input.userId,
      mode: stripeMode(),
      pick: pack.pick,
      priceCents: pack.usd * 100,
      paidCredits: pack.paidCredits,
      bonusCredits: pack.bonusCredits,
      withdrawalAckAt: new Date(),
      withdrawalText: WITHDRAWAL_TEXT,
      termsVersion: TERMS_VERSION,
    },
  });
  const total = pack.paidCredits + pack.bonusCredits;
  const tag = { app: APP_TAG, purchaseId: purchase.id };
  try {
    const invoice = await invoiceCreation(stripe, tag);
    const session = await stripe.checkout.sessions.create(
      {
        mode: "payment",
        customer_email: input.email,
        client_reference_id: input.userId,
        line_items: [
          {
            quantity: 1,
            price_data: {
              currency: "usd",
              unit_amount: purchase.priceCents,
              tax_behavior: "inclusive",
              product_data: { name: `${total.toLocaleString("en-US")} TimeGennie credits`, description: "Valid for 12 months. Added to your balance right after payment.", tax_code: taxCode() },
            },
          },
        ],
        automatic_tax: { enabled: true },
        billing_address_collection: "required",
        adaptive_pricing: { enabled: false }, // Terms §9: prices are in US dollars
        ...(collectTermsConsent() ? { consent_collection: { terms_of_service: "required" as const } } : {}),
        // "Purchasing as a business": its name and VAT number go on the invoice, and an EU VAT number means reverse charge.
        tax_id_collection: { enabled: true },
        ...(invoice ? { invoice_creation: invoice } : {}),
        metadata: tag,
        payment_intent_data: { metadata: tag },
        expires_at: Math.floor(Date.now() / 1000) + 7200,
        success_url: `${appUrl()}/credits?checkout=done&session_id={CHECKOUT_SESSION_ID}`,
        cancel_url: `${appUrl()}/credits?checkout=cancelled`,
      },
      { idempotencyKey: purchase.id },
    );
    await prisma.purchase.update({ where: { id: purchase.id }, data: { stripeSessionId: session.id, invoiceWanted: Boolean(invoice) } });
    if (!session.url) throw new Error("Stripe returned a session without a URL");
    return { url: session.url };
  } catch (e) {
    console.error("[payments] checkout failed:", (e as Error).message);
    await prisma.purchase.update({ where: { id: purchase.id }, data: { status: "FAILED" } }).catch(() => {});
    return { error: "We could not open the checkout. You have not been charged. Please try again.", status: 502 };
  }
}

const paymentIntentId = (v: string | { id: string } | null | undefined) => (typeof v === "string" ? v : (v?.id ?? null));

/** The row a Stripe session belongs to, or null when it is someone else's. */
async function purchaseOfSession(s: Stripe.Checkout.Session) {
  if (s.metadata?.app !== APP_TAG || !s.metadata.purchaseId) return null;
  const p = await prisma.purchase.findUnique({ where: { id: s.metadata.purchaseId } });
  return p && p.stripeSessionId === s.id && p.mode === stripeMode() && s.livemode === (p.mode === "live") ? p : null;
}

async function alertStaff(subject: string, text: string) {
  console.error(`[payments] ${subject}: ${text}`);
  await sendMail(mailOf(COMPANY.email, render(paymentsAlertEmail({ subject, text, app: appUrl() }))));
}

export type FulfillResult = "granted" | "already" | "pending" | "ignored";

/** Adds the credits once, however many times it is called: webhook retries and the return page race here on purpose. */
export async function fulfillSession(s: Stripe.Checkout.Session, send: typeof sendMail = sendMail): Promise<FulfillResult> {
  const p = await purchaseOfSession(s);
  if (!p) return "ignored";
  if (!p.userId) return "ignored";
  const userId = p.userId;
  const pi = paymentIntentId(s.payment_intent);

  if (s.payment_status !== "paid") {
    if (s.status !== "complete") return "pending"; // the buyer is still on the checkout page
    await prisma.purchase.updateMany({ where: { id: p.id, status: "CREATED" }, data: { status: "PROCESSING", paymentIntentId: pi } });
    return "pending"; // bank transfer and the like: async_payment_succeeded follows
  }
  if (s.amount_total !== p.priceCents || s.currency !== "usd") {
    await alertStaff("amount mismatch", `Purchase ${p.id}: expected ${p.priceCents} usd, Stripe says ${s.amount_total} ${s.currency}. No credits added.`);
    return "ignored";
  }

  const now = new Date();
  const expiresAt = validUntil(now); // one date for the pack and its bonus (Terms §7)
  const note = p.mode === "test" ? `Stripe test ${s.id}` : s.id;
  const buyer = s.customer_details;
  const taxId = buyer?.tax_ids?.[0];
  const granted = await prisma.$transaction(async (tx) => {
    const won = await tx.purchase.updateMany({
      where: { id: p.id, status: { in: ["CREATED", "PROCESSING"] } },
      data: {
        status: "PAID",
        paidAt: now,
        creditsExpireAt: expiresAt,
        paymentIntentId: pi,
        taxCents: s.total_details?.amount_tax ?? null,
        country: buyer?.address?.country ?? null,
        termsConsentAt: s.consent?.terms_of_service === "accepted" ? now : null,
        // Printed on the invoice by Stripe; kept here so the payments page and the tax records say the same.
        businessName: buyer?.business_name || null,
        taxId: taxId?.value ?? null,
        taxIdType: taxId?.type ?? null,
        taxExempt: buyer?.tax_exempt ?? null,
      },
    });
    if (won.count !== 1) return false;
    await grantTx(tx, userId, p.paidCredits, "PURCHASE", { source: "PURCHASE", expiresAt, note, purchaseId: p.id, now });
    if (p.bonusCredits) await grantTx(tx, userId, p.bonusCredits, "PURCHASE", { source: "BONUS", expiresAt, note: `bonus, ${note}`, purchaseId: p.id, now });
    return true;
  });
  if (!granted) return "already";
  // The card for the payments page. The invoice comes a few seconds later; the job loop picks it up (lib/invoices.ts).
  await noteDocuments(p.id).catch((e) => console.warn(`[payments] documents of ${p.id}:`, (e as Error).message));
  await sendReceipt(p.id, send);
  return "granted";
}

export async function paymentFailed(s: Stripe.Checkout.Session) {
  const p = await purchaseOfSession(s);
  if (p) await prisma.purchase.updateMany({ where: { id: p.id, status: { in: ["CREATED", "PROCESSING"] } }, data: { status: "FAILED" } });
}

async function purchaseOfPayment(metaId: string | undefined, pi: string | null) {
  const p = metaId ? await prisma.purchase.findUnique({ where: { id: metaId } }) : pi ? await prisma.purchase.findUnique({ where: { paymentIntentId: pi } }) : null;
  return p && p.mode === stripeMode() ? p : null;
}

/** charge.refunded fires for partial refunds too, and `amount_refunded` is the running total, so old deliveries change nothing. */
export async function paymentRefunded(charge: Stripe.Charge) {
  if (charge.metadata?.app !== APP_TAG) return;
  const found = await purchaseOfPayment(charge.metadata.purchaseId, paymentIntentId(charge.payment_intent));
  if (!found) return;
  await prisma.$transaction(async (tx) => {
    await tx.$executeRaw`SELECT id FROM "Purchase" WHERE id = ${found.id} FOR UPDATE`;
    const p = await tx.purchase.findUniqueOrThrow({ where: { id: found.id } });
    if (charge.amount_refunded <= p.refundedCents) return;
    const full = charge.amount_refunded >= p.priceCents;
    if (p.status !== "PAID") {
      // Refunded before the credits were added: they never will be.
      await tx.purchase.update({ where: { id: p.id }, data: { refundedCents: charge.amount_refunded, status: full ? "REFUNDED" : p.status } });
      return;
    }
    const total = p.paidCredits + p.bonusCredits;
    const target = full ? total : Math.ceil((total * charge.amount_refunded) / p.priceCents);
    const take = Math.max(0, target - p.removedCredits);
    if (p.userId && take) await removePurchaseCreditsTx(tx, p.userId, p.id, take, `refund ${money(charge.amount_refunded)}`);
    await tx.purchase.update({
      where: { id: p.id },
      data: { refundedCents: charge.amount_refunded, removedCredits: Math.max(p.removedCredits, target), status: full ? "REFUNDED" : "PAID" },
    });
  });
  // The invoice gets a credit note for the refund. A failure here must not make Stripe send the event again and again:
  // the job loop tries again, and staff hear about a refund it cannot document.
  await syncCreditNotes(found.id).catch((e) => console.error(`[payments] credit note for ${found.id}:`, (e as Error).message));
}

/**
 * A refund from the panel: Stripe returns the money, then the same code as the webhook takes back what is left of the
 * credits (only of this purchase) and issues the credit note. Terms §11: unused purchased credits are refunded at the price paid.
 */
export async function refundPurchase(actor: Actor, a: { id: string; cents: number; note: string }) {
  const note = a.note.trim().slice(0, 500);
  if (!note) throw new OpError("Add a note: why the refund, for example the date of the request.");
  const p = await prisma.purchase.findUnique({ where: { id: a.id } });
  if (!p) throw new OpError("That payment does not exist.", 404);
  if (p.mode !== stripeMode()) throw new OpError(`This is a ${p.mode} payment and the app runs in ${stripeMode()} mode.`, 409);
  if (p.status !== "PAID" || !p.paymentIntentId) throw new OpError("Only a paid payment can be refunded.", 409);
  const left = p.priceCents - p.refundedCents;
  if (!Number.isInteger(a.cents) || a.cents < 1 || a.cents > left) throw new OpError(`Refund from $0.01 to ${money(left)}.`);
  const stripe = getStripe();
  if (!stripe) throw new OpError("Stripe is not set up.", 503);
  let refund: Stripe.Refund;
  try {
    refund = await stripe.refunds.create(
      { payment_intent: p.paymentIntentId, amount: a.cents, reason: "requested_by_customer", metadata: { app: APP_TAG, purchaseId: p.id } },
      { idempotencyKey: `refund-${p.id}-${p.refundedCents}-${a.cents}` },
    );
  } catch (e) {
    throw new OpError(`Stripe refused the refund: ${(e as Error).message}`, 502);
  }
  await adminLog(actor, "payments.refund", p.id, { cents: a.cents, refund: refund.id, status: refund.status ?? null }, { reason: note });
  const chargeId = typeof refund.charge === "string" ? refund.charge : refund.charge?.id;
  if (chargeId) await paymentRefunded(await stripe.charges.retrieve(chargeId));
  return { refund: refund.id, status: refund.status, cents: a.cents };
}

/** Terms §9: the money is gone while the bank decides, so what is left of this purchase comes off the balance and purchases pause. */
export async function paymentDisputed(dispute: Stripe.Dispute) {
  const p = await purchaseOfPayment(undefined, paymentIntentId(dispute.payment_intent));
  if (!p) return;
  const first = await prisma.$transaction(async (tx) => {
    const won = await tx.purchase.updateMany({ where: { id: p.id, disputedAt: null }, data: { disputedAt: new Date() } });
    if (won.count !== 1) return false;
    const total = p.paidCredits + p.bonusCredits;
    if (p.status === "PAID" && p.userId && total > p.removedCredits) {
      await removePurchaseCreditsTx(tx, p.userId, p.id, total - p.removedCredits, "disputed payment");
      await tx.purchase.update({ where: { id: p.id }, data: { removedCredits: total } });
    }
    return true;
  });
  if (first) await alertStaff("disputed payment", `Purchase ${p.id} (${money(p.priceCents)}), dispute ${dispute.id}, reason ${dispute.reason}. Answer it in Stripe. If the dispute is won, give the credits back and clear the pause in Admin → Payments.`);
}

export async function handleStripeEvent(event: Stripe.Event) {
  if (event.livemode !== (stripeMode() === "live")) return;
  switch (event.type) {
    case "checkout.session.completed":
    case "checkout.session.async_payment_succeeded":
      await fulfillSession(event.data.object);
      break;
    case "checkout.session.async_payment_failed":
      await paymentFailed(event.data.object);
      break;
    case "charge.refunded":
      await paymentRefunded(event.data.object);
      break;
    case "charge.dispute.created":
      await paymentDisputed(event.data.object);
      break;
  }
}

/** Terms §10: the confirmation repeats the withdrawal statement. Counts as sent only after the email went out. */
export async function sendReceipt(purchaseId: string, send: typeof sendMail = sendMail): Promise<boolean> {
  const p = await prisma.purchase.findUnique({ where: { id: purchaseId }, include: { user: { select: { email: true } } } });
  if (!p?.user?.email || !p.paidAt || !p.creditsExpireAt || p.receiptSentAt || p.status !== "PAID") return false;
  const email = purchaseEmail({
    test: p.mode === "test",
    paidCredits: p.paidCredits,
    bonusCredits: p.bonusCredits,
    priceCents: p.priceCents,
    taxCents: p.taxCents,
    paidAt: p.paidAt,
    creditsExpireAt: p.creditsExpireAt,
    invoiceWanted: p.invoiceWanted,
    withdrawalAckAt: p.withdrawalAckAt,
    withdrawalText: p.withdrawalText,
    termsVersion: p.termsVersion,
    app: appUrl(),
  });
  const ok = await send(mailOf(p.user.email, render(email)));
  if (ok) await prisma.purchase.update({ where: { id: p.id }, data: { receiptSentAt: new Date() } });
  return ok;
}

/** Daily: confirmations that did not go out when the payment came in. */
export async function sendPendingReceipts(now = new Date(), send: typeof sendMail = sendMail): Promise<number> {
  const rows = await prisma.purchase.findMany({ where: { status: "PAID", receiptSentAt: null, paidAt: { gt: new Date(now.getTime() - 7 * DAY) } }, select: { id: true } });
  let sent = 0;
  for (const r of rows) if (await sendReceipt(r.id, send)) sent++;
  return sent;
}
