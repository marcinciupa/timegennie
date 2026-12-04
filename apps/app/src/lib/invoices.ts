import "server-only";
import type { Prisma, Purchase } from "@prisma/client";
import type Stripe from "stripe";
import { paymentsAlertEmail } from "./email/kinds";
import { render } from "./email/render";
import { COMPANY } from "./legal";
import { mailOf, sendMail } from "./mail";
import { prisma } from "./prisma";
import { APP_TAG, getStripe, invoicesOn, stripeMode, type StripeMode } from "./stripe";

// Invoices, receipts and credit notes for credit purchases (#T1461).
// Stripe issues the invoice itself (Checkout invoice_creation) a few seconds AFTER the payment, so the session that
// completes has no invoice yet: this file finds it, notes how the buyer paid, issues a credit note for every refund,
// and fetches the PDFs when someone downloads one. The links Stripe gives out are signed and some expire after
// 30 days, so they are never stored or handed out: the server asks Stripe for a fresh one each time.

const MIN = 60_000;
const DAY = 86_400_000;
const ROUND_EVERY_MS = MIN;
const LOOK_AGAIN_MS = MIN; // between two looks at one purchase
const DOCS_FOR_MS = 7 * DAY; // how long a missing invoice or card is looked for
const LATE_INVOICE_MS = 60 * MIN; // staff hear about an invoice still missing after this
const PER_ROUND = 10;
const MAX_PDF = 10 * 1024 * 1024;

const money = (cents: number) => `$${(cents / 100).toFixed(2)}`;
const idOf = (v: string | { id: string } | null | undefined) => (typeof v === "string" ? v : (v?.id ?? null));
const modeOf = (p: Pick<Purchase, "mode">) => (p.mode === "live" ? "live" : "test") as StripeMode;

// Staff hear about a document problem once a day per thing, by email like the other payment alerts.
const alerted = new Map<string, number>();
async function alertOnce(key: string, subject: string, text: string) {
  const last = alerted.get(key);
  if (last && Date.now() - last < DAY) return;
  alerted.set(key, Date.now());
  console.error(`[invoices] ${subject}: ${text}`);
  const app = (process.env.NEXTAUTH_URL || "https://app.timegennie.app").replace(/\/$/, "");
  await sendMail(mailOf(COMPANY.email, render(paymentsAlertEmail({ subject, text, app })))).catch(() => false);
}

/** Our VAT number as Stripe knows it (an account tax ID), so it is on every invoice. Read once an hour. */
let taxIds: { at: number; mode: StripeMode; ids: string[] } | undefined;
async function accountTaxIds(stripe: Stripe): Promise<string[]> {
  const mode = stripeMode();
  if (taxIds && taxIds.mode === mode && Date.now() - taxIds.at < 60 * MIN) return taxIds.ids;
  try {
    const list = await stripe.taxIds.list({ limit: 20 });
    const ids = list.data.filter((t) => t.value.replace(/\s/g, "").toUpperCase() === COMPANY.vat).map((t) => t.id);
    taxIds = { at: Date.now(), mode, ids };
    if (!ids.length)
      await alertOnce(
        "no-tax-id",
        "invoices without our VAT number",
        `Stripe (${mode} mode) has no account tax ID ${COMPANY.vat}, so invoices go out without it. Add it in the Stripe Dashboard (Settings → Business → Tax details) or through the API (POST /v1/tax_ids, type eu_vat).`,
      );
  } catch (e) {
    console.error("[invoices] account tax IDs:", (e as Error).message);
    taxIds = { at: Date.now() - 55 * MIN, mode, ids: taxIds?.ids ?? [] }; // asks again in 5 minutes
  }
  return taxIds.ids;
}

/** What Checkout gets so that Stripe issues an invoice once the payment has gone through. */
export async function invoiceCreation(stripe: Stripe, metadata: Record<string, string>): Promise<Stripe.Checkout.SessionCreateParams.InvoiceCreation | undefined> {
  if (!invoicesOn()) return undefined;
  const ids = await accountTaxIds(stripe);
  return {
    enabled: true,
    invoice_data: {
      description: "TimeGennie credits, valid for 12 months from the date of payment.",
      metadata,
      ...(ids.length ? { account_tax_ids: ids } : {}),
      // Stripe prints "Amount due" on every invoice; the invoice only exists after the payment went through.
      custom_fields: [{ name: "Payment", value: "Paid in full at checkout" }],
      rendering_options: { amount_tax_display: "include_inclusive_tax" },
      footer: `${COMPANY.name}, ${COMPANY.address}. Registered in Malta, company number ${COMPANY.registration}. VAT number ${COMPANY.vat}. Questions: ${COMPANY.email}`,
    },
  };
}

