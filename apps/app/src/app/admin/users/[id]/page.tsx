import { requireAdmin } from "@/lib/admin";
import Link from "next/link";
import { notFound } from "next/navigation";
import { unusedPurchased } from "@/lib/credits";
import { prisma } from "@/lib/prisma";
import { formatCode } from "@/lib/promo";
import { EFFECTS } from "@/lib/effects";
import { listConnections } from "@/lib/adminOps";
import { freeImagesPerDay } from "@/lib/allowance";
import { livePricing } from "@/lib/pricing";
import { addUserNote, adjustCredits, clearUserNickname, removeAccount, removeUserNote, revokeUserConnection, setBlocked, setUserFreeImages, signOutUser } from "../../actions";
import { GroundFields } from "../../GroundFields";
import { shownToBuyer } from "@/lib/invoices";
import { PaidWith, PaymentDocs } from "../../payments/PaymentDocs";
import { countriesOf } from "@/lib/geo";
import { Avatar, CodeField, Country, Figures, Flash, GeoCredit, PageHeader, Panel, Status, Table, Thumb, ago, dangerButton, input, jobTone, num, thumbOf, usd, usdCost, when } from "../../ui";

const PAY_LABEL: Record<string, string> = { PROCESSING: "Waiting for bank", PAID: "Paid", FAILED: "Failed", REFUNDED: "Refunded" };
const REASON: Record<string, string> = { EXPIRY: "Expired", PAYMENT_REVERSAL: "Payment refunded", GENERATION: "Created", REFUND: "Refund", PURCHASE: "Top-up", ADMIN: "Admin", PROMO: "Promo code", SIGNUP_BONUS: "Welcome" };

