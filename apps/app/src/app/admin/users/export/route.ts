import { adminLog, panelActor } from "@/lib/admin";
import { CSV_MAX_ROWS, asUserFilter, asUserSort, csv, listUsers } from "@/lib/adminQueries";
import { countriesOf } from "@/lib/geo";

// Panel only: the API pages through accounts instead, so a key can't take the whole list at once.
export async function GET(req: Request) {
  const a = await panelActor();
  if (!a) return new Response("Not found", { status: 404 });
  const q = new URL(req.url).searchParams;
  const { rows } = await listUsers({ q: q.get("q") ?? undefined, filter: asUserFilter(q.get("f")), sort: asUserSort(q.get("sort")), limit: CSV_MAX_ROWS });
  await adminLog(a, "user.csv", undefined, { rows: rows.length });
  const countries = await countriesOf(rows.map((u) => u.lastIp)); // DB-IP (lib/geo.ts)
  const body = csv([
    ["id", "email", "joined", "from", "credits", "credits_used", "made", "last_active", "blocked", "last_ip", "last_ip_country", "ip_count"],
    ...rows.map((u) => [u.id, u.email, u.createdAt, u.platform, u.credits, u.used, u.made, u.lastAt, u.blockedAt, u.lastIp, u.lastIp ? (countries.get(u.lastIp) ?? null) : null, u.ipCount]),
  ]);
  return new Response(body, { headers: { "Content-Type": "text/csv; charset=utf-8", "Content-Disposition": 'attachment; filename="timegennie-accounts.csv"', "Cache-Control": "no-store" } });
}