/** How the buyer paid, as the charge says: card brand and last four digits, or the way to pay. */
function paidWith(ch: Stripe.Charge) {
  const d = ch.payment_method_details;
  return { chargeId: ch.id, payMethod: d?.type ?? null, cardBrand: d?.card?.brand ?? null, cardLast4: d?.card?.last4 ?? null };
}

const settled = (p: Pick<Purchase, "status">) => p.status === "PAID" || p.status === "REFUNDED";

/** Fills in what Stripe knows after the payment: the charge (receipt, card) and the invoice with its number. Safe to call again. */
export async function noteDocuments(purchaseId: string): Promise<Purchase | null> {
  const p = await prisma.purchase.findUnique({ where: { id: purchaseId } });
  if (!p || !settled(p)) return p;
  const stripe = getStripe(modeOf(p));
  if (!stripe) return p;
  const data: Partial<Purchase> = { docsCheckedAt: new Date() };
  if (!p.chargeId && p.paymentIntentId) {
    const pi = await stripe.paymentIntents.retrieve(p.paymentIntentId, { expand: ["latest_charge"] });
    if (pi.latest_charge && typeof pi.latest_charge === "object") Object.assign(data, paidWith(pi.latest_charge));
  }
  let invoiceId = p.invoiceId;
  if (p.invoiceWanted && !invoiceId && p.stripeSessionId) {
    const s = await stripe.checkout.sessions.retrieve(p.stripeSessionId);
    invoiceId = idOf(s.invoice);
  }
  if (invoiceId && (!p.invoiceNumber || invoiceId !== p.invoiceId)) {
    const inv = await stripe.invoices.retrieve(invoiceId);
    // Only an invoice made for this purchase (Checkout copies our metadata onto it) goes on the row.
    if (inv.metadata?.purchaseId === p.id) Object.assign(data, { invoiceId, invoiceNumber: inv.number ?? null });
  }
  return prisma.purchase.update({ where: { id: p.id }, data });
}

/**
 * One credit note per refund, so the invoice and the money agree (EU VAT: a refund corrects the invoice, it doesn't replace it).
 * Refunds come from the panel, from Stripe's Dashboard or from a credit note issued in the Dashboard; every credit note
 * of the invoice is copied here, whoever issued it, and the ones missing are issued with the refund linked.
 */
export async function syncCreditNotes(purchaseId: string): Promise<void> {
  let p = await prisma.purchase.findUnique({ where: { id: purchaseId } });
  const pi = p?.paymentIntentId;
  if (!p || !pi) return;
  if (!p.invoiceId && p.invoiceWanted) p = (await noteDocuments(p.id)) ?? p;
  const stripe = getStripe(modeOf(p));
  if (!p.invoiceId || !stripe) return;
  const invoice = await stripe.invoices.retrieve(p.invoiceId);
  if (invoice.status !== "paid") return; // a refund can only be documented against a paid invoice
  const line = invoice.lines.data[0];
  const notes = (await stripe.creditNotes.list({ invoice: p.invoiceId, limit: 100 })).data;
  const linked = new Set(notes.flatMap((n) => n.refunds.map((r) => idOf(r.refund))));
  const refunds = (await stripe.refunds.list({ payment_intent: pi, limit: 100 })).data;
  for (const r of refunds) {
    if (linked.has(r.id) || (r.status !== "succeeded" && r.status !== "pending")) continue;
    try {
      const cn = await stripe.creditNotes.create(
        {
          invoice: p.invoiceId,
          // By the invoice line, so the VAT inside the refund is corrected too (a bare amount leaves the VAT as it was).
          lines: [{ type: "invoice_line_item", invoice_line_item: line.id, amount: r.amount }],
          refunds: [{ refund: r.id, amount_refunded: r.amount }],
          email_type: "none",
          memo: "Refund of your payment.",
          metadata: { app: APP_TAG, purchaseId: p.id },
        },
        { idempotencyKey: `credit-note-${r.id}` },
      );
      notes.push(cn);
    } catch (e) {
      await alertOnce(
        `cn-${r.id}`,
        "credit note not issued",
        `Refund ${r.id} (${money(r.amount)}) of purchase ${p.id}, invoice ${p.invoiceNumber ?? p.invoiceId}, has no credit note: ${(e as Error).message}. Issue one in the Stripe Dashboard (Invoices → the invoice → Issue a credit note) and link that refund.`,
      );
    }
  }
  let credited = 0;
  for (const n of notes) {
    if (n.status === "void") continue;
    credited += n.total;
    const tax = (n.total_taxes ?? []).reduce((a, t) => a + t.amount, 0);
    const row = { number: n.number, amountCents: n.total, taxCents: tax, refundId: idOf(n.refunds[0]?.refund) ?? null, createdAt: new Date(n.created * 1000) };
    await prisma.purchaseCreditNote.upsert({ where: { id: n.id }, create: { id: n.id, purchaseId: p.id, ...row }, update: row });
  }
  await prisma.purchase.update({ where: { id: p.id }, data: { creditedCents: credited, docsCheckedAt: new Date() } });
}

