"use client";

import Link from "next/link";
import { Header } from "@/components/Header";
import { Crumbs } from "@/components/Crumbs";
import { useGenerations } from "@/components/useGenerations";
import { AppFooter } from "@/components/AppFooter";
import { COMPANY } from "@/lib/legal";
import { HOME_TAB } from "@/lib/home";

// Payments: every top-up with its invoice, receipt and credit notes. The documents come from Stripe through our server
// (/payments/:id/invoice …), so only the buyer can open them and the links never expire.

export type PaymentStatus = "paid" | "refunded" | "partly-refunded" | "processing" | "failed";

export interface PaymentRow {
  id: string;
  date: string;
  at: string;
  credits: number;
  bonus: number;
  amount: string;
  vat: string | null;
  reverseCharge: boolean;
  status: PaymentStatus;
  refunded: string | null;
  test: boolean;
  paidWith: string | null;
  validUntil: string | null;
  /** null: no invoice for this payment (paid before invoices, or not paid). number null: Stripe is still issuing it. */
  invoice: { number: string | null } | null;
  receipt: boolean;
  creditNotes: { id: string; number: string; amount: string }[];
  business: string | null;
}

const NOTICE = {
  missing: "That document is not ready yet. Stripe issues the invoice about a minute after the payment, so try again shortly.",
  error: "We could not get that document from Stripe just now. Please try again in a minute.",
  busy: "Too many downloads in a short time. Please try again in a few minutes.",
};

function statusOf(p: PaymentRow): { label: string; tone: string } {
  switch (p.status) {
    case "paid":
      return { label: "Paid", tone: "border-accent/40 text-accent" };
    case "partly-refunded":
      return { label: `Paid, ${p.refunded} refunded`, tone: "border-accent/40 text-accent" };
    case "refunded":
      return { label: "Refunded", tone: "border-line-strong text-muted" };
    case "processing":
      return { label: "Waiting for your bank", tone: "border-line-strong text-muted" };
    default:
      return { label: "Failed, not charged", tone: "border-danger/50 text-danger" };
  }
}

function DocLink({ href, children, label }: { href: string; children: React.ReactNode; label: string }) {
  return (
    <a href={href} aria-label={label} className="btn-ghost inline-flex min-h-9 items-center gap-1.5 whitespace-nowrap px-3 py-1.5 text-[13px]">
      <svg width="14" height="14" viewBox="0 0 20 20" fill="none" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
        <path d="M10 3.5v9M6 9l4 4 4-4M4 16.5h12" />
      </svg>
      {children}
    </a>
  );
}

