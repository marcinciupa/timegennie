import { revalidatePath } from "next/cache";
import { adminLog, panelActor, requireAdmin } from "@/lib/admin";
import { unusedPurchased } from "@/lib/credits";
import { prisma } from "@/lib/prisma";
import { invoicesOn, stripeMode, webhookSecret } from "@/lib/stripe";
import { refundPayment } from "../actions";
import { CodeField, Figures, Flash, PageHeader, Panel, Table, UserLink, ago, dangerButton, input, num, usd } from "../ui";
import { PaidWith, PaymentDocs } from "./PaymentDocs";

const LABEL: Record<string, string> = { CREATED: "Not finished", PROCESSING: "Waiting for bank", PAID: "Paid", FAILED: "Failed", REFUNDED: "Refunded" };

async function clearDispute(form: FormData) {
  "use server";
  const admin = await panelActor();
  if (!admin) return;
  const id = String(form.get("id"));
  await prisma.purchase.updateMany({ where: { id, disputedAt: { not: null }, disputeClearedAt: null }, data: { disputeClearedAt: new Date() } });
  await adminLog(admin, "payments.clear-dispute", id);
  revalidatePath("/admin/payments");
}

export default async function Payments({ searchParams }: { searchParams: Promise<{ msg?: string; err?: string }> }) {
  const admin = await requireAdmin();
  const { msg, err } = await searchParams;
  const mode = stripeMode();
  const [rows, total] = await Promise.all([
    prisma.purchase.findMany({
      where: { OR: [{ status: { not: "CREATED" } }, { createdAt: { gt: new Date(Date.now() - 86_400_000) } }] },
      orderBy: { createdAt: "desc" },
      take: 100,
      include: { user: { select: { id: true, email: true } }, creditNotes: { orderBy: { createdAt: "asc" } } },
    }),
    prisma.purchase.aggregate({ where: { mode, status: { in: ["PAID", "REFUNDED"] } }, _sum: { priceCents: true, refundedCents: true, taxCents: true }, _count: true }),
  ]);
  const paid = total._sum.priceCents ?? 0;
  const refunded = total._sum.refundedCents ?? 0;
  const secret = Boolean(webhookSecret());
  // Terms §11: what a refund of unused purchased credits comes to, per account (1 purchased credit = 1 cent paid).
  const refundable = rows.filter((r) => r.status === "PAID" && r.mode === mode && r.userId && r.priceCents > r.refundedCents);
  const lots = refundable.length ? await prisma.creditLot.findMany({ where: { userId: { in: [...new Set(refundable.map((r) => r.userId!))] } } }) : [];
  const unused = (userId: string) => unusedPurchased(lots.filter((l) => l.userId === userId));
  return (
    <>
      <PageHeader
        title="Payments"
        description="Top-ups through Stripe Checkout, in the mode the app runs in. A refund, here or in the Stripe Dashboard, takes back what is left of that purchase's credits and adds a credit note to its invoice."
      />
      <Flash msg={msg} err={err} />
      <Figures
        items={[
          { label: "Top-ups", value: num(total._count) },
          { label: "Paid", value: usd(paid / 100), hint: `${usd((total._sum.taxCents ?? 0) / 100)} VAT included` },
          { label: "Refunded", value: usd(refunded / 100) },
          mode === "live"
            ? { label: "Checkout", value: "Live", hint: secret ? "open to everyone" : "webhook secret missing", tone: secret ? undefined : "warn" }
            : { label: "Checkout", value: "Test mode", hint: secret ? "admins only, test cards" : "admins only, webhook secret missing", tone: "warn" },
        ]}
      />
      {!invoicesOn() && <p className="mt-3 text-sm text-[#f5c16c]">Invoices are off (STRIPE_INVOICES=false): new payments get only Stripe&apos;s receipt.</p>}
      <Panel title="Latest purchases" className="mt-4" flush>
        <Table
          head={["Account", { label: "Amount", align: "right" }, { label: "Credits", align: "right" }, "Status", "Paid with", "Documents", { label: "When", align: "right" }]}
          empty={rows.length ? undefined : <span>No payments yet.</span>}
        >
          {rows.map((r) => {
            const left = r.priceCents - r.refundedCents;
            const canRefund = r.status === "PAID" && r.mode === mode && left > 0 && !!r.paymentIntentId;
            const owed = r.userId ? unused(r.userId) : 0;
            return (
              <tr key={r.id} data-purchase={r.id}>
                <td className="max-w-[240px]">{r.user ? <UserLink id={r.user.id} email={r.user.email} /> : <span className="text-muted">Deleted account</span>}</td>
                <td className="text-right tabular-nums">
                  {usd(r.priceCents / 100)}
                  {r.taxCents ? <span className="block text-[12px] text-faint">{usd(r.taxCents / 100)} VAT</span> : null}
                </td>
                <td className="text-right tabular-nums">{num(r.paidCredits + r.bonusCredits)}</td>
                <td className="text-muted">
                  {LABEL[r.status] ?? r.status}
                  {r.mode === "test" && " (test)"}
                  {r.refundedCents > 0 && r.status !== "REFUNDED" && `, ${usd(r.refundedCents / 100)} refunded`}
                  {r.disputedAt && !r.disputeClearedAt && (
                    <form action={clearDispute} className="mt-1">
                      <input type="hidden" name="id" value={r.id} />
                      <span className="text-danger">Disputed, purchases paused. </span>
                      <button className="text-ink underline decoration-line-strong underline-offset-4 hover:decoration-accent">Allow purchases again</button>
                    </form>
                  )}
                  {r.disputeClearedAt && ", dispute cleared"}
                  {canRefund && (
                    <details className="mt-1.5">
                      <summary className="cursor-pointer text-[13px] text-ink underline decoration-line-strong underline-offset-4 hover:decoration-accent">Refund…</summary>
                      <form action={refundPayment} className="mt-2 flex w-[260px] flex-col gap-2 rounded-xl border border-line bg-bg/60 p-3">
                        <input type="hidden" name="id" value={r.id} />
                        <label className="text-[13px] text-muted">
                          Amount in dollars, up to {usd(left / 100)}
                          <input name="usd" defaultValue={(left / 100).toFixed(2)} inputMode="decimal" required className={`${input} mt-1 w-full`} />
                        </label>
                        <span className="text-[12px] text-faint">
                          Unused purchased credits on the account: {num(owed)} ({usd(owed / 100)}).
                        </span>
                        <input name="note" required placeholder="Why, e.g. request of 10 Nov" className={input} />
                        <CodeField needed={admin.enrolled && !admin.recent} />
                        <button className={dangerButton}>Refund through Stripe</button>
                      </form>
                    </details>
                  )}
                </td>
                <td>
                  <PaidWith p={r} />
                </td>
                <td>
                  <PaymentDocs p={r} />
                </td>
                <td className="whitespace-nowrap text-right text-muted">{ago(r.createdAt)}</td>
              </tr>
            );
          })}
        </Table>
      </Panel>
    </>
  );
}