export default async function UserPage({ params, searchParams }: { params: Promise<{ id: string }>; searchParams: Promise<{ msg?: string; err?: string }> }) {
  const admin = await requireAdmin();
  const { id } = await params;
  const { msg, err } = await searchParams;
  const u = await prisma.user.findUnique({ where: { id } });
  if (!u) notFound();
  const [ledger, gens, redemptions, spent, done] = await Promise.all([
    prisma.creditEntry.findMany({ where: { userId: id }, orderBy: { createdAt: "desc" }, take: 30 }),
    prisma.generation.findMany({ where: { userId: id }, orderBy: { createdAt: "desc" }, take: 24 }),
    prisma.promoRedemption.findMany({ where: { userId: id }, orderBy: { createdAt: "desc" }, include: { code: true, campaign: true } }),
    prisma.creditEntry.aggregate({ where: { userId: id, reason: { in: ["GENERATION", "REFUND"] } }, _sum: { amount: true } }),
    prisma.generation.aggregate({ where: { userId: id, status: "DONE" }, _sum: { costUsd: true }, _count: true }),
  ]);
  const used = -(spent._sum.amount ?? 0) || 0; // never "-0"
  const cost = done._sum.costUsd ?? 0;

  const lots = await prisma.creditLot.findMany({ where: { userId: id } });
  const [notes, connections, general, ownLimit, ips, ipTotal, purchases] = await Promise.all([
    prisma.adminNote.findMany({ where: { userId: id }, orderBy: { createdAt: "desc" }, take: 50 }),
    listConnections(id),
    livePricing().then((p) => p.freeImagesPerDay),
    freeImagesPerDay(id),
    prisma.userIp.findMany({ where: { userId: id }, orderBy: { lastSeenAt: "desc" }, take: 20 }),
    prisma.userIp.count({ where: { userId: id } }),
    prisma.purchase.findMany({ where: shownToBuyer(id), orderBy: { createdAt: "desc" }, take: 50, include: { creditNotes: { orderBy: { createdAt: "asc" } } } }),
  ]);
  // Other accounts seen at the same addresses: one person with several accounts, or a shared network (office, mobile carrier).
  const sharedBy = new Map(
    (ips.length ? await prisma.userIp.groupBy({ by: ["ip"], where: { ip: { in: ips.map((x) => x.ip) }, userId: { not: id } }, _count: { _all: true } }) : []).map((r) => [r.ip, r._count._all]),
  );
  const countries = await countriesOf(ips.map((x) => x.ip));
  return (
    <>
      <PageHeader
        back={{ href: "/admin/users", label: "Users" }}
        title={u.email ?? u.id}
        description={
          <span className="inline-flex flex-wrap items-center gap-x-3 gap-y-1">
            <Avatar email={u.email} />
            <span>
              Joined {when(u.createdAt)} UTC from {u.platform}.
            </span>
            {u.nickname && <span title={u.showOnShares ? "Shown on their shared pages" : "Hidden from their shared pages"}>Nickname: {u.nickname}{u.showOnShares ? "" : " (hidden)"}</span>}
            {u.blockedAt && <Status tone="bad">Blocked since {when(u.blockedAt)}</Status>}
          </span>
        }
      />
      <Flash msg={msg} err={err} />

      <Figures
        items={[
          { label: "Balance", value: num(u.credits), hint: `credits, worth ${usd(u.credits / 100)}; ${num(unusedPurchased(lots))} refundable if they ask` },
          { label: "Used", value: num(used), hint: `credits, worth ${usd(used / 100)}` },
          { label: "Finished", value: num(done._count), hint: "generations" },
          { label: "Kept", value: usdCost(used / 100 - cost), hint: `after ${usdCost(cost)} of deAPI cost`, tone: used / 100 - cost < 0 ? "bad" : "plain" },
        ]}
      />

      <div className="mt-4 grid gap-4 xl:grid-cols-[1.4fr_1fr]">
        <Panel title="Add or remove credits">
          <form action={adjustCredits} className={`grid gap-3 sm:items-end ${admin.enrolled && !admin.recent ? "sm:grid-cols-[120px_1fr_auto_auto]" : "sm:grid-cols-[120px_1fr_auto]"}`}>
            <input type="hidden" name="userId" value={u.id} />
            <label className="text-[13px] text-muted">
              Credits
              <input name="amount" type="number" step="1" placeholder="500" required className={`${input} mt-2 block w-full`} />
            </label>
            <label className="text-[13px] text-muted">
              Why (kept in the history)
              <input name="note" placeholder="Apology for a failed render" required className={`${input} mt-2 block w-full`} />
            </label>
            <CodeField needed={admin.enrolled && !admin.recent} hint="Code, for large changes" />
            <button className="btn-primary">Apply</button>
          </form>
          <p className="mt-2 text-xs text-faint">100 credits = $1. A minus removes credits; more than the balance is refused. The user sees “Added by TimeGennie”.</p>
        </Panel>

        <Panel title="Access">
          <p className="text-sm text-muted">
            {u.blockedAt ? "This account cannot use the app, start jobs or redeem codes. Its data stays." : "Blocking stops the app, new jobs and codes for this account. Its data stays."}
          </p>
          <form action={setBlocked} className="mt-4">
            <input type="hidden" name="userId" value={u.id} />
            <input type="hidden" name="block" value={u.blockedAt ? "0" : "1"} />
            {!u.blockedAt && (
              <div className="mb-3">
                <GroundFields />
              </div>
            )}
            <button className={u.blockedAt ? "btn-ghost" : dangerButton}>{u.blockedAt ? "Unblock account" : "Block account and email the owner"}</button>
          </form>
        </Panel>
      </div>

      <div className="mt-4 grid gap-4 xl:grid-cols-[1.4fr_1fr]">
        <Panel title="Notes">
          <form action={addUserNote} className="flex flex-wrap items-end gap-2">
            <input type="hidden" name="userId" value={u.id} />
            <label className="min-w-56 flex-1 text-[13px] text-muted">
              What was agreed with this person (staff only)
              <input name="text" required maxLength={2000} placeholder="Promised a refund after the outage on May 3" className={`${input} mt-2 block w-full`} />
            </label>
            <button className="btn-ghost">Save note</button>
          </form>
          {notes.length > 0 && (
            <ul className="mt-4 divide-y divide-line/60 border-t border-line/60">
              {notes.map((n) => (
                <li key={n.id} className="flex items-start justify-between gap-3 py-3 text-sm">
                  <div className="min-w-0">
                    <p className="whitespace-pre-wrap">{n.text}</p>
                    <p className="mt-1 text-xs text-faint">
                      {n.author}, {ago(n.createdAt)}
                    </p>
                  </div>
                  <form action={removeUserNote}>
                    <input type="hidden" name="userId" value={u.id} />
                    <input type="hidden" name="id" value={n.id} />
                    <button className="text-xs text-muted hover:text-danger">Delete</button>
                  </form>
                </li>
              ))}
            </ul>
          )}
        </Panel>

        <Panel title="Limits and sign-in">
          <form action={setUserFreeImages} className="flex flex-wrap items-end gap-2">
            <input type="hidden" name="userId" value={u.id} />
            <label className="min-w-40 flex-1 text-[13px] text-muted">
              Free images a day ({u.freeImagesPerDay === null ? `general number, ${general}` : `own limit, ${ownLimit}`})
              <input name="perDay" type="number" min={0} max={1000} step={1} defaultValue={u.freeImagesPerDay ?? ""} placeholder={`${general}`} className={`${input} mt-2 block w-full`} />
            </label>
            <button className="btn-ghost">Set</button>
          </form>
          <p className="mt-2 text-xs text-faint">Empty goes back to the general number.</p>
          <form action={signOutUser} className="mt-4 flex flex-wrap items-center justify-between gap-2 border-t border-line/60 pt-4">
            <input type="hidden" name="userId" value={u.id} />
            <p className="min-w-40 flex-1 text-sm text-muted">{u.sessionsValidFrom ? `Last signed out on every device ${ago(u.sessionsValidFrom)}.` : "Sessions last 30 days."}</p>
            <button className="btn-ghost">Sign out on every device</button>
          </form>
          {/* The nickname their shared pages show (#T1482). Clearing it is for one that breaks the Content Policy. */}
          <form action={clearUserNickname} className="mt-4 flex flex-wrap items-center justify-between gap-2 border-t border-line/60 pt-4">
            <input type="hidden" name="userId" value={u.id} />
            <p className="min-w-40 flex-1 text-sm text-muted">
              {u.nickname ? (
                <>
                  Nickname <span className="text-ink">{u.nickname}</span>, {u.showOnShares ? "shown on their shared pages" : "hidden from their shared pages"}.
                </>
              ) : (
                "No nickname: their shared pages show no name."
              )}
            </p>
            {u.nickname && <button className="btn-ghost px-4 py-2 text-sm">Clear nickname</button>}
          </form>
          <div className="mt-4 border-t border-line/60 pt-4">
            <p className="text-sm font-medium">Connected apps</p>
            {connections.length ? (
              <ul className="mt-2 space-y-2">
                {connections.map((c) => (
                  <li key={c.clientId} className="flex items-center justify-between gap-3 text-sm">
                    <span className="min-w-0 truncate" title={c.clientId}>
                      {c.name} <span className="text-faint">{ago(c.lastAt)}</span>
                    </span>
                    <form action={revokeUserConnection}>
                      <input type="hidden" name="userId" value={u.id} />
                      <input type="hidden" name="clientId" value={c.clientId} />
                      <button className="btn-ghost">Turn off</button>
                    </form>
                  </li>
                ))}
              </ul>
            ) : (
              <p className="mt-1 text-sm text-muted">No Claude or ChatGPT connections.</p>
            )}
          </div>
          <div className="mt-4 border-t border-line/60 pt-4">
            <p className="text-sm font-medium">IP addresses</p>
            {ips.length ? (
              <ul className="mt-2 space-y-1.5">
                {ips.map((x) => {
                  const others = sharedBy.get(x.ip) ?? 0;
                  return (
                    <li key={x.ip} className="flex items-baseline justify-between gap-3 text-sm">
                      <span className="flex min-w-0 items-baseline gap-2">
                        <span className="min-w-0 truncate font-mono text-[13px]" title={`${x.ip}, first seen ${when(x.firstSeenAt)} UTC`}>
                          {x.ip}
                        </span>
                        <Country code={countries.get(x.ip)} className="text-xs text-muted" />
                      </span>
                      <span className="shrink-0 whitespace-nowrap text-xs text-faint">
                        {others > 0 && (
                          <>
                            <Link href={`/admin/users?q=${encodeURIComponent(x.ip)}`} className="!text-[#f5c16c] hover:underline">
                              {others === 1 ? "1 other account" : `${num(others)} other accounts`}
                            </Link>
                            {" · "}
                          </>
                        )}
                        {ago(x.lastSeenAt)}
                      </span>
                    </li>
                  );
                })}
              </ul>
            ) : (
              <p className="mt-1 text-sm text-muted">None yet. We note the address at sign-in and while the app is open.</p>
            )}
            {ipTotal > ips.length && <p className="mt-2 text-xs text-faint">And {num(ipTotal - ips.length)} older, in the copy of this person&apos;s data.</p>}
            {countries.size > 0 && <GeoCredit className="mt-2" />}
          </div>
        </Panel>
      </div>

      {purchases.length > 0 && (
        <Panel title="Payments" action={<Link href="/admin/payments" className="text-sm text-muted hover:text-ink">All payments</Link>} className="mt-4" flush>
          <Table head={["When", { label: "Amount", align: "right" }, { label: "Credits", align: "right" }, "Status", "Paid with", "Documents"]}>
            {purchases.map((r) => (
              <tr key={r.id} data-purchase={r.id}>
                <td className="whitespace-nowrap text-muted" title={when(r.paidAt ?? r.createdAt)}>
                  {ago(r.paidAt ?? r.createdAt)}
                </td>
                <td className="text-right tabular-nums">
                  {usd(r.priceCents / 100)}
                  {r.taxCents ? <span className="block text-[12px] text-faint">{usd(r.taxCents / 100)} VAT</span> : null}
                </td>
                <td className="text-right tabular-nums">{num(r.paidCredits + r.bonusCredits)}</td>
                <td className="text-muted">
                  {PAY_LABEL[r.status] ?? r.status}
                  {r.mode === "test" && " (test)"}
                  {r.refundedCents > 0 && r.status !== "REFUNDED" && `, ${usd(r.refundedCents / 100)} refunded`}
                </td>
                <td>
                  <PaidWith p={r} />
                </td>
                <td>
                  <PaymentDocs p={r} />
                </td>
              </tr>
            ))}
          </Table>
        </Panel>
      )}

      <Panel title="Made by this account" className="mt-4" flush>
        {gens.length ? (
          <div className="grid grid-cols-3 gap-3 px-4 pb-4 pt-3 sm:grid-cols-6 lg:grid-cols-8">
            {gens.map((g) => (
              <Link key={g.id} href={`/admin/generations/${g.id}`} className="group" title={g.prompt}>
                <Thumb src={thumbOf(g)} className="aspect-[9/16] w-full ring-1 ring-line transition group-hover:ring-accent/60" />
                <span className="mt-2 flex items-center justify-between gap-1 text-[11px]">
                  <span className="truncate text-muted">{g.effect ? EFFECTS.find((e) => e.id === g.effect)?.name ?? g.effect : g.kind.replace(/-/g, " ")}</span>
                  {g.status !== "DONE" && <Status tone={jobTone(g.status)}>{g.status === "FAILED" ? "failed" : "…"}</Status>}
                </span>
              </Link>
            ))}
          </div>
        ) : (
          <p className="px-4 pb-6 pt-2 text-sm text-muted">Nothing made yet.</p>
        )}
      </Panel>

      <div className="mt-4 grid gap-4 xl:grid-cols-[1.4fr_1fr]">
        <Panel title="Credit history" flush>
          <Table head={["When", "What", { label: "Change", align: "right" }, { label: "Balance", align: "right" }, "Note"]} empty={ledger.length ? undefined : "No credit changes yet."}>
            {ledger.map((c) => (
              <tr key={c.id}>
                <td className="whitespace-nowrap text-muted" title={when(c.createdAt)}>
                  {ago(c.createdAt)}
                </td>
                <td>{REASON[c.reason] ?? c.reason}</td>
                <td className={`text-right tabular-nums ${c.amount > 0 ? "text-cyan" : ""}`}>
                  {c.amount > 0 ? "+" : "−"}
                  {num(Math.abs(c.amount))}
                </td>
                <td className="text-right tabular-nums text-muted">{num(c.balanceAfter)}</td>
                <td className="max-w-[240px] truncate text-muted" title={c.note ?? ""}>
                  {c.note}
                </td>
              </tr>
            ))}
          </Table>
        </Panel>

        <Panel title="Codes used" flush>
          <Table head={["Code", "Campaign", { label: "Credits", align: "right" }]} empty={redemptions.length ? undefined : "No codes used."}>
            {redemptions.map((r) => (
              <tr key={r.id}>
                <td className="whitespace-nowrap font-medium tracking-wide">{formatCode(r.code.code)}</td>
                <td>
                  <Link href={`/admin/codes/${r.campaignId}`} className="hover:text-accent">
                    {r.campaign.name}
                  </Link>
                </td>
                <td className="text-right tabular-nums">{num(r.credits)}</td>
              </tr>
            ))}
          </Table>
        </Panel>
      </div>

      <Panel title="This person's data" className="mt-4">
        <div className="grid gap-4 lg:grid-cols-[1fr_1.4fr]">
          <div>
            <p className="text-sm text-muted">A copy of everything we hold about this account, for a data access request.</p>
            <a href={`/admin/users/${u.id}/export`} className="btn-ghost mt-3">
              Download a copy
            </a>
          </div>
          <form action={removeAccount} className="space-y-2">
            <input type="hidden" name="userId" value={u.id} />
            <p className="text-sm text-muted">Deleting removes files, characters, connections and the account, and it can&apos;t be undone. Payment records and the action log stay, as the Privacy Policy says.</p>
            <div className="grid gap-2 sm:grid-cols-2">
              <label className="text-[13px] text-muted">
                Why (kept in the log)
                <input name="note" required maxLength={500} placeholder="Request by email on June 2" className={`${input} mt-2 block w-full`} />
              </label>
              <label className="text-[13px] text-muted">
                Type {u.email ?? u.id} to confirm
                <input name="confirm" required autoComplete="off" className={`${input} mt-2 block w-full`} />
              </label>
            </div>
            <CodeField needed={admin.enrolled && !admin.recent} />
            <button className={`${dangerButton} block`}>Delete this account</button>
          </form>
        </div>
      </Panel>
    </>
  );
}