export function PaymentsPage({ payments, notice }: { payments: PaymentRow[]; notice: keyof typeof NOTICE | null }) {
  const { me } = useGenerations();
  return (
    <>
      <Header me={me} onBuy={() => {}} />
      <main className="mx-auto max-w-[1040px] px-4 pb-24 pt-5 sm:px-6">
        <Crumbs items={[HOME_TAB, { label: "Payments" }]} />

        {notice && (
          <p role="status" className="mt-4 rounded-2xl border border-line bg-panel p-4 text-sm text-muted">
            {NOTICE[notice]}
          </p>
        )}

        <div className="mt-4 flex flex-wrap items-end justify-between gap-4">
          <div className="min-w-0">
            <h1 className="page-title">Payments</h1>
            <p className="mt-2 max-w-xl text-muted">Every top-up, with an invoice and a receipt you can download.</p>
          </div>
          <Link href="/credits" className="btn-primary flex min-h-10 items-center px-4 text-sm">
            Buy credits
          </Link>
        </div>

        {payments.length === 0 ? (
          <div className="mt-8 rounded-3xl border border-line bg-panel p-8 text-center">
            <p className="font-semibold">No payments yet</p>
            <p className="mx-auto mt-1 max-w-md text-sm text-muted">When you buy credits, the payment shows up here with its invoice and receipt.</p>
          </div>
        ) : (
          <div className="mt-8 rounded-3xl border border-line bg-panel">
            <div
              aria-hidden="true"
              className="hidden grid-cols-[140px_minmax(0,1fr)_150px_minmax(0,190px)_210px] gap-4 border-b border-line px-6 py-3 text-xs font-medium uppercase tracking-wide text-faint md:grid"
            >
              <span>Date</span>
              <span>What</span>
              <span>Amount</span>
              <span>Status</span>
              <span className="text-right">Documents</span>
            </div>
            <ul>
              {payments.map((p, i) => {
                const s = statusOf(p);
                return (
                  <li
                    key={p.id}
                    data-payment={p.id}
                    className={`grid gap-x-4 gap-y-3 px-5 py-5 sm:px-6 md:grid-cols-[140px_minmax(0,1fr)_150px_minmax(0,190px)_210px] md:items-start ${i ? "border-t border-line" : ""}`}
                  >
                    <div className="flex items-baseline justify-between gap-3 md:block">
                      <time dateTime={p.at} title={`${p.at.slice(0, 16).replace("T", " ")} UTC`} className="text-sm font-medium tabular-nums">
                        {p.date}
                      </time>
                      {p.test && <span className="rounded-full border border-danger/50 px-2 py-0.5 text-[11px] text-danger md:mt-1.5 md:inline-block">Test</span>}
                    </div>
                    <div className="min-w-0">
                      <p className="font-medium tabular-nums">{p.credits.toLocaleString("en-US")} credits</p>
                      <p className="mt-0.5 text-sm text-muted">
                        {p.bonus > 0 && `incl. ${p.bonus.toLocaleString("en-US")} bonus`}
                        {p.bonus > 0 && p.validUntil && ", "}
                        {p.validUntil && `valid until ${p.validUntil}`}
                      </p>
                      {p.business && <p className="mt-0.5 break-words text-sm text-muted">{p.business}</p>}
                    </div>
                    <div>
                      <p className="font-medium tabular-nums">{p.amount}</p>
                      <p className="mt-0.5 text-sm text-muted">{p.reverseCharge ? "no VAT, reverse charge" : p.vat ? `incl. ${p.vat} VAT` : "no VAT"}</p>
                    </div>
                    <div className="min-w-0">
                      <span className={`inline-block rounded-full border px-2.5 py-0.5 text-[13px] ${s.tone}`}>{s.label}</span>
                      {p.paidWith && <p className="mt-1.5 text-sm text-muted">{p.paidWith}</p>}
                    </div>
                    <div className="flex flex-wrap gap-2 md:justify-end">
                      {p.invoice && (
                        <DocLink href={`/payments/${p.id}/invoice`} label={`Invoice${p.invoice.number ? ` ${p.invoice.number}` : ""}, PDF`}>
                          Invoice
                        </DocLink>
                      )}
                      {p.receipt && (
                        <DocLink href={`/payments/${p.id}/receipt`} label="Receipt, PDF">
                          Receipt
                        </DocLink>
                      )}
                      {p.creditNotes.map((n) => (
                        <DocLink key={n.id} href={`/payments/${p.id}/credit-notes/${n.id}`} label={`Credit note ${n.number}, ${n.amount}, PDF`}>
                          Credit note {n.amount}
                        </DocLink>
                      ))}
                      {!p.invoice && !p.receipt && <span className="text-sm text-faint">–</span>}
                      {p.invoice?.number && <p className="w-full text-xs text-faint md:text-right">Invoice {p.invoice.number}</p>}
                      {p.invoice && !p.invoice.number && <p className="w-full text-xs text-faint md:text-right">Invoice being issued</p>}
                      {!p.invoice && p.receipt && <p className="w-full text-xs text-faint md:text-right">Paid before invoices were issued</p>}
                    </div>
                  </li>
                );
              })}
            </ul>
          </div>
        )}

        <section className="mt-10 grid gap-3 sm:grid-cols-2">
          <div className="rounded-2xl border border-line bg-panel p-5">
            <p className="font-medium">Buying for a company?</p>
            <p className="mt-1 text-sm text-muted">
              On the checkout page, tick “I’m purchasing as a business” and enter the company’s name and VAT number. They go on the invoice. With a valid EU VAT number, no VAT is charged
              (reverse charge).
            </p>
          </div>
          <div className="rounded-2xl border border-line bg-panel p-5">
            <p className="font-medium">Something wrong on an invoice?</p>
            <p className="mt-1 text-sm text-muted">
              Write to{" "}
              <a href={`mailto:${COMPANY.email}`} className="text-ink underline decoration-line-strong underline-offset-2 hover:text-accent">
                {COMPANY.email}
              </a>{" "}
              from your account’s email address. Invoices are issued by {COMPANY.name}, Malta, VAT number {COMPANY.vat}.
            </p>
          </div>
        </section>
      </main>
      <AppFooter />
    </>
  );
}
