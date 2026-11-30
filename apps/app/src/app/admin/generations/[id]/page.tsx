import { requireAdmin } from "@/lib/admin";
import { notFound } from "next/navigation";
import { prisma } from "@/lib/prisma";
import { EFFECTS } from "@/lib/effects";
import { reportLabel } from "@/lib/reportReasons";
import Link from "next/link";
import { dismissReport, refundGeneration, removeGenerationFile, retryGeneration, setExploreBlocked, setShareDisabled } from "../../actions";
import { GroundFields } from "../../GroundFields";
import { groundForReport } from "@/lib/moderation";
import { Figures, Flash, PageHeader, Panel, Status, Table, UserLink, ago, dangerButton, input, jobTone, num, usd, usdCost, when } from "../../ui";

const REASON: Record<string, string> = { EXPIRY: "Expired", GENERATION: "Charged", REFUND: "Refunded" };

export default async function GenerationPage({ params, searchParams }: { params: Promise<{ id: string }>; searchParams: Promise<{ msg?: string; err?: string }> }) {
  await requireAdmin();
  const { id } = await params;
  const { msg, err } = await searchParams;
  const g = await prisma.generation.findUnique({ where: { id }, include: { user: { select: { id: true, email: true } } } });
  if (!g) notFound();
  const ledger = await prisma.creditEntry.findMany({ where: { generationId: id }, orderBy: { createdAt: "asc" } });
  const reports = await prisma.shareReport.findMany({ where: { generationId: id }, orderBy: { createdAt: "desc" } });
  const refunded = ledger.some((l) => l.reason === "REFUND");
  const fx = g.effect ? EFFECTS.find((e) => e.id === g.effect) : undefined;
  const took = g.finishedAt ? Math.round((g.finishedAt.getTime() - g.createdAt.getTime()) / 1000) : null;
  const src = g.resultPath ? `/media/${g.resultPath}` : null;
  const ratio = g.aspect === "16:9" ? "aspect-video w-full" : g.aspect === "1:1" ? "aspect-square w-full" : "aspect-[9/16] w-full max-w-[380px]";
  const margin = g.credits / 100 - g.costUsd;
  // costUsd is what the platform billed once it said so (lib/realCost.ts); before that, the quote the price was made from.
  const quoted = g.quotedUsd ?? g.costUsd;
  const billing = g.costFinal
    ? Math.abs(quoted - g.costUsd) >= 0.00005
      ? `billed, quoted ${usdCost(quoted)}`
      : "billed"
    : g.costAt
      ? "estimate, settles later"
      : g.status === "DONE" || g.status === "FAILED"
        ? "quote"
        : undefined;
  const costHint = [g.free ? "paid by TimeGennie" : g.retryOf ? "run again at our cost" : undefined, billing].filter(Boolean).join(", ") || undefined;

  return (
    <>
      <PageHeader
        back={{ href: "/admin/generations", label: "Generations" }}
        title={fx?.name ?? g.kind.replace(/-/g, " ")}
        description={
          <span className="inline-flex flex-wrap items-center gap-x-3 gap-y-1">
            <Status tone={jobTone(g.status)} pulse={g.status !== "DONE" && g.status !== "FAILED"}>
              {g.status.toLowerCase()}
            </Status>
            <span>
              Started {when(g.createdAt)} UTC on {g.platform}.
            </span>
          </span>
        }
      />
      <Flash msg={msg} err={err} />

      <div className="grid gap-4 xl:grid-cols-[minmax(0,400px)_1fr]">
        <div className={`${ratio} mx-auto overflow-hidden rounded-xl border border-line/80 bg-black xl:mx-0`}>
          {src ? (
            g.kind === "image" ? (
              // eslint-disable-next-line @next/next/no-img-element
              <img src={src} alt={g.prompt} className="h-full w-full object-contain" />
            ) : (
              <video src={src} poster={g.posterPath ? `/media/${g.posterPath}` : undefined} controls muted loop playsInline className="h-full w-full object-contain" />
            )
          ) : (
            <p className="flex h-full items-center justify-center p-6 text-center text-sm text-muted">{g.removedAt ? `Taken down ${ago(g.removedAt)} by ${g.removedBy}.` : g.error ?? `No file yet: ${g.status.toLowerCase()}, ${Math.round(g.progress)}%.`}</p>
          )}
        </div>

        <div className="min-w-0 space-y-4">
          <Figures
            items={[
              { label: "Charged", value: g.free ? "Free" : num(g.credits), hint: g.freeCredits > 0 ? `${g.freeCredits} from the daily free Moments` : `credits, ${usd(g.credits / 100)}` },
              { label: "Platform cost", value: usdCost(g.costUsd), hint: costHint },
              { label: "Kept", value: g.free ? usdCost(-g.costUsd) : usdCost(margin), tone: (g.free ? -g.costUsd : margin) < 0 ? "bad" : "plain" },
              { label: "Took", value: took === null ? "–" : took < 90 ? `${took} s` : `${Math.round(took / 60)} min`, hint: `${g.aspect}, ${g.width}×${g.height}${g.frames ? `, ${g.seconds} s` : ""}` },
            ]}
          />

          <Panel title="Prompt">
            <p className="max-w-[70ch] whitespace-pre-wrap text-[15px] leading-relaxed">{g.prompt || "–"}</p>
            {g.finalPrompt && g.finalPrompt !== g.prompt && (
              <details className="group mt-4">
                <summary className="cursor-pointer text-sm text-muted hover:text-ink">What was sent to the model</summary>
                <p className="mt-2 max-w-[80ch] whitespace-pre-wrap rounded-lg bg-bg p-4 text-[13px] leading-relaxed text-muted">{g.finalPrompt}</p>
              </details>
            )}
          </Panel>

          <Panel title="Details">
            <dl className="grid gap-x-6 gap-y-2 text-sm sm:grid-cols-[130px_1fr]">
              <dt className="text-muted">Account</dt>
              <dd className="min-w-0">
                <UserLink id={g.user.id} email={g.user.email} />
              </dd>
              <dt className="text-muted">Model</dt>
              <dd>
                {g.model} <span className="text-faint">({g.preset})</span>
              </dd>
              <dt className="text-muted">Platform job</dt>
              <dd className="break-all text-muted">
                {g.provider}: {g.requestId ?? "–"}
              </dd>
              {g.retryOf && (
                <>
                  <dt className="text-muted">Runs again</dt>
                  <dd>
                    <Link href={`/admin/generations/${g.retryOf}`} className="text-accent hover:underline">
                      the earlier job
                    </Link>
                  </dd>
                </>
              )}
              {g.error && (
                <>
                  <dt className="text-muted">Error</dt>
                  <dd className="text-danger">{g.error}</dd>
                </>
              )}
              {g.inputs && (
                <>
                  <dt className="text-muted">Inputs</dt>
                  <dd className="break-all text-[13px] text-muted">{JSON.stringify(g.inputs)}</dd>
                </>
              )}
            </dl>
          </Panel>

          <Panel title="Public link">
            {g.shareId ? (
              <div className="flex flex-wrap items-center justify-between gap-3">
                <div className="min-w-0 text-sm">
                  <a href={`/s/${g.shareId}`} target="_blank" rel="noreferrer" className="break-all text-accent hover:underline">
                    /s/{g.shareId}
                  </a>
                  <p className="mt-1 text-muted">
                    Shared {g.sharedAt ? ago(g.sharedAt) : ""}, {num(g.shareViews)} {g.shareViews === 1 ? "view" : "views"}, {num(g.likeCount)} {g.likeCount === 1 ? "like" : "likes"}
                  </p>
                  {g.official && (
                    <p className="mt-1" data-explore-official>
                      <span className="font-medium">Posted by TimeGennie</span>
                      <span className="text-muted">{g.publicTitle ? `: "${g.publicTitle}"` : ""}. Its page shows the words that made it.</span>
                    </p>
                  )}
                  {/* Who can find it (#T1553): Public is on Explore and may be indexed, Link only is neither. */}
                  <p className="mt-1" data-explore-state>
                    {g.listedAt ? (
                      <>
                        <span className="font-medium text-accent">Public</span> <span className="text-muted">on Explore since {ago(g.listedAt)}</span>
                      </>
                    ) : g.exploreBlockedAt ? (
                      <span className="text-muted">Link only. Taken off Explore by an admin {ago(g.exploreBlockedAt)}: the owner can&apos;t make it Public again.</span>
                    ) : (
                      <span className="text-muted">Link only: not on Explore, not indexed{g.fromPhoto ? " (made from an uploaded picture)" : ""}.</span>
                    )}
                  </p>
                </div>
                {g.listedAt && (
                  <form action={setExploreBlocked} className="w-full space-y-2 border-t border-line/60 pt-3">
                    <input type="hidden" name="id" value={g.id} />
                    <input type="hidden" name="block" value="1" />
                    <GroundFields defaultGround={reports.find((r) => !r.resolvedAt) ? groundForReport(reports.find((r) => !r.resolvedAt)!.reason) : "other"} />
                    <button className="btn-ghost px-4 py-2 text-sm">Take off Explore, keep the link, and email the owner</button>
                  </form>
                )}
                {!g.listedAt && g.exploreBlockedAt && (
                  <form action={setExploreBlocked} className="w-full border-t border-line/60 pt-3">
                    <input type="hidden" name="id" value={g.id} />
                    <input type="hidden" name="block" value="0" />
                    <button className="btn-ghost px-4 py-2 text-sm">Allow it on Explore again</button>
                  </form>
                )}
                <form action={setShareDisabled} className="w-full space-y-2">
                  <input type="hidden" name="id" value={g.id} />
                  <input type="hidden" name="disable" value="1" />
                  <GroundFields defaultGround={reports.find((r) => !r.resolvedAt) ? groundForReport(reports.find((r) => !r.resolvedAt)!.reason) : "other"} />
                  <button className={dangerButton}>Turn off the link and email the owner</button>
                </form>
              </div>
            ) : g.shareBlockedAt ? (
              <div className="flex flex-wrap items-center justify-between gap-3">
                <p className="text-sm text-muted">Turned off by an admin {ago(g.shareBlockedAt)}. The owner can&apos;t share it again.</p>
                <form action={setShareDisabled}>
                  <input type="hidden" name="id" value={g.id} />
                  <input type="hidden" name="disable" value="0" />
                  <button className="btn-ghost">Allow sharing</button>
                </form>
              </div>
            ) : (
              <p className="text-sm text-muted">Not shared.</p>
            )}
            {reports.length > 0 && (
              <ul className="mt-4 divide-y divide-line/60 border-t border-line/60">
                {reports.map((r) => (
                  <li key={r.id} className="flex flex-wrap items-start justify-between gap-3 py-3 text-sm">
                    <div className="min-w-0">
                      <p>
                        <span className="font-medium">{reportLabel(r.reason)}</span> <span className="text-muted">reported {ago(r.createdAt)}</span>
                      </p>
                      {r.details && <p className="mt-1 max-w-[70ch] whitespace-pre-wrap text-muted">{r.details}</p>}
                      {(r.name || r.email) && <p className="mt-1 text-faint">{[r.name, r.email].filter(Boolean).join(" · ")}</p>}
                      {r.goodFaith && <p className="mt-1 text-faint">Good-faith statement ticked</p>}
                    </div>
                    {r.resolvedAt ? (
                      <Status>{r.resolution === "disabled" ? "link turned off" : "dismissed"}</Status>
                    ) : (
                      <form action={dismissReport}>
                        <input type="hidden" name="id" value={r.id} />
                        <input type="hidden" name="back" value={`/admin/generations/${g.id}`} />
                        <button className="btn-ghost">Dismiss</button>
                      </form>
                    )}
                  </li>
                ))}
              </ul>
            )}
          </Panel>

          {!g.removedAt && (
            <Panel title="Support and safety">
              <div className="grid gap-4 lg:grid-cols-2">
                <form action={retryGeneration} className="space-y-2">
                  <input type="hidden" name="id" value={g.id} />
                  <p className="text-sm text-muted">Runs this job again and charges the user nothing. It costs about {usdCost(g.costUsd)} at the platform.</p>
                  <label className="block text-[13px] text-muted">
                    Why
                    <input name="note" required maxLength={500} placeholder="Render failed during an outage" className={`${input} mt-2 block w-full`} />
                  </label>
                  <button disabled={g.status !== "FAILED" && g.status !== "DONE"} className="btn-ghost">
                    Run again at our cost
                  </button>
                </form>
                <form action={removeGenerationFile} className="space-y-2">
                  <input type="hidden" name="id" value={g.id} />
                  <p className="text-sm text-muted">Deletes the file from the server and the owner&apos;s library, and stops any public link. The owner gets the reason by email.</p>
                  <GroundFields defaultGround={reports.find((r) => !r.resolvedAt) ? groundForReport(reports.find((r) => !r.resolvedAt)!.reason) : "other"} requireNote />
                  <button className={dangerButton}>Take the file down</button>
                </form>
              </div>
            </Panel>
          )}

          <Panel title="Credits" flush>
            <Table head={["What", { label: "Change", align: "right" }, "Note", { label: "When", align: "right" }]} empty={ledger.length ? undefined : "No credit changes: it was free."}>
              {ledger.map((l) => (
                <tr key={l.id}>
                  <td>{REASON[l.reason] ?? l.reason}</td>
                  <td className={`text-right tabular-nums ${l.amount > 0 ? "text-cyan" : ""}`}>
                    {l.amount > 0 ? "+" : "−"}
                    {num(Math.abs(l.amount))}
                  </td>
                  <td className="text-muted">{l.note}</td>
                  <td className="whitespace-nowrap text-right text-muted">{ago(l.createdAt)}</td>
                </tr>
              ))}
            </Table>
            {!g.free && g.credits > 0 && !refunded && (
              <form action={refundGeneration} className="flex flex-wrap items-end gap-2 border-t border-line/60 px-4 py-4">
                <input type="hidden" name="id" value={g.id} />
                <label className="min-w-56 flex-1 text-[13px] text-muted">
                  Refund {num(g.credits)} credits because
                  <input name="note" required placeholder="the output is broken" className={`${input} mt-2 block w-full`} />
                </label>
                <button className="btn-ghost">Refund</button>
              </form>
            )}
          </Panel>
        </div>
      </div>
    </>
  );
}
