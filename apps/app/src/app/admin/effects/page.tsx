import { requireAdmin } from "@/lib/admin";
import Link from "next/link";
import { prisma } from "@/lib/prisma";
import { EFFECTS } from "@/lib/effects";
import { setEffectPaused } from "../actions";
import { Bar, Flash, PageHeader, Panel, Status, Table, num, usd, usdCost } from "../ui";

// Which effects people use, what they earn and how often they fail. Pausing hides an effect in the app
// and refuses it over MCP (the landing page keeps its SEO page).

const RANGES: Record<string, { days: number | null; label: string }> = { "7": { days: 7, label: "7 days" }, "30": { days: 30, label: "30 days" }, all: { days: null, label: "All time" } };

export default async function Effects({ searchParams }: { searchParams: Promise<{ days?: string; msg?: string; err?: string }> }) {
  await requireAdmin();
  const { days: d, msg, err } = await searchParams;
  const days = d && d in RANGES ? d : "30";
  const since = RANGES[days].days ? { createdAt: { gte: new Date(Date.now() - RANGES[days].days! * 86_400_000) } } : {};
  const [rows, paused] = await Promise.all([
    prisma.generation.groupBy({ by: ["effect", "status"], where: { effect: { not: null }, ...since }, _count: true, _sum: { credits: true, costUsd: true } }),
    prisma.effectSetting.findMany(),
  ]);
  const stats = EFFECTS.map((e) => {
    const r = rows.filter((x) => x.effect === e.id);
    const count = r.reduce((a, x) => a + x._count, 0);
    const done = r.filter((x) => x.status === "DONE");
    const failed = r.find((x) => x.status === "FAILED")?._count ?? 0;
    const charged = done.reduce((a, x) => a + (x._sum.credits ?? 0), 0); // failed jobs are refunded
    const cost = done.reduce((a, x) => a + (x._sum.costUsd ?? 0), 0);
    return { e, count, failed, charged, cost, pause: paused.find((p) => p.id === e.id) };
  }).sort((a, b) => b.count - a.count || a.e.name.localeCompare(b.e.name));
  const top = stats[0]?.count ?? 0;
  const used = stats.filter((s) => s.count > 0).length;

  return (
    <>
      <PageHeader
        title="Effects"
        description={`${num(used)} of ${EFFECTS.length} effects were used${paused.length ? `, ${paused.length} paused` : ""}. Pausing hides an effect in the app and in Claude or ChatGPT.`}
        actions={
          <div className="flex gap-1 rounded-lg bg-panel p-1 text-sm ring-1 ring-line/80">
            {Object.entries(RANGES).map(([k, r]) => (
              <Link key={k} href={`/admin/effects?days=${k}`} aria-current={k === days ? "true" : undefined} className={`rounded-md px-3 py-1 ${k === days ? "bg-raised text-ink" : "text-muted hover:text-ink"}`}>
                {r.label}
              </Link>
            ))}
          </div>
        }
      />
      <Flash msg={msg} err={err} />
      <Panel flush>
        <Table
          head={["Effect", { label: "Jobs", align: "right", className: "w-[180px]" }, { label: "Failed", align: "right" }, { label: "Charged", align: "right" }, { label: "deAPI", align: "right" }, { label: "Kept", align: "right" }, "Status", ""]}
        >
          {stats.map(({ e, count, failed, charged, cost, pause }) => {
            const kept = charged / 100 - cost;
            return (
              <tr key={e.id} className={count ? "" : "[&_td]:text-faint"}>
                <td className="max-w-[260px]">
                  <Link href={`/effects/${e.id}`} className="block truncate font-medium !text-ink hover:!text-accent">
                    {e.name}
                  </Link>
                  <span className="block truncate text-xs text-faint">
                    {e.group}, {e.premium || e.photo ? "Premium" : "Fast or Premium"}
                  </span>
                </td>
                <td className="text-right">
                  <span className="tabular-nums">{num(count)}</span>
                  {count > 0 && <Bar value={count} max={top} className="ml-auto mt-2 w-28" />}
                </td>
                <td className={`text-right tabular-nums ${count && failed / count > 0.2 ? "!text-danger" : ""}`}>{count ? `${Math.round((failed / count) * 100)}%` : "–"}</td>
                <td className="text-right tabular-nums">{usd(charged / 100)}</td>
                <td className="text-right tabular-nums">{usdCost(cost)}</td>
                <td className={`text-right tabular-nums ${kept < 0 ? "!text-danger" : ""}`}>{usdCost(kept)}</td>
                <td>{pause ? <Status tone="bad">Paused</Status> : <Status tone="good">Live</Status>}</td>
                <td className="text-right">
                  <form action={setEffectPaused}>
                    <input type="hidden" name="id" value={e.id} />
                    <input type="hidden" name="pause" value={pause ? "0" : "1"} />
                    <button className="!text-muted text-[13px] hover:!text-ink">{pause ? "Resume" : "Pause"}</button>
                  </form>
                </td>
              </tr>
            );
          })}
        </Table>
      </Panel>
    </>
  );
}