/** The job loop, once a minute: documents of fresh payments, and credit notes for refunds that have none yet. */
let lastRound = 0;
let inRound = false;
export async function settlePayments(now = new Date()): Promise<void> {
  if (inRound || Date.now() - lastRound < ROUND_EVERY_MS) return;
  lastRound = Date.now();
  if (!getStripe()) return;
  inRound = true;
  try {
    await paymentsRound(now);
  } finally {
    inRound = false;
  }
}

async function paymentsRound(now: Date) {
  const t = now.getTime();
  const notJustNow = { OR: [{ docsCheckedAt: null }, { docsCheckedAt: { lt: new Date(t - LOOK_AGAIN_MS) } }] };
  const [fresh, refunded] = await Promise.all([
    prisma.purchase.findMany({
      where: { mode: stripeMode(), status: { in: ["PAID", "REFUNDED"] }, paidAt: { gt: new Date(t - DOCS_FOR_MS) }, AND: [notJustNow, { OR: [{ chargeId: null }, { invoiceWanted: true, invoiceNumber: null }] }] },
      orderBy: { paidAt: "asc" },
      take: PER_ROUND,
    }),
    prisma.purchase.findMany({
      where: { mode: stripeMode(), OR: [{ invoiceId: { not: null } }, { invoiceWanted: true }], refundedCents: { gt: prisma.purchase.fields.creditedCents }, AND: [notJustNow] },
      orderBy: { paidAt: "asc" },
      take: PER_ROUND,
    }),
  ]);
  for (const p of fresh) {
    const after = await noteDocuments(p.id).catch((e) => (console.warn(`[invoices] ${p.id}:`, (e as Error).message), null));
    if (after?.invoiceWanted && !after.invoiceNumber && p.paidAt && t - p.paidAt.getTime() > LATE_INVOICE_MS)
      await alertOnce(`late-${p.id}`, "invoice missing", `Purchase ${p.id} (${money(p.priceCents)}) was paid at ${p.paidAt.toISOString()} and Stripe has not issued its invoice yet. Look at the payment in the Stripe Dashboard.`);
  }
  for (const p of refunded) await syncCreditNotes(p.id).catch((e) => console.warn(`[invoices] credit notes ${p.id}:`, (e as Error).message));
}

// ---- Downloads -------------------------------------------------------------------------------------------------

/** A PDF from Stripe, fetched now. Null when the answer is not a PDF. */
async function fetchPdf(url: string | null | undefined): Promise<Buffer | null> {
  if (!url) return null;
  const r = await fetch(url, { redirect: "follow", signal: AbortSignal.timeout(30_000) });
  if (!r.ok || Number(r.headers.get("content-length") ?? 0) > MAX_PDF) return null;
  const buf = Buffer.from(await r.arrayBuffer());
  return buf.length <= MAX_PDF && buf.subarray(0, 5).toString("latin1") === "%PDF-" ? buf : null;
}

export type Download = { pdf: Buffer; name: string } | { url: string } | null;
const fileName = (s: string) => s.replace(/[^A-Za-z0-9 ._-]/g, "-");

