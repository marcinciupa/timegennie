import { requireAdmin } from "@/lib/admin";
import { notFound } from "next/navigation";
import { prisma } from "@/lib/prisma";
import { formatCode } from "@/lib/promo";
import { toggleCampaign, toggleCode } from "../../actions";
import { Figures, Flash, PageHeader, Panel, Status, Table, UserLink, ago, dangerButton, num, usd, when } from "../../ui";
import { CodeChip, CopyAll } from "./CopyAll";

export default async function Campaign({ params, searchParams }: { params: Promise<{ id: string }>; searchParams: Promise<{ msg?: string; err?: string }> }) {
  await requireAdmin();
  const { id } = await params;
  const { msg, err } = await searchParams;
  const c = await prisma.promoCampaign.findUnique({
    where: { id },
    include: {
      codes: { orderBy: { createdAt: "asc" } },
      redemptions: { orderBy: { createdAt: "desc" }, take: 200, include: { user: { select: { id: true, email: true } }, code: { select: { code: true } } } },
    },
  });
  if (!c) notFound();
  const given = c.redemptions.reduce((a, r) => a + r.credits, 0);
  const usable = c.codes.filter((x) => !x.disabledAt && (x.maxUses === null || x.uses < x.maxUses));
  const reward = c.kind === "credits" ? `${usd((c.credits ?? 0) / 100)} in credits` : `${c.percentOff}% off a top-up`;
  const rules = [
    c.expiresAt ? `works until ${c.expiresAt.toISOString().slice(0, 10)}` : "no end date",
    c.newAccountsOnly ? "new accounts only" : null,
    "one code per account",
  ].filter(Boolean);

  return (
    <>
      <PageHeader
        back={{ href: "/admin/codes", label: "Codes" }}
        title={c.name}
        description={`Each code gives ${reward}${c.kind === "discount" ? " and works once Stripe checkout is live" : ""}. Created ${when(c.createdAt)} by ${c.createdBy}.`}
        actions={
          <>
            {usable.length > 0 && <CopyAll codes={usable.map((x) => formatCode(x.code))} />}
            <form action={toggleCampaign}>
              <input type="hidden" name="id" value={c.id} />
              <input type="hidden" name="off" value={c.disabledAt ? "0" : "1"} />
              <button className={c.disabledAt ? "btn-ghost" : dangerButton}>{c.disabledAt ? "Turn campaign on" : "Turn campaign off"}</button>
            </form>
          </>
        }
      />
      <Flash msg={msg} err={err} />

      <Figures
        items={[
          { label: "Codes", value: num(c.codes.length), hint: `${num(usable.length)} still usable` },
          { label: "Redeemed", value: num(c.redemptions.length), hint: c.redemptions[0] ? `last ${ago(c.redemptions[0].createdAt)}` : "not yet" },
          { label: "Given", value: usd(given / 100), hint: `${num(given)} credits` },
          { label: "Status", value: c.disabledAt ? "Off" : c.expiresAt && c.expiresAt < new Date() ? "Expired" : "Live", hint: rules.join(", "), tone: c.disabledAt ? "bad" : "plain" },
        ]}
      />

      <div className="mt-4 grid gap-4 xl:grid-cols-[1fr_1fr]">
        <Panel title="Codes" action={<span className="text-xs text-faint">click a code to copy it</span>} flush>
          <Table head={["Code", { label: "Used", align: "right" }, "Status", ""]}>
            {c.codes.map((x) => {
              const full = x.maxUses !== null && x.uses >= x.maxUses;
              return (
                <tr key={x.id}>
                  <td className="!pl-4">
                    <CodeChip code={formatCode(x.code)} dim={!!x.disabledAt || full} />
                  </td>
                  <td className="whitespace-nowrap text-right tabular-nums">
                    {num(x.uses)}
                    <span className="text-faint"> of {x.maxUses === null ? "∞" : num(x.maxUses)}</span>
                  </td>
                  <td>{x.disabledAt ? <Status tone="bad">Off</Status> : full ? <Status>Used up</Status> : <Status tone="good">Usable</Status>}</td>
                  <td className="text-right">
                    <form action={toggleCode}>
                      <input type="hidden" name="id" value={x.id} />
                      <input type="hidden" name="off" value={x.disabledAt ? "0" : "1"} />
                      <button className="text-[13px] text-muted hover:text-ink">{x.disabledAt ? "Turn on" : "Turn off"}</button>
                    </form>
                  </td>
                </tr>
              );
            })}
          </Table>
        </Panel>

        <Panel title="Who used it" flush>
          <Table head={["Account", "Code", { label: "When", align: "right" }]} empty={c.redemptions.length ? undefined : "Nobody yet. Share the codes and redemptions show up here."}>
            {c.redemptions.map((r) => (
              <tr key={r.id}>
                <td className="max-w-[240px]">
                  <UserLink id={r.user.id} email={r.user.email} />
                </td>
                <td className="whitespace-nowrap tracking-wide text-muted">{formatCode(r.code.code)}</td>
                <td className="whitespace-nowrap text-right text-muted">{ago(r.createdAt)}</td>
              </tr>
            ))}
          </Table>
        </Panel>
      </div>
    </>
  );
}
