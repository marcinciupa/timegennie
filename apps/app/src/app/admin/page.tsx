import Link from "next/link";
import { prisma } from "@/lib/prisma";
import { PLATFORMS, requireAdmin } from "@/lib/admin";
import { EFFECTS } from "@/lib/effects";
import { Bar, Figures, PageHeader, Panel, Status, Table, Thumb, ago, jobTone, num, thumbOf, usd, usdCost } from "./ui";

// Dashboard: is TimeGennie earning more than deAPI costs, is it growing, what are people making right now.
// "Credits used" is the retail value of what people spent (1 credit = $0.01), bought or given away.

const DAY = 86_400_000;
type Daily = { day: Date; signups: bigint; gens: bigint; failed: bigint; spent: bigint; cost: number };

const PLATFORM_NAME: Record<string, string> = { web: "Web", ios: "iOS", android: "Android", api: "Claude / ChatGPT (MCP)" };

export default async function Dashboard() {
  await requireAdmin();
  const now = Date.now();
  const d1 = new Date(now - DAY);
  const d7 = new Date(now - 7 * DAY);

  const [users, new1, new7, active7, byPlatform, ledger7, cost7, failed7, all7, effects, daily, latest, log] = await Promise.all([
    prisma.user.count(),
    prisma.user.count({ where: { createdAt: { gte: d1 } } }),
    prisma.user.count({ where: { createdAt: { gte: d7 } } }),
    prisma.generation.groupBy({ by: ["userId"], where: { createdAt: { gte: d7 } } }).then((r) => r.length),
    prisma.generation.groupBy({ by: ["platform", "status"], where: { createdAt: { gte: d7 } }, _count: true, _sum: { costUsd: true } }),
    prisma.creditEntry.groupBy({ by: ["reason"], where: { createdAt: { gte: d7 } }, _sum: { amount: true } }),
    prisma.generation.aggregate({ where: { createdAt: { gte: d7 }, status: "DONE" }, _sum: { costUsd: true } }),
    prisma.generation.count({ where: { createdAt: { gte: d7 }, status: "FAILED" } }),
    prisma.generation.count({ where: { createdAt: { gte: d7 } } }),
    prisma.generation.groupBy({ by: ["effect"], where: { createdAt: { gte: d7 }, effect: { not: null } }, _count: true, orderBy: { _count: { effect: "desc" } }, take: 6 }),
    prisma.$queryRaw<Daily[]>`
      SELECT d.day,
        (SELECT count(*) FROM "User" u WHERE u."createdAt" >= d.day AND u."createdAt" < d.day + interval '1 day') AS signups,
        (SELECT count(*) FROM "Generation" g WHERE g."createdAt" >= d.day AND g."createdAt" < d.day + interval '1 day') AS gens,
        (SELECT count(*) FROM "Generation" g WHERE g."createdAt" >= d.day AND g."createdAt" < d.day + interval '1 day' AND g.status = 'FAILED') AS failed,
        (SELECT coalesce(-sum(c.amount), 0) FROM "CreditEntry" c WHERE c."createdAt" >= d.day AND c."createdAt" < d.day + interval '1 day' AND c.reason IN ('GENERATION', 'REFUND')) AS spent,
        (SELECT coalesce(sum(g."costUsd"), 0)::float FROM "Generation" g WHERE g."createdAt" >= d.day AND g."createdAt" < d.day + interval '1 day' AND g.status = 'DONE') AS cost
      FROM generate_series(date_trunc('day', now()) - interval '13 days', date_trunc('day', now()), interval '1 day') AS d(day)
      ORDER BY d.day ASC`,
    prisma.generation.findMany({ where: { platform: { not: "sample" } }, orderBy: { createdAt: "desc" }, take: 14, select: { id: true, kind: true, status: true, posterPath: true, resultPath: true, effect: true, prompt: true, createdAt: true } }),
    prisma.adminLog.findMany({ orderBy: { createdAt: "desc" }, take: 6 }),
  ]);

  const sum = (r: string) => ledger7.find((x) => x.reason === r)?._sum.amount ?? 0;
  const spent = -(sum("GENERATION") + sum("REFUND")) / 100;
  const cost = cost7._sum.costUsd ?? 0;
  const kept = spent - cost;
  const given = (sum("PROMO") + sum("ADMIN")) / 100;
  const costShare = spent > 0 ? Math.min(100, (cost / spent) * 100) : 0;
  const maxDay = Math.max(1, ...daily.map((d) => Math.max(Number(d.spent) / 100, d.cost)));
  const topCount = effects[0]?._count ?? 0;

  return (
    <>
      <PageHeader title="Dashboard" description="The last 7 days. Times are UTC." />

      {/* Money first: one sentence and one split bar. */}
      <Panel className="overflow-hidden">
        <div className="grid gap-6 lg:grid-cols-[1fr_auto] lg:items-end">
          <div>
            <p className="max-w-[46ch] text-[22px] font-medium leading-snug tracking-[-0.01em] text-muted">
              People used <span className="text-ink">{usd(spent)}</span> of credits. deAPI cost <span className="text-ink">{usdCost(cost)}</span>, so TimeGennie kept{" "}
              <span className={kept >= 0 ? "bg-[image:var(--gradient)] bg-clip-text font-semibold text-transparent" : "font-semibold text-danger"}>{usdCost(kept)}</span>.
            </p>
            <div className="mt-4 flex h-3 overflow-hidden rounded-full bg-white/[0.06]" role="img" aria-label={`deAPI cost is ${Math.round(costShare)}% of credits used`}>
              <span className="h-full bg-line-strong" style={{ width: `${costShare}%` }} />
              <span className="h-full bg-[image:var(--gradient)]" style={{ width: `${spent > 0 ? 100 - costShare : 0}%` }} />
            </div>
            <div className="mt-2 flex flex-wrap gap-x-4 gap-y-1 text-[13px] text-muted">
              <span className="inline-flex items-center gap-2">
                <span className="h-2 w-2 rounded-full bg-line-strong" aria-hidden="true" />
                deAPI cost {spent > 0 ? `${Math.round(costShare)}%` : ""}
              </span>
              <span className="inline-flex items-center gap-2">
                <span className="h-2 w-2 rounded-full bg-accent" aria-hidden="true" />
                kept {spent > 0 ? `${Math.round(100 - costShare)}%` : ""}
              </span>
            </div>
          </div>
          <dl className="grid grid-cols-2 gap-x-8 gap-y-3 text-sm lg:border-l lg:border-line/70 lg:pl-8">
            <div>
              <dt className="text-muted">Paid top-ups</dt>
              <dd className="mt-0.5 text-lg font-semibold tabular-nums">{usd(sum("PURCHASE") / 100)}</dd>
            </div>
            <div>
              <dt className="text-muted">Given away</dt>
              <dd className="mt-0.5 text-lg font-semibold tabular-nums">{usd(given)}</dd>
            </div>
            <p className="col-span-2 max-w-[34ch] text-xs text-faint">Top-ups start counting when Stripe is connected. Given away = codes and credits added by an admin.</p>
          </dl>
        </div>
      </Panel>

      <div className="mt-4">
        <Figures
          items={[
            { label: "Accounts", value: num(users), hint: new7 ? `${num(new7)} new this week, ${num(new1)} today` : "no new ones this week" },
            { label: "Made something", value: num(active7), hint: "accounts active this week" },
            { label: "Generations", value: num(all7), hint: "started this week" },
            {
              label: "Failed",
              value: all7 ? `${Math.round((failed7 / all7) * 100)}%` : "0%",
              hint: `${num(failed7)} jobs, credits refunded`,
              tone: all7 && failed7 / all7 > 0.1 ? "bad" : "plain",
            },
          ]}
        />
      </div>

      {/* What people are making right now — the product itself. */}
      <Panel title="Just made" action={<Link href="/admin/generations" className="text-sm text-muted hover:text-ink">All generations</Link>} className="mt-4" flush>
        {latest.length ? (
          <div className="scrollbar-none flex gap-2 overflow-x-auto px-4 pb-4 pt-3">
            {latest.map((g) => {
              const fx = g.effect ? EFFECTS.find((e) => e.id === g.effect) : undefined;
              return (
                <Link key={g.id} href={`/admin/generations/${g.id}`} className="group relative w-[108px] shrink-0" title={g.prompt}>
                  <Thumb src={thumbOf(g)} className="aspect-[9/16] w-full ring-1 ring-line transition group-hover:ring-accent/60" />
                  {g.status !== "DONE" && (
                    <span className="absolute inset-x-1.5 top-1.5 rounded-md bg-black/70 px-2 py-0.5 text-[11px]">
                      <Status tone={jobTone(g.status)} pulse={g.status !== "FAILED"}>
                        {g.status === "FAILED" ? "failed" : "rendering"}
                      </Status>
                    </span>
                  )}
                  <span className="mt-2 block truncate text-xs text-muted">{fx?.name ?? g.kind.replace(/-/g, " ")}</span>
                  <span className="block text-[11px] text-faint">{ago(g.createdAt)}</span>
                </Link>
              );
            })}
          </div>
        ) : (
          <p className="px-4 pb-8 pt-4 text-sm text-muted">Nothing made yet.</p>
        )}
      </Panel>

      <div className="mt-4 grid gap-4 xl:grid-cols-[1.6fr_1fr]">
        <Panel title="Last 14 days" action={<span className="text-xs text-faint">credits used vs deAPI cost, per day</span>}>
          <div className="flex h-44 items-end gap-2" role="img" aria-label="Credits used and deAPI cost per day for the last 14 days">
            {daily.map((d) => {
              const s = Number(d.spent) / 100;
              return (
                <div key={d.day.toISOString()} className="group relative flex h-full flex-1 flex-col justify-end">
                  <div className="flex flex-1 items-end justify-center gap-[3px]">
                    <span className="w-1/2 max-w-[14px] rounded-t-[3px] bg-[image:var(--gradient)]" style={{ height: `${(s / maxDay) * 100}%` }} />
                    <span className="w-1/2 max-w-[14px] rounded-t-[3px] bg-line-strong" style={{ height: `${(d.cost / maxDay) * 100}%` }} />
                  </div>
                  <span className="mt-2 text-center text-[11px] tabular-nums text-faint">{d.day.getUTCDate()}</span>
                  <span className="pointer-events-none absolute bottom-full left-1/2 z-10 mb-1 hidden -translate-x-1/2 whitespace-nowrap rounded-md border border-line bg-raised px-2 py-1 text-xs group-hover:block">
                    {usd(s)} used, {usdCost(d.cost)} cost, {num(Number(d.gens))} jobs
                  </span>
                </div>
              );
            })}
          </div>
        </Panel>

        <Panel title="Top effects this week" action={<Link href="/admin/effects" className="text-sm text-muted hover:text-ink">All effects</Link>}>
          {effects.length ? (
            <ul className="space-y-3">
              {effects.map((e) => (
                <li key={e.effect}>
                  <div className="flex items-baseline justify-between gap-3 text-sm">
                    <span className="truncate">{EFFECTS.find((x) => x.id === e.effect)?.name ?? e.effect}</span>
                    <span className="tabular-nums text-muted">{num(e._count)}</span>
                  </div>
                  <Bar value={e._count} max={topCount} className="mt-2" />
                </li>
              ))}
            </ul>
          ) : (
            <p className="text-sm text-muted">No effect videos this week.</p>
          )}
        </Panel>
      </div>

      <div className="mt-4 grid gap-4 xl:grid-cols-2">
        <Panel title="Where jobs come from" flush>
          <Table head={["Platform", { label: "Jobs", align: "right" }, { label: "Failed", align: "right" }, { label: "deAPI cost", align: "right" }]}>
            {PLATFORMS.map((p) => {
              const rows = byPlatform.filter((r) => r.platform === p);
              const count = (s?: string) => rows.filter((r) => !s || r.status === s).reduce((a, r) => a + r._count, 0);
              const c = rows.filter((r) => r.status === "DONE").reduce((a, r) => a + (r._sum.costUsd ?? 0), 0);
              return (
                <tr key={p} className={count() ? "" : "text-faint"}>
                  <td>{PLATFORM_NAME[p]}</td>
                  <td className="text-right tabular-nums">{num(count())}</td>
                  <td className="text-right tabular-nums">{num(count("FAILED"))}</td>
                  <td className="text-right tabular-nums">{usdCost(c)}</td>
                </tr>
              );
            })}
          </Table>
        </Panel>

        <Panel title="What admins did" flush>
          <Table head={["Who", "Did", { label: "When", align: "right" }]} empty={log.length ? undefined : "Nothing yet."}>
            {log.map((l) => (
              <tr key={l.id}>
                <td className="max-w-[180px] truncate">{l.adminEmail}</td>
                <td className="text-muted">{l.action.replace(".", " ")}</td>
                <td className="whitespace-nowrap text-right text-muted">{ago(l.createdAt)}</td>
              </tr>
            ))}
          </Table>
        </Panel>
      </div>
    </>
  );
}
