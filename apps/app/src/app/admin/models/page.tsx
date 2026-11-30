import { requireAdmin } from "@/lib/admin";
import { liveRevision, openDraft, revisionHistory } from "@/lib/configStore";
import { marginPct } from "@/lib/margin";
import { effectsUsing, listCatalog, liveMenu, liveSlots, menuDraftOrLive, menuPrices, modelStats, previewModels, recentSamples, type ModelsPreview } from "@/lib/modelConfig";
import type { MenuItem } from "@/lib/menu";
import { MenuPanel } from "./MenuPanel";
import { DEFAULT_SLOTS, SLOT_IDS, SLOT_INFO, type SlotConfig, type SlotId } from "@/lib/modelSlots";
import { ASPECTS } from "@/lib/presets";
import Link from "next/link";
import { discardModelDraft, publishModelDraft, rollbackModelVersion, runSlotSample, saveSlotDraft, syncModels, toggleSlot } from "../config-actions";
import { CodeField, Flash, PageHeader, Panel, Status, Table, Thumb, ago, input, jobTone, num, thumbOf, usdCost, when } from "../ui";

// What runs behind each place in the product. People choose Fast or Premium; this page decides what that means.

function limitsLine(limits: unknown): string {
  const L = (limits ?? {}) as Record<string, number | string[] | null>;
  const parts: string[] = [];
  if (L.min_width && L.max_width) parts.push(`${L.min_width}–${L.max_width} px`);
  const step = L.dimension_multiple ?? L.resolution_step;
  if (step) parts.push(`multiples of ${step}`);
  if (L.max_pixels) parts.push(`${num(L.max_pixels as number)} px at most`);
  if (L.max_frames) parts.push(`${L.min_frames}–${L.max_frames} frames`);
  if (L.max_fps) parts.push(`${L.max_fps} fps`);
  if (L.max_steps) parts.push(`steps ${L.min_steps}–${L.max_steps}`);
  if (Array.isArray(L.quality_options) && L.quality_options.length) parts.push(`quality ${L.quality_options.join("/")}`);
  if (L.max_scale) parts.push(`scale ${L.min_scale}–${L.max_scale}`);
  if (L.max_video_duration_seconds) parts.push(`videos up to ${L.max_video_duration_seconds} s`);
  if (L.max_text) parts.push(`text up to ${num(L.max_text as number)}`);
  return parts.join(", ") || "No limits given";
}

const num2 = (v: number | undefined) => (v === undefined ? "" : String(v));

