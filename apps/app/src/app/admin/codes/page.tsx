import { requireAdmin } from "@/lib/admin";
import Link from "next/link";
import { prisma } from "@/lib/prisma";
import { Flash, PageHeader, Panel, Status, Table, ago, num, usd } from "../ui";
import { NewCampaign } from "./NewCampaign";

export default async function Codes({ searchParams }: { searchParams: Promise<{ msg?: string; err?: string }> }) {
  const admin = await requireAdmin();
  const { msg, err } = await searchParams;
  const [campaigns, granted] = await Promise.all([
    prisma.promoCampaign.findMany({
      orderBy: { createdAt: "desc" },
      include: { codes: { select: { uses: true, maxUses: true } }, _count: { select: { redemptions: true } } },
    }),
    prisma.promoRedemption.groupBy({ by: ["campaignId"], _sum: { credits: true } }),
  ]);
  const total = granted.reduce((a, g) => a + (g._sum.credits ?? 0), 0);

  return (
    <>
      <PageHeader
        title="Codes"
        description={campaigns.length ? `${campaigns.length === 1 ? "One campaign has" : `${num(campaigns.length)} campaigns have`} given away ${usd(total / 100)} in credits so far.` : "Give people credits with a code they type on the credits page."}
        actions={<NewCampaign openOnLoad={!!err} error={err} askCode={admin.enrolled && !admin.recent} />}
      />
      <Flash msg={msg} err={err} />
      <Panel flush>
        <Table
          head={["Campaign", "Gives", { label: "Codes", align: "right" }, { label: "Used", align: "right" }, { label: "Given", align: "right" }, "Status", { label: "Created", align: "right" }]}
          empty={
            campaigns.length ? undefined : (
              <span>
                No campaigns yet. <span className="text-ink">New campaign</span> makes a batch of codes or one shared code.
              </span>
            )
          }
        >
          {campaigns.map((c) => {
            const limit = c.codes.some((x) => x.maxUses === null) ? null : c.codes.reduce((a, x) => a + (x.maxUses ?? 0), 0);
            const expired = c.expiresAt && c.expiresAt < new Date();
            const g = granted.find((x) => x.campaignId === c.id)?._sum.credits ?? 0;
            return (
              <tr key={c.id}>
                <td>
                  <Link href={`/admin/codes/${c.id}`} className="font-medium hover:text-accent">
                    {c.name}
                  </Link>
                </td>
                <td className="whitespace-nowrap text-muted">{c.kind === "credits" ? `${usd((c.credits ?? 0) / 100)} in credits` : `${c.percentOff}% off a top-up`}</td>
                <td className="text-right tabular-nums">{num(c.codes.length)}</td>
                <td className="whitespace-nowrap text-right tabular-nums">
                  {num(c._count.redemptions)}
                  {limit !== null && <span className="text-faint"> of {num(limit)}</span>}
                </td>
                <td className="text-right tabular-nums">{usd(g / 100)}</td>
                <td>
                  {c.disabledAt ? (
                    <Status tone="bad">Off</Status>
                  ) : expired ? (
                    <Status>Expired</Status>
                  ) : c.kind === "discount" ? (
                    <Status tone="warn">Waits for Stripe</Status>
                  ) : (
                    <Status tone="good">Live</Status>
                  )}
                </td>
                <td className="whitespace-nowrap text-right text-muted">{ago(c.createdAt)}</td>
              </tr>
            );
          })}
        </Table>
      </Panel>
    </>
  );
}
