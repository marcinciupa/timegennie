import { requireAdmin } from "@/lib/admin";
import { SCOPES, type Scope } from "@/lib/adminKeys";
import { prisma } from "@/lib/prisma";
import { countriesOf } from "@/lib/geo";
import { revokeAllApiKeys, revokeApiKey } from "../actions";
import { Country, Flash, GeoCredit, PageHeader, Panel, Status, Table, ago, dangerButton } from "../ui";
import { NewKey } from "./NewKey";

// Keys for /api/admin/v1. A key is made only here; the API itself can't make or widen one.

const CHOICES = Object.entries(SCOPES) as [Scope, string][];

export default async function Keys({ searchParams }: { searchParams: Promise<{ msg?: string; err?: string }> }) {
  const admin = await requireAdmin();
  const { msg, err } = await searchParams;
  const keys = await prisma.adminApiKey.findMany({ orderBy: { createdAt: "desc" }, take: 100 });
  const countries = await countriesOf(keys.flatMap((k) => [...k.ipAllow, k.lastUsedIp]));
  const now = new Date();
  const live = keys.filter((k) => !k.revokedAt && k.expiresAt > now);
  const on = process.env.ADMIN_API_ENABLED === "true";
  return (
    <>
      <PageHeader
        title="API keys"
        description="A key does what this panel does, within the scopes you pick, from the addresses you list, for a limited time."
        actions={
          live.length > 0 ? (
            <form action={revokeAllApiKeys}>
              <button className={dangerButton}>Revoke all {live.length}</button>
            </form>
          ) : undefined
        }
      />
      <Flash msg={msg} err={err} />
      {!on && (
        <p role="status" className="mb-6 rounded-xl border border-line-strong bg-raised px-4 py-2 text-sm text-muted">
          The API is off on this server, so keys don&apos;t work yet. It starts with <code className="text-ink">ADMIN_API_ENABLED=true</code> in .env.
        </p>
      )}
      <div className="grid gap-4 xl:grid-cols-[minmax(0,1fr)_minmax(0,1.4fr)]">
        <Panel title="New key">
          <NewKey scopes={CHOICES} askCode={admin.enrolled && !admin.recent} />
        </Panel>
        <Panel title="Keys" flush>
          <Table head={["Name", "Scopes", "Addresses", "Last used", "Ends", ""]} empty={keys.length ? undefined : "No keys yet."}>
            {keys.map((k) => {
              const dead = k.revokedAt ? "revoked" : k.expiresAt <= now ? "expired" : null;
              return (
                <tr key={k.id}>
                  <td className="max-w-[160px]">
                    <span className="block truncate font-medium">{k.name}</span>
                    <code className="block truncate text-xs text-faint">{k.prefix}…</code>
                  </td>
                  <td className="max-w-[220px] text-[13px] text-muted">{k.scopes.join(", ")}</td>
                  <td className="max-w-[200px] text-[13px] text-muted">
                    {k.ipAllow.map((a) => (
                      <span key={a} className="block break-all">
                        {a} <Country code={countries.get(a)} short />
                      </span>
                    ))}
                  </td>
                  <td className="whitespace-nowrap text-[13px] text-muted">
                    {k.lastUsedAt ? ago(k.lastUsedAt) : "never"}
                    {k.lastUsedIp && (
                      <span className="block text-xs text-faint">
                        {k.lastUsedIp} <Country code={countries.get(k.lastUsedIp)} short />
                      </span>
                    )}
                  </td>
                  <td className="whitespace-nowrap text-[13px] text-muted">{k.expiresAt.toISOString().slice(0, 10)}</td>
                  <td className="text-right">
                    {dead ? (
                      <Status>{dead}</Status>
                    ) : (
                      <form action={revokeApiKey}>
                        <input type="hidden" name="id" value={k.id} />
                        <button className="btn-ghost">Revoke</button>
                      </form>
                    )}
                  </td>
                </tr>
              );
            })}
          </Table>
          {countries.size > 0 && <GeoCredit className="border-t border-line/60 px-5 py-3" />}
        </Panel>
      </div>
    </>
  );
}
