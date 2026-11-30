import Link from "next/link";
import { requireAdmin } from "@/lib/admin";
import { listLog } from "@/lib/adminQueries";
import { countriesOf } from "@/lib/geo";
import { Country, GeoCredit, PageHeader, Pager, Panel, Status, Table, ago, input, num, when } from "../ui";

// Every admin action: who, from where, on what, and what it was before. Kept 24 months (Privacy Policy).

const PAGE = 50;
const GROUPS: [string, string][] = [
  ["credits", "Credits"],
  ["user", "Accounts"],
  ["generation", "Generations"],
  ["share", "Public links"],
  ["key", "API keys"],
  ["models", "Models"],
  ["pricing", "Prices"],
  ["promo", "Codes"],
  ["effect", "Effects"],
  ["report", "Reports"],
];

type Q = { action?: string; actor?: string; email?: string; target?: string; page?: string };

const pretty = (v: unknown) => JSON.stringify(v, null, 2);

export default async function ActionLog({ searchParams }: { searchParams: Promise<Q> }) {
  await requireAdmin();
  const sp = await searchParams;
  const page = Math.max(1, Number(sp.page) || 1);
  const { total, rows } = await listLog({ action: sp.action, actor: sp.actor, email: sp.email, target: sp.target?.trim() || undefined, page, limit: PAGE });
  const countries = await countriesOf(rows.map((r) => r.ip));
  const href = (n: number) => {
    const next = { ...sp, page: String(n) } as Record<string, string | undefined>;
    return `/admin/log?${new URLSearchParams(Object.entries(next).filter((e): e is [string, string] => !!e[1]))}`;
  };
  return (
    <>
      <PageHeader title="Action log" description={`${num(total)} ${total === 1 ? "action" : "actions"}. Kept for 24 months. Times are UTC.`} />
      <Panel flush>
        <form className="flex flex-wrap items-end gap-3 border-b border-line/60 px-4 py-4">
          <label className="text-[13px] text-muted">
            What
            <select name="action" defaultValue={sp.action ?? ""} className={`${input} mt-1 block`}>
              <option value="">All</option>
              {GROUPS.map(([v, l]) => (
                <option key={v} value={v}>
                  {l}
                </option>
              ))}
            </select>
          </label>
          <label className="text-[13px] text-muted">
            Through
            <select name="actor" defaultValue={sp.actor ?? ""} className={`${input} mt-1 block`}>
              <option value="">Panel and API</option>
              <option value="panel">Panel</option>
              <option value="key">API key</option>
            </select>
          </label>
          <label className="text-[13px] text-muted">
            Admin
            <input name="email" defaultValue={sp.email ?? ""} placeholder="email" className={`${input} mt-1 block w-48`} />
          </label>
          <label className="text-[13px] text-muted">
            On
            <input name="target" defaultValue={sp.target ?? ""} placeholder="account or job id" className={`${input} mt-1 block w-56`} />
          </label>
          <button className="btn-primary">Apply</button>
          <Link href="/admin/log" className="px-2 py-2 text-sm text-muted hover:text-ink">
            Clear
          </Link>
        </form>
        <Table head={["When", "Who", "What", "On", "Why", "From"]} empty={rows.length ? undefined : "Nothing matches these filters."}>
          {rows.map((r) => {
            const detail = r.before !== null || r.after !== null || r.data !== null;
            return (
              <tr key={r.id} className="align-top">
                <td className="whitespace-nowrap text-muted" title={when(r.createdAt)}>
                  {ago(r.createdAt)}
                </td>
                <td className="max-w-[200px]">
                  <span className="block truncate text-[13px]">{r.adminEmail}</span>
                  {r.actor === "key" && <Status>API key</Status>}
                </td>
                <td className="max-w-[320px]">
                  <span className="font-medium">{r.action}</span>
                  {detail && (
                    <details className="mt-1">
                      <summary className="cursor-pointer text-xs text-muted hover:text-ink">Details</summary>
                      {r.before !== null && (
                        <>
                          <p className="mt-2 text-xs text-faint">Before</p>
                          <pre className="overflow-x-auto rounded-lg bg-bg p-2 text-xs text-muted">{pretty(r.before)}</pre>
                        </>
                      )}
                      {r.after !== null && (
                        <>
                          <p className="mt-2 text-xs text-faint">After</p>
                          <pre className="overflow-x-auto rounded-lg bg-bg p-2 text-xs text-muted">{pretty(r.after)}</pre>
                        </>
                      )}
                      {r.data !== null && (
                        <>
                          <p className="mt-2 text-xs text-faint">Data</p>
                          <pre className="overflow-x-auto rounded-lg bg-bg p-2 text-xs text-muted">{pretty(r.data)}</pre>
                        </>
                      )}
                    </details>
                  )}
                </td>
                <td className="max-w-[180px] truncate text-[13px] text-muted">{r.target ?? "–"}</td>
                <td className="max-w-[240px] text-[13px] text-muted">{r.reason ?? "–"}</td>
                <td className="whitespace-nowrap text-[13px] text-muted">
                  {r.ip ?? "–"}
                  {r.ip && countries.has(r.ip) && <Country code={countries.get(r.ip)} className="block text-xs text-faint" />}
                </td>
              </tr>
            );
          })}
        </Table>
        <Pager page={page} pages={Math.max(1, Math.ceil(total / PAGE))} href={href} />
        {countries.size > 0 && <GeoCredit className="border-t border-line/60 px-5 py-3" />}
      </Panel>
    </>
  );
}