export async function invoicePdf(purchaseId: string): Promise<Download> {
  let p = await prisma.purchase.findUnique({ where: { id: purchaseId } });
  if (p && !p.invoiceId) p = await noteDocuments(p.id);
  const stripe = p && getStripe(modeOf(p));
  if (!p?.invoiceId || !stripe) return null;
  const inv = await stripe.invoices.retrieve(p.invoiceId);
  const pdf = await fetchPdf(inv.invoice_pdf);
  return pdf && { pdf, name: fileName(`TimeGennie invoice ${inv.number ?? p.id}.pdf`) };
}

/** The receipt: Stripe's PDF of the payment (date paid, card), or its web page when there is no PDF next to it. */
export async function receiptPdf(purchaseId: string): Promise<Download> {
  let p = await prisma.purchase.findUnique({ where: { id: purchaseId } });
  if (p && !p.chargeId) p = await noteDocuments(p.id);
  const stripe = p && getStripe(modeOf(p));
  if (!p?.chargeId || !stripe) return null;
  const ch = await stripe.charges.retrieve(p.chargeId);
  if (!ch.receipt_url) return null;
  const u = new URL(ch.receipt_url);
  const pdf = await fetchPdf(`${u.origin}${u.pathname.replace(/\/$/, "")}/pdf${u.search}`).catch(() => null);
  return pdf ? { pdf, name: fileName(`TimeGennie receipt ${p.invoiceNumber ?? p.paidAt?.toISOString().slice(0, 10) ?? p.id}.pdf`) } : { url: ch.receipt_url };
}

export async function creditNotePdf(purchaseId: string, creditNoteId: string): Promise<Download> {
  const row = await prisma.purchaseCreditNote.findFirst({ where: { id: creditNoteId, purchaseId }, include: { purchase: { select: { mode: true } } } });
  const stripe = row && getStripe(modeOf(row.purchase));
  if (!row || !stripe) return null;
  const cn = await stripe.creditNotes.retrieve(row.id);
  const pdf = await fetchPdf(cn.pdf);
  return pdf && { pdf, name: fileName(`TimeGennie credit note ${cn.number}.pdf`) };
}

// ---- What a person sees ----------------------------------------------------------------------------------------

const BRAND: Record<string, string> = { amex: "American Express", diners: "Diners Club", discover: "Discover", jcb: "JCB", mastercard: "Mastercard", unionpay: "UnionPay", visa: "Visa", cartes_bancaires: "Cartes Bancaires", eftpos_au: "eftpos", interac: "Interac" };
const METHOD: Record<string, string> = { link: "Link", paypal: "PayPal", revolut_pay: "Revolut Pay", amazon_pay: "Amazon Pay", sepa_debit: "SEPA Direct Debit", bancontact: "Bancontact", ideal: "iDEAL", eps: "EPS", p24: "Przelewy24", blik: "BLIK", klarna: "Klarna", customer_balance: "Bank transfer" };

export function paidWithLabel(p: Pick<Purchase, "cardBrand" | "cardLast4" | "payMethod">): string | null {
  if (p.cardLast4) return `${BRAND[p.cardBrand ?? ""] ?? "Card"} •••• ${p.cardLast4}`;
  if (!p.payMethod) return null;
  return METHOD[p.payMethod] ?? p.payMethod.replace(/_/g, " ").replace(/^./, (c) => c.toUpperCase());
}

export type PaymentStatus = "paid" | "refunded" | "partly-refunded" | "processing" | "failed";
export function paymentStatus(p: Pick<Purchase, "status" | "refundedCents">): PaymentStatus {
  if (p.status === "REFUNDED") return "refunded";
  if (p.status === "PAID") return p.refundedCents > 0 ? "partly-refunded" : "paid";
  if (p.status === "PROCESSING") return "processing";
  return "failed";
}

/** The payments a person sees: paid, refunded, waiting for the bank, and real attempts that failed (not abandoned checkouts). */
export const shownToBuyer = (userId: string): Prisma.PurchaseWhereInput => ({
  userId,
  OR: [{ status: { in: ["PAID", "REFUNDED", "PROCESSING"] } }, { status: "FAILED", paymentIntentId: { not: null } }],
});
