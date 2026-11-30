import Link from "next/link";
import { prisma } from "@/lib/prisma";
import { EFFECTS } from "@/lib/effects";
import { requireAdmin } from "@/lib/admin";
import { GEN_KINDS as KINDS, GEN_PLATFORMS, GEN_PRESETS as PRESETS, GEN_STATUSES as STATUSES, generationWhere } from "@/lib/adminQueries";
import { PageHeader, Pager, Panel, Status, Table, Thumb, UserLink, ago, input, jobTone, num, thumbOf, usdCost } from "../ui";

// Every job from every account, newest first. Filters live in the URL, so a filtered view can be bookmarked.

const PAGE = 60;
const RANGES: Record<string, number | null> = { "1": 1, "7": 7, "30": 30, all: null };

type Q = { kind?: string; status?: string; platform?: string; effect?: string; preset?: string; model?: string; q?: string; days?: string; page?: string; shared?: string };

export default async function Generations({ searchParams }: { searchParams: Promise<Q> }) {
  await requireAdmin();
  const sp = await searchParams;
  const days = sp.days && sp.days in RANGES ? sp.days : "7";
  const page = Math.max(1, Number(sp.page) || 1);
  const q = (sp.q ?? "").trim();
  const where = generationWhere({ kind: sp.kind, status: sp.status, platform: sp.platform, effect: sp.effect, preset: sp.preset, model: sp.model, days: RANGES[days], q, prompts: true, shared: sp.shared });
  const [total, sums, rows] = await Promise.all([
    prisma.generation.count({ where }),
    prisma.generation.aggregate({ where, _sum: { credits: true, costUsd: true } }),
    prisma.generation.findMany({ where, orderBy: { createdAt: "desc" }, skip: (page - 1) * PAGE, take: PAGE, include: { user: { select: { id: true, email: true } } } }),
  ]);
  const pages = Math.max(1, Math.ceil(total / PAGE));
  const exportQuery = new URLSearchParams(Object.entries({ ...sp, page: undefined, days } as Record<string, string | undefined>).filter((e): e is [string, string] => !!e[1]));
  const params = (patch: Partial<Q>) => {
    const next = { ...sp, ...patch } as Record<string, string | undefined>;
    return `/admin/generations?${new URLSearchParams(Object.entries(next).filter((e): e is [string, string] => !!e[1]))}`;
  };
  const select = (name: keyof Q, label: string, options: [string, string][], value = sp[name] ?? "") => (
    <label className="text-[13px] text-muted">
      {label}
      <select name={name} defaultValue={value} className={`${input} mt-1 block`}>
        {name !== "days" && <option value="">All</option>}
        {options.map(([v, l]) => (
          <option key={v} value={v}>
            {l}
          </option>
        ))}
      </select>
    </label>
  );

  return (
    <>
      <PageHeader
        title="Generations"
        description={`${num(total)} jobs match. They charged ${num(sums._sum.credits ?? 0)} credits and cost ${usdCost(sums._sum.costUsd ?? 0)} at the platform.`}
        actions={
          <a href={`/admin/generations/export?${exportQuery}`} className="btn-ghost">
            Download CSV
          </a>
        }
      />
      <Panel flush>
        <div className="border-b border-line/60 px-4 py-4">
        <form className="flex flex-wrap items-end gap-3">
          <label className="text-[13px] text-muted">
            Search
            <input name="q" defaultValue={q} placeholder="prompt, email or id" className={`${input} mt-1 block w-56`} />
          </label>
          {select("days", "When", [["1", "Last 24 h"], ["7", "Last 7 days"], ["30", "Last 30 days"], ["all", "All time"]], days)}
          {select("kind", "Kind", KINDS.map((k) => [k, k]))}
          {select("status", "Status", STATUSES.map((s) => [s, s.toLowerCase()]))}
          {select("platform", "Platform", GEN_PLATFORMS.map((p) => [p, p === "sample" ? "model samples" : p]))}
          {select("preset", "Quality", PRESETS.map((p) => [p, p]))}
          {select("effect", "Effect", [["none", "No effect"], ...EFFECTS.map((e): [string, string] => [e.id, e.name])])}
          {select("shared", "Shared", [["explore", "On Explore (Public)"], ["link", "Any link"]])}
          <button className="btn-primary">Apply</button>
          <Link href="/admin/generations" className="px-2 py-2 text-sm text-muted hover:text-ink">
            Clear
          </Link>
        </form>
        </div>
        <Table
          head={["", "Account", "What", "From", "Status", { label: "Credits", align: "right" }, { label: "Cost", align: "right" }, { label: "Took", align: "right" }, { label: "When", align: "right" }]}
          empty={rows.length ? undefined : "No generations match these filters."}
        >
          {rows.map((g) => {
            const took = g.finishedAt ? Math.round((g.finishedAt.getTime() - g.createdAt.getTime()) / 1000) : null;
            const fx = g.effect ? EFFECTS.find((e) => e.id === g.effect) : undefined;
            return (
              <tr key={g.id}>
                <td className="w-12">
                  <Link href={`/admin/generations/${g.id}`} aria-label="Open">
                    <Thumb src={thumbOf(g)} />
                  </Link>
                </td>
                <td className="max-w-[220px]">
                  <UserLink id={g.user.id} email={g.user.email} />
                </td>
                <td className="max-w-[260px]">
                  <Link href={`/admin/generations/${g.id}`} className="block hover:text-accent">
                    <span className="block truncate">
                      {fx?.name ?? g.kind.replace(/-/g, " ")}
                      {/* Where the public can see it (#T1553): on Explore, or only by its link. */}
                      {g.shareId && <span className={`ml-2 rounded px-1.5 py-0.5 text-[11px] ${g.listedAt ? "bg-accent/15 text-accent" : "bg-raised text-muted"}`}>{g.listedAt ? `Explore · ${num(g.likeCount)} ♥` : "link"}</span>}
                    </span>
                    <span className="block truncate text-xs text-faint" title={g.prompt}>
                      {g.prompt || "–"}
                    </span>
                  </Link>
                </td>
                <td className="text-muted">{g.platform}</td>
                <td>
                  <Status tone={g.removedAt ? "bad" : jobTone(g.status)} pulse={!g.removedAt && g.status !== "DONE" && g.status !== "FAILED"}>
                    {g.removedAt ? "taken down" : g.status.toLowerCase()}
                  </Status>
                </td>
                <td className="text-right tabular-nums">{g.free ? <span className="text-muted">free</span> : num(g.credits)}</td>
                <td className="text-right tabular-nums">{usdCost(g.costUsd)}</td>
                <td className="text-right tabular-nums text-muted">{took === null ? "–" : took < 90 ? `${took} s` : `${Math.round(took / 60)} min`}</td>
                <td className="whitespace-nowrap text-right text-muted">{ago(g.createdAt)}</td>
              </tr>
            );
          })}
        </Table>
        <Pager page={page} pages={pages} href={(n) => params({ page: String(n) })} />
      </Panel>
    </>
  );
}
