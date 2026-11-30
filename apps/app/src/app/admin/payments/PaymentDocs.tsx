import type { Purchase, PurchaseCreditNote } from "@prisma/client";
import { paidWithLabel } from "@/lib/invoices";
import { Country } from "../ui";

// A purchase's documents in the panel: the same downloads the buyer has (/payments/:id/…), which let admins in too.
const link = "text-ink underline decoration-line-strong underline-offset-4 hover:decoration-accent";

export function PaymentDocs({ p }: { p: Purchase & { creditNotes: PurchaseCreditNote[] } }) {
  const settled = p.status === "PAID" || p.status === "REFUNDED";
  if (!settled) return <span className="text-faint">–</span>;
  return (
    <span className="flex flex-col gap-0.5 text-[13px]">
      {p.invoiceWanted || p.invoiceId ? (
        <a href={`/payments/${p.id}/invoice`} className={link}>
          {p.invoiceNumber ?? "Invoice (being issued)"}
        </a>
      ) : (
        <span className="text-faint" title="Paid before invoices were issued">
          No invoice
        </span>
      )}
      {p.paymentIntentId && (
        <a href={`/payments/${p.id}/receipt`} className={link}>
          Receipt
        </a>
      )}
      {p.creditNotes.map((n) => (
        <a key={n.id} href={`/payments/${p.id}/credit-notes/${n.id}`} className={link}>
          {n.number}
        </a>
      ))}
      {p.invoiceId && p.refundedCents > p.creditedCents && <span className="text-[#f5c16c]">Credit note pending</span>}
    </span>
  );
}

/** "Visa •••• 4242", the buyer's company and VAT number, and the country. */
export function PaidWith({ p }: { p: Purchase }) {
  const how = paidWithLabel(p);
  return (
    <span className="flex flex-col gap-0.5 text-[13px] text-muted">
      <span>
        {how}
        {how && p.country && ", "}
        {p.country ? <Country code={p.country} /> : !how && "–"}
      </span>
      {(p.businessName || p.taxId) && (
        <span className="max-w-[220px] truncate" title={[p.businessName, p.taxId].filter(Boolean).join(", ")}>
          {[p.businessName, p.taxId].filter(Boolean).join(", ")}
          {p.taxExempt === "reverse" && ", reverse charge"}
        </span>
      )}
    </span>
  );
}