export default async function Models({ searchParams }: { searchParams: Promise<{ msg?: string; err?: string }> }) {
  const admin = await requireAdmin();
  const askCode = admin.enrolled && !admin.recent;
  const { msg, err } = await searchParams;
  const [slots, catalog, draft, live, history, samples, week, month, menuItems, liveMenuItems] = await Promise.all([
    liveSlots(),
    listCatalog(),
    openDraft("models"),
    liveRevision("models"),
    revisionHistory("models"),
    recentSamples(24),
    modelStats(7),
    modelStats(30),
    menuDraftOrLive(),
    liveMenu(),
  ]);
  const draftSlots = ((draft?.data as { slots?: Partial<Record<SlotId, SlotConfig>> } | null)?.slots ?? {}) as Partial<Record<SlotId, SlotConfig>>;
  const draftMenuItems = (draft?.data as { menu?: MenuItem[] } | null)?.menu;
  let preview: ModelsPreview | null = null;
  let previewFailed = false;
  if (draft) preview = await previewModels(draftSlots, draftMenuItems).catch(() => ((previewFailed = true), null));
  // Without a draft, the menu's own checks and samples still show: the same preview on what runs now.
  const menuPreview = preview ?? (await previewModels({}, undefined).catch(() => null));
  const prices = await menuPrices(menuItems, admin.id).catch(() => []);
  const changed = preview?.slots.filter((s) => s.changed) ?? [];
  const menuChanged = preview?.menu.filter((m) => m.changed) ?? [];
  const known = new Set(catalog.map((m) => m.slug));

  return (
    <>
      <PageHeader
        title="Models"
        description="People pick Fast or Premium. Here you decide which model that means. A change works from the next job, after a sample has passed."
        actions={
          <form action={syncModels}>
            <button className="btn-ghost">Read the catalog</button>
          </form>
        }
      />
      <Flash msg={msg} err={err} />
      {!catalog.length && (
        <p role="status" className="mb-6 rounded-xl border border-line-strong bg-raised px-4 py-2 text-sm text-muted">
          The catalog is empty. Read it once to see what the platform offers and to check changes against model limits.
        </p>
      )}

      {draft && (
        <Panel title="Draft, not live yet" className="mb-4">
          <p className="text-sm text-muted">
            Saved {ago(draft.createdAt)} by {draft.createdBy}
            {draft.note ? `: ${draft.note}` : "."}
          </p>
          {previewFailed && <p className="mt-3 text-sm text-danger">The platform did not answer, so the effect on prices can&apos;t be shown.</p>}
          {preview && (
            <>
              <ul className="mt-3 space-y-2 text-sm">
                {changed.length === 0 && menuChanged.length === 0 && <li className="text-muted">This draft is the same as what runs now.</li>}
                {menuChanged.map((m) => (
                  <li key={`menu-${m.item.id}`}>
                    <span className="font-medium">Menu: {m.item.label}</span>{" "}
                    {m.removed ? "comes off the form" : !m.before ? `is added, ${m.item.audience === "everyone" ? "for everyone" : "for admins only"}` : `changes${m.item.audience !== m.before.audience ? `, now ${m.item.audience === "everyone" ? "for everyone" : "for admins only"}` : ""}${m.item.enabled !== m.before.enabled ? (m.item.enabled ? ", back on" : ", paused") : ""}`}
                  </li>
                ))}
                {changed.map((s) => (
                  <li key={s.slot}>
                    <span className="font-medium">{s.label}</span>: <code className="text-[13px]">{s.before.enabled ? s.before.model : "paused"}</code> becomes <code className="text-[13px]">{s.after.enabled ? s.after.model : "paused"}</code>
                    {s.effects > 0 && <span className="text-muted">. {s.effects} effects use this place, and their clips were made on the old model</span>}
                    {s.sample && (
                      <span className="ml-2">
                        <Status tone={jobTone(s.sample.status)}>sample {s.sample.status.toLowerCase()}</Status>
                      </span>
                    )}
                  </li>
                ))}
              </ul>
              {preview.blocked.length > 0 && (
                <div role="alert" className="mt-3 space-y-1 rounded-[14px] border border-danger/40 bg-danger/[0.08] px-4 py-3 text-sm">
                  {preview.blocked.map((b) => (
                    <p key={b}>{b}</p>
                  ))}
                </div>
              )}
              {changed.length > 0 && (
                <div className="mt-4">
                  <Table head={["What people pay", { label: "Now", align: "right" }, { label: "After", align: "right" }, { label: "Cost", align: "right" }, { label: "Margin", align: "right" }]}>
                    {preview.prices
                      .filter((p) => p.before !== p.after)
                      .map((p) => (
                        <tr key={p.item}>
                          <td>{p.label}</td>
                          <td className="text-right tabular-nums">{p.before ?? "–"}</td>
                          <td className="text-right tabular-nums">{p.after ?? "–"}</td>
                          <td className="text-right tabular-nums">{p.costUsd === null ? "–" : usdCost(p.costUsd)}</td>
                          <td className="text-right tabular-nums" title={p.margin === null ? undefined : `price = cost × ${p.margin}`}>
                            {p.margin === null ? "–" : marginPct(p.margin)}
                          </td>
                        </tr>
                      ))}
                  </Table>
                </div>
              )}
              <div className="mt-4 flex flex-wrap items-end gap-2">
                <form action={publishModelDraft} className="flex min-w-64 flex-1 flex-wrap items-end gap-2">
                  <label className="min-w-48 flex-1 text-[13px] text-muted">
                    Why (kept in the log)
                    <input name="reason" required maxLength={500} placeholder="New version of the model" className={`${input} mt-2 block w-full`} />
                  </label>
                  <CodeField needed={askCode} />
                  <button disabled={preview.blocked.length > 0} className="btn-primary disabled:opacity-50">
                    Publish
                  </button>
                </form>
                <form action={discardModelDraft}>
                  <button className="btn-ghost">Throw away</button>
                </form>
              </div>
            </>
          )}
        </Panel>
      )}

      <Panel title="Places in the product" flush>
        <ul className="divide-y divide-line/60">
          {SLOT_IDS.map((id) => {
            const info = SLOT_INFO[id];
            const s = slots[id];
            const form: SlotConfig = draftSlots[id] ?? s;
            const row = catalog.find((m) => m.provider === s.provider && m.slug === s.model);
            const stat = week.find((w) => w.model === s.model);
            const choices = catalog.filter((m) => !m.goneAt && info.needs.every((t) => m.types.includes(t)));
            const sizes = form.sizes ?? DEFAULT_SLOTS[id].sizes;
            const fx = effectsUsing(id);
            return (
              <li key={id}>
                <details data-slot={id}>
                  <summary className="grid cursor-pointer list-none grid-cols-[minmax(0,1fr)_auto] items-center gap-x-4 gap-y-1 px-4 py-4 transition hover:bg-raised/40 md:grid-cols-[minmax(0,1.1fr)_minmax(0,1.2fr)_110px_minmax(0,1fr)]">
                    <span className="min-w-0 max-md:col-start-1 max-md:row-start-1">
                      <span className="block font-medium">{info.label}</span>
                      <span className="block truncate text-xs text-faint">{info.note}</span>
                    </span>
                    <code className="min-w-0 truncate text-[13px] text-muted max-md:col-span-2 max-md:row-start-2">{s.model}</code>
                    <span className="max-md:col-start-2 max-md:row-start-1">{s.enabled ? <Status tone="good">on</Status> : <Status tone="bad">paused</Status>}</span>
                    <span className="text-xs text-faint max-md:col-span-2 max-md:row-start-3">
                      {stat ? `${num(stat.jobs)} jobs in 7 days, ${stat.jobs ? Math.round((stat.failed / stat.jobs) * 100) : 0}% failed` : "No jobs in 7 days"}
                      {fx > 0 ? `, ${fx} effects` : ""}
                    </span>
                  </summary>
                  <div className="space-y-4 border-t border-line/60 bg-bg/40 px-4 py-4">
                    <p className="text-[13px] text-muted">Limits of {s.model}: {row ? limitsLine(row.limits) : "read the catalog to see them"}.</p>
                    {/* Keyed on what it shows, like the price form: after a draft is thrown away the boxes show what runs, not the draft. */}
                    <form key={JSON.stringify(form)} className="space-y-3">
                      <input type="hidden" name="slot" value={id} />
                      <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
                        <label className="text-[13px] text-muted sm:col-span-2">
                          Model
                          <select name="model" defaultValue={form.model} className={`${input} mt-2 block w-full`}>
                            {!known.has(form.model) && <option value={form.model}>{form.model}</option>}
                            {catalog.some((m) => m.slug === form.model) && !choices.some((m) => m.slug === form.model) && <option value={form.model}>{form.model} (does not fit)</option>}
                            {choices.map((m) => (
                              <option key={m.slug} value={m.slug}>
                                {m.name} ({m.slug})
                              </option>
                            ))}
                          </select>
                        </label>
                        {info.shape === "image" && (
                          <>
                            <label className="text-[13px] text-muted">
                              Steps
                              <input name="steps" type="number" defaultValue={num2(form.steps)} className={`${input} mt-2 block w-full`} />
                            </label>
                            <label className="text-[13px] text-muted">
                              Quality
                              <input name="quality" defaultValue={form.quality ?? ""} className={`${input} mt-2 block w-full`} />
                            </label>
                          </>
                        )}
                        {(info.shape === "video" || info.shape === "talking") && (
                          <label className="text-[13px] text-muted">
                            Frames per second
                            <input name="fps" type="number" defaultValue={num2(form.fps)} className={`${input} mt-2 block w-full`} />
                          </label>
                        )}
                        {info.shape === "video" && (
                          <>
                            <label className="text-[13px] text-muted">
                              Frames, 5 s
                              <input name="frames5" type="number" defaultValue={num2(form.frames?.["5"])} className={`${input} mt-2 block w-full`} />
                            </label>
                            <label className="text-[13px] text-muted">
                              Frames, 10 s
                              <input name="frames10" type="number" defaultValue={num2(form.frames?.["10"])} className={`${input} mt-2 block w-full`} />
                            </label>
                          </>
                        )}
                        {info.shape === "talking" && (
                          <label className="text-[13px] text-muted">
                            Frames, most
                            <input name="framesMax" type="number" defaultValue={num2(form.frames?.max)} className={`${input} mt-2 block w-full`} />
                          </label>
                        )}
                        {info.shape === "upscale" && (
                          <label className="text-[13px] text-muted">
                            Scale
                            <input name="scale" type="number" defaultValue={num2(form.scale)} className={`${input} mt-2 block w-full`} />
                          </label>
                        )}
                      </div>
                      {sizes && info.shape !== "voice" && info.shape !== "upscale" && (
                        <div className="grid gap-3 sm:grid-cols-3">
                          {ASPECTS.map((a) => (
                            <fieldset key={a}>
                              <legend className="text-[13px] text-muted">{a}, width × height</legend>
                              <div className="mt-2 flex items-center gap-2">
                                <input aria-label={`${a} width`} name={`w:${a}`} type="number" defaultValue={sizes[a][0]} className={`${input} w-full`} />
                                <input aria-label={`${a} height`} name={`h:${a}`} type="number" defaultValue={sizes[a][1]} className={`${input} w-full`} />
                              </div>
                            </fieldset>
                          ))}
                        </div>
                      )}
                      <div className="grid gap-3 sm:grid-cols-2">
                        <label className="text-[13px] text-muted">
                          Why
                          <input name="reason" maxLength={500} placeholder="New version of the model" className={`${input} mt-2 block w-full`} />
                        </label>
                        <label className="text-[13px] text-muted">
                          Sample prompt (optional)
                          <input name="prompt" maxLength={500} placeholder="We use a fox in the snow" className={`${input} mt-2 block w-full`} />
                        </label>
                      </div>
                      <div className="flex flex-wrap gap-2">
                        <button formAction={runSlotSample} className="btn-ghost">
                          Run a sample
                        </button>
                        <button formAction={saveSlotDraft} className="btn-ghost">
                          Save to draft
                        </button>
                      </div>
                    </form>
                    <form action={toggleSlot} className="flex flex-wrap items-center gap-3 border-t border-line/60 pt-3">
                      <input type="hidden" name="slot" value={id} />
                      <input type="hidden" name="enabled" value={s.enabled ? "0" : "1"} />
                      <p className="min-w-48 flex-1 text-[13px] text-muted">{s.enabled ? "Pausing works at once, with no draft: people see a clear message instead of a failed job." : "People see “paused” here. Turn it back on when the model works again."}</p>
                      <button className="btn-ghost">{s.enabled ? "Pause now" : "Turn back on"}</button>
                    </form>
                  </div>
                </details>
              </li>
            );
          })}
        </ul>
      </Panel>

      <MenuPanel
        items={menuItems}
        live={liveMenuItems}
        draft={!!draftMenuItems}
        lines={menuPreview?.menu ?? []}
        prices={prices}
        catalog={catalog.filter((m) => !m.goneAt && ["txt2video", "img2video", "txt2img", "img2img"].some((t) => m.types.includes(t)))}
        stats={week}
      />

      <Panel title="Samples" className="mt-4" flush>
        <Table head={["", "Place", "Model", "Status", { label: "Cost", align: "right" }, { label: "When", align: "right" }]} empty={samples.length ? undefined : "No samples yet. Open a place above and run one."}>
          {samples.map((g) => {
            const sample = (g.inputs as { sample?: { slot?: string; resolution?: string } } | null)?.sample;
            const slot = sample?.slot;
            const onMenu = slot?.startsWith("menu:") ? menuItems.find((m) => `menu:${m.id}` === slot) : undefined;
            return (
              <tr key={g.id}>
                <td className="w-12">
                  <Link href={`/admin/generations/${g.id}`} aria-label="Open">
                    <Thumb src={thumbOf(g)} />
                  </Link>
                </td>
                <td>
                  {slot && slot in SLOT_INFO
                    ? SLOT_INFO[slot as SlotId].label
                    : slot?.startsWith("menu:")
                      ? g.kind === "image"
                        ? `Menu: ${onMenu?.label ?? slot.slice(5)}, a picture`
                        : `Menu: ${onMenu?.label ?? slot.slice(5)}${sample?.resolution ? `, ${sample.resolution}` : ""}, ${g.seconds} s`
                      : "–"}
                </td>
                <td className="max-w-[260px] truncate">
                  <code className="text-[13px] text-muted">{g.model}</code>
                </td>
                <td>
                  <Status tone={jobTone(g.status)} pulse={g.status !== "DONE" && g.status !== "FAILED"}>
                    {g.status.toLowerCase()}
                  </Status>
                  {g.error && <span className="ml-2 text-xs text-danger">{g.error}</span>}
                </td>
                <td className="text-right tabular-nums">{usdCost(g.costUsd)}</td>
                <td className="whitespace-nowrap text-right text-muted">{ago(g.createdAt)}</td>
              </tr>
            );
          })}
        </Table>
      </Panel>

      <div className="mt-4 grid gap-4 xl:grid-cols-2">
        {[
          { title: "Last 7 days", rows: week },
          { title: "Last 30 days", rows: month },
        ].map(({ title, rows }) => (
          <Panel key={title} title={title} flush>
            <Table head={["Model", { label: "Jobs", align: "right" }, { label: "Failed", align: "right" }, { label: "Takes", align: "right" }, { label: "Quoted", align: "right" }, { label: "Cost", align: "right" }]} empty={rows.length ? undefined : "No jobs."}>
              {rows.map((r) => (
                <tr key={`${r.provider}:${r.model}`}>
                  <td className="max-w-[240px] truncate">
                    <Link href={`/admin/generations?model=${encodeURIComponent(r.model)}&days=${title.includes("30") ? "30" : "7"}`} className="text-[13px] hover:text-accent">
                      {r.model}
                    </Link>
                  </td>
                  <td className="text-right tabular-nums">{num(r.jobs)}</td>
                  <td className={`text-right tabular-nums ${r.failed ? "text-danger" : ""}`}>{r.jobs ? `${Math.round((r.failed / r.jobs) * 100)}%` : "–"}</td>
                  <td className="text-right tabular-nums text-muted">{r.avgSeconds === null ? "–" : r.avgSeconds < 90 ? `${r.avgSeconds} s` : `${Math.round(r.avgSeconds / 60)} min`}</td>
                  <td className="text-right tabular-nums text-muted">{usdCost(r.quotedUsd)}</td>
                  {/* What the platform billed; ~ while some amounts still settle (external models report an estimate first). */}
                  <td className="text-right tabular-nums" title={r.estimated ? `${num(r.estimated)} of these amounts ${r.estimated > 1 ? "are" : "is"} still the platform's estimate` : "billed"}>
                    {r.estimated ? "~" : ""}
                    {usdCost(r.costUsd)}
                  </td>
                </tr>
              ))}
            </Table>
          </Panel>
        ))}
      </div>

      <Panel title="Published versions" className="mt-4" flush>
        <Table head={["When", "By", "Why", ""]} empty={history.length ? undefined : "Nothing published yet: everything runs on the built-in settings."}>
          {history.map((h) => (
            <tr key={h.id}>
              <td className="whitespace-nowrap text-muted" title={h.publishedAt ? when(h.publishedAt) : undefined}>
                {h.publishedAt ? ago(h.publishedAt) : "–"}
              </td>
              <td className="max-w-[200px] truncate text-[13px]">{h.publishedBy}</td>
              <td className="text-[13px] text-muted">{h.note ?? "–"}</td>
              <td className="text-right">
                {h.id === live?.id ? (
                  <Status tone="good">live</Status>
                ) : (
                  <form action={rollbackModelVersion} className="flex items-end justify-end gap-2">
                    <input type="hidden" name="id" value={h.id} />
                    <CodeField needed={askCode} />
                    <button className="btn-ghost">Go back to this</button>
                  </form>
                )}
              </td>
            </tr>
          ))}
        </Table>
      </Panel>

      <Panel title={`Catalog, ${catalog.filter((m) => !m.goneAt).length} models`} className="mt-4" flush>
        <Table head={["Model", "Can do", "Limits", "Status", { label: "First seen", align: "right" }]} empty={catalog.length ? undefined : "Read the catalog to fill this list."}>
          {catalog.map((m) => {
            const fresh = Date.now() - m.firstSeenAt.getTime() < 14 * 86_400_000 && catalog.some((o) => o.firstSeenAt.getTime() < m.firstSeenAt.getTime());
            return (
              <tr key={`${m.provider}:${m.slug}`}>
                <td className="max-w-[260px]">
                  <span className="block truncate">{m.name}</span>
                  <code className="block truncate text-xs text-faint">{m.slug}</code>
                </td>
                <td className="max-w-[180px] text-[13px] text-muted">{m.types.join(", ")}</td>
                <td className="max-w-[320px] text-[13px] text-muted">{limitsLine(m.limits)}</td>
                <td>{m.goneAt ? <Status tone="bad">withdrawn</Status> : fresh ? <Status tone="good">new</Status> : <Status>{m.status === "test_model" ? "external" : "listed"}</Status>}</td>
                <td className="whitespace-nowrap text-right text-muted">{ago(m.firstSeenAt)}</td>
              </tr>
            );
          })}
        </Table>
      </Panel>
    </>
  );
}
