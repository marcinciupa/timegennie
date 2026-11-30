import { redirect } from "next/navigation";
import { currentUserId } from "@/lib/auth";
import { longDate } from "@/lib/credits";
import { paidWithLabel, paymentStatus, shownToBuyer } from "@/lib/invoices";
import { prisma } from "@/lib/prisma";
import { PaymentsPage, type PaymentRow } from "./PaymentsPage";

export const metadata = { title: "Payments | TimeGennie" };
export const dynamic = "force-dynamic";

const money = (cents: number) => `$${(cents / 100).toLocaleString("en-US", { minimumFractionDigits: 2, maximumFractionDigits: 2 })}`;
const TAX_ID: Record<string, string> = { eu_vat: "VAT", gb_vat: "VAT", ch_vat: "VAT", no_vat: "VAT", pl_nip: "NIP" };

// Every top-up of the signed-in account, with its invoice, receipt and credit notes (#T1461).
export default async function Page({ searchParams }: { searchParams: Promise<{ doc?: string }> }) {
  const userId = await currentUserId();
  if (!userId) redirect("/login?callbackUrl=%2Fpayments");
  const q = await searchParams;
  const rows = await prisma.purchase.findMany({
    where: shownToBuyer(userId),
    orderBy: { createdAt: "desc" },
    take: 200,
    include: { creditNotes: { orderBy: { createdAt: "asc" } } },
  });
  const payments: PaymentRow[] = rows.map((p) => {
    const status = paymentStatus(p);
    const settled = status === "paid" || status === "partly-refunded" || status === "refunded";
    return {
      id: p.id,
      date: longDate(p.paidAt ?? p.createdAt),
      at: (p.paidAt ?? p.createdAt).toISOString(),
      credits: p.paidCredits + p.bonusCredits,
      bonus: p.bonusCredits,
      amount: money(p.priceCents),
      vat: p.taxCents ? money(p.taxCents) : null,
      reverseCharge: p.taxExempt === "reverse",
      status,
      refunded: p.refundedCents > 0 ? money(p.refundedCents) : null,
      test: p.mode === "test",
      paidWith: paidWithLabel(p),
      validUntil: settled && p.creditsExpireAt ? longDate(p.creditsExpireAt) : null,
      invoice: settled ? (p.invoiceWanted || p.invoiceId ? { number: p.invoiceNumber } : null) : null,
      receipt: settled && Boolean(p.chargeId || p.paymentIntentId),
      creditNotes: p.creditNotes.map((n) => ({ id: n.id, number: n.number, amount: money(n.amountCents) })),
      business: p.businessName || p.taxId ? [p.businessName, p.taxId ? `${TAX_ID[p.taxIdType ?? ""] ?? "Tax ID"} ${p.taxId}` : null].filter(Boolean).join(", ") : null,
    };
  });
  const notice = q.doc === "missing" || q.doc === "error" || q.doc === "busy" ? q.doc : null;
  return <PaymentsPage payments={payments} notice={notice} />;
}
