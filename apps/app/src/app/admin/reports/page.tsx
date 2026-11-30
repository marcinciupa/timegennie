import { requireAdmin } from "@/lib/admin";
import Link from "next/link";
import { prisma } from "@/lib/prisma";
import { reportLabel } from "@/lib/reportReasons";
import { dismissReport, setShareDisabled } from "../actions";
import { groundForReport } from "@/lib/moderation";
import { Flash, PageHeader, Panel, Status, Table, Thumb, UserLink, ago, thumbOf } from "../ui";

// Reports from people watching public links (DSA notice and action). Each one ends as "link turned off" or "dismissed".
export default async function ReportsPage({ searchParams }: { searchParams: Promise<{ msg?: string; err?: string; all?: string }> }) {
  await requireAdmin();
  const { msg, err, all } = await searchParams;
  const reports = await prisma.shareReport.findMany({
    where: all ? {} : { resolvedAt: null },
    orderBy: { createdAt: "desc" },
    take: 200,
    include: {
      generation: {
        select: { id: true, kind: true, posterPath: true, resultPath: true, shareId: true, shareBlockedAt: true, user: { select: { id: true, email: true } } },
      },
    },
  });

  return (
    <>
      <PageHeader
        title="Reports"
        description="People who watched a public link and reported it. Turn the link off, or dismiss the report and keep it on."
        actions={
          <Link href={all ? "/admin/reports" : "/admin/reports?all=1"} className="btn-ghost">
            {all ? "Open only" : "Show closed too"}
          </Link>
        }
      />
      <Flash msg={msg} err={err} />
      <Panel flush>
        <Table
          head={["", "Reason", "What they wrote", "Owner", "Link", { label: "When", align: "right" }, { label: "", align: "right" }]}
          empty={reports.length ? undefined : all ? "No reports yet." : "No open reports."}
        >
          {reports.map((r) => {
            const g = r.generation;
            return (
              <tr key={r.id}>
                <td>
                  <Link href={`/admin/generations/${g.id}`} aria-label="Open the generation">
                    <Thumb src={thumbOf(g)} />
                  </Link>
                </td>
                <td className="whitespace-nowrap">{reportLabel(r.reason)}</td>
                <td className="max-w-[340px] text-muted">
                  <span className="line-clamp-3 whitespace-pre-wrap">{r.details ?? "–"}</span>
                  {(r.name || r.email) && <span className="mt-0.5 block text-faint">{[r.name, r.email].filter(Boolean).join(" · ")}</span>}
                  {r.goodFaith && <span className="mt-0.5 block text-faint">Good-faith statement ticked</span>}
                </td>
                <td className="max-w-[220px]">
                  <UserLink id={g.user.id} email={g.user.email} />
                </td>
                <td className="whitespace-nowrap">
                  {g.shareId ? (
                    <a href={`/s/${g.shareId}`} target="_blank" rel="noreferrer" className="text-accent hover:underline">
                      Open
                    </a>
                  ) : (
                    <span className="text-muted">{g.shareBlockedAt ? "Turned off" : "Stopped by owner"}</span>
                  )}
                </td>
                <td className="whitespace-nowrap text-right text-muted">{ago(r.createdAt)}</td>
                <td className="text-right">
                  {r.resolvedAt ? (
                    <Status>{r.resolution === "disabled" ? "link turned off" : "dismissed"}</Status>
                  ) : (
                    <div className="flex justify-end gap-2">
                      {g.shareId && (
                        <form action={setShareDisabled}>
                          <input type="hidden" name="id" value={g.id} />
                          <input type="hidden" name="disable" value="1" />
                          <input type="hidden" name="back" value="/admin/reports" />
                          <input type="hidden" name="ground" value={groundForReport(r.reason)} />
                          <button title="Emails the owner the reason (from the report). For a different reason or a note, use the generation page." className="whitespace-nowrap rounded-md border border-danger/40 px-3 py-1 text-sm font-medium text-danger transition hover:bg-danger/10">
                            Turn off link
                          </button>
                        </form>
                      )}
                      <form action={dismissReport}>
                        <input type="hidden" name="id" value={r.id} />
                        <input type="hidden" name="back" value="/admin/reports" />
                        <button className="btn-ghost">Dismiss</button>
                      </form>
                    </div>
                  )}
                </td>
              </tr>
            );
          })}
        </Table>
      </Panel>
    </>
  );
}
