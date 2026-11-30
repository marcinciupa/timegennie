import { requireAdmin } from "@/lib/admin";
import Link from "next/link";
import { USER_FILTERS as FILTERS, USER_SORTS as SORTS, asUserFilter, asUserSort, listUsers, type UserFilter as F } from "@/lib/adminQueries";
import { countriesOf } from "@/lib/geo";
import { Country, Flash, GeoCredit, PageHeader, Pager, Panel, Status, Table, UserLink, ago, input, num } from "../ui";

const PAGE = 50;

export default async function Users({ searchParams }: { searchParams: Promise<{ q?: string; page?: string; f?: string; sort?: string; msg?: string; err?: string }> }) {
  await requireAdmin();
  const sp = await searchParams;
  const q = (sp.q ?? "").trim();
  const f = asUserFilter(sp.f);
  const sort = asUserSort(sp.sort);
  const p = Math.max(1, Number(sp.page) || 1);
  const { total, rows } = await listUsers({ q, filter: f, sort, page: p, limit: PAGE });
  const countries = await countriesOf(rows.map((u) => u.lastIp)); // of the address seen last (lib/geo.ts)
  const keep = { ...(q ? { q } : {}), ...(f !== "all" ? { f } : {}), ...(sort !== "joined" ? { sort } : {}) };
  const href = (patch: Record<string, string>) => {
    const next: Record<string, string> = { ...keep, ...patch };
    if (next.f === "all") delete next.f;
    return `/admin/users?${new URLSearchParams(next)}`;
  };

  return (
    <>
      <PageHeader
        title="Users"
        description={`${num(total)} ${total === 1 ? "account" : "accounts"}${q ? ` matching “${q}”` : ""}.`}
        actions={
          <a href={`/admin/users/export?${new URLSearchParams(keep)}`} className="btn-ghost">
            Download CSV
          </a>
        }
      />
      <Flash msg={sp.msg} err={sp.err} />
      <Panel flush>
        <div className="flex flex-wrap items-center justify-between gap-3 px-4 py-4">
          <div className="flex gap-1 rounded-lg bg-bg p-1 text-sm">
            {(Object.keys(FILTERS) as F[]).map((k) => (
              <Link
                key={k}
                href={href({ f: k })}
                aria-current={k === f ? "true" : undefined}
                className={`rounded-md px-3 py-1 transition ${k === f ? "bg-raised text-ink" : "text-muted hover:text-ink"}`}
              >
                {FILTERS[k]}
              </Link>
            ))}
          </div>
          <form className="flex flex-wrap gap-2">
            {f !== "all" && <input type="hidden" name="f" value={f} />}
            <select name="sort" defaultValue={sort} aria-label="Order" className={input}>
              {(Object.keys(SORTS) as (keyof typeof SORTS)[]).map((k) => (
                <option key={k} value={k}>
                  {SORTS[k]}
                </option>
              ))}
            </select>
            <input name="q" type="search" defaultValue={q} placeholder="Find by email or IP" aria-label="Find by email or IP address" className={`${input} w-64`} />
            <button className="btn-ghost">Find</button>
          </form>
        </div>
        <Table
          head={["Account", "Joined", "Last active", "From", "Country", "IP", { label: "Credits", align: "right" }, { label: "Used", align: "right" }, { label: "Made", align: "right" }, ""]}
          empty={rows.length ? undefined : q ? "No account with that email or IP address." : "No accounts here."}
        >
          {rows.map((u) => (
            <tr key={u.id}>
              <td className="max-w-[320px]">
                <UserLink id={u.id} email={u.email} />
              </td>
              <td className="whitespace-nowrap text-muted" title={u.createdAt.toISOString()}>
                {ago(u.createdAt)}
              </td>
              <td className="whitespace-nowrap text-muted">{u.lastAt ? ago(u.lastAt) : "–"}</td>
              <td className="text-muted">{u.platform}</td>
              <td className="text-[13px] text-muted">{u.lastIp && countries.has(u.lastIp) ? <Country code={countries.get(u.lastIp)} /> : <span className="text-faint">–</span>}</td>
              <td className="whitespace-nowrap">
                {u.lastIp ? (
                  <>
                    {/* The address seen last; a click lists every account seen there. */}
                    <Link href={`/admin/users?q=${encodeURIComponent(u.lastIp)}`} title={`${u.lastIp}: the address seen last${u.ipCount > 1 ? ` (${u.ipCount} kept)` : ""}`} className="inline-block max-w-[170px] truncate align-bottom font-mono text-[13px] !text-muted hover:!text-accent">
                      {u.lastIp}
                    </Link>
                    {u.ipCount > 1 && <span className="ml-1 text-xs text-faint">+{num(u.ipCount - 1)}</span>}
                    {u.ipShared > 0 && <span className="ml-2 text-xs text-[#f5c16c]">{u.ipShared === 1 ? "1 other account" : `${num(u.ipShared)} other accounts`}</span>}
                  </>
                ) : (
                  <span className="text-faint">–</span>
                )}
              </td>
              <td className="text-right tabular-nums">{num(u.credits)}</td>
              <td className="text-right tabular-nums">{num(u.used)}</td>
              <td className="text-right tabular-nums">{num(u.made)}</td>
              <td className="text-right">{u.blockedAt && <Status tone="bad">blocked</Status>}</td>
            </tr>
          ))}
        </Table>
        <Pager page={p} pages={Math.max(1, Math.ceil(total / PAGE))} href={(n) => href({ page: String(n) })} />
        {countries.size > 0 && <GeoCredit className="border-t border-line/60 px-5 py-3" />}
      </Panel>
    </>
  );
}
