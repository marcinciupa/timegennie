import { requireAdmin } from "@/lib/admin";
import { liveRevision, openDraft, revisionHistory } from "@/lib/configStore";
import { marginPct, netMargin, pct } from "@/lib/margin";
import { liveSlots } from "@/lib/modelConfig";
import { SLOT_IDS } from "@/lib/modelSlots";
import { defaultPricing, livePricing, previewPricing, type PricingData } from "@/lib/pricing";
import { discardPricing, publishPricingDraft, rollbackPricingVersion, savePricingDraft } from "../config-actions";
import { CodeField, Flash, PageHeader, Panel, Status, Table, ago, input, usdCost, when } from "../ui";
import { TimesField } from "./TimesField";

// What things cost in credits. The platform always says what a job costs us; these numbers decide what people pay.

const money = (n: number | null) => (n === null ? "–" : usdCost(n));
const times = (n: number | null) => (n === null ? undefined : `price = cost × ${n}`);
const SOURCE: Record<string, string> = { markup: "from markup", fixed: "fixed price", "below-floor": "below the floor, from markup" };

export default async function Pricing({ searchParams }: { searchParams: Promise<{ msg?: string; err?: string }> }) {
  const admin = await requireAdmin();
  const askCode = admin.enrolled && !admin.recent;
  const { msg, err } = await searchParams;
  const [live, liveRev, draft, history, slots] = await Promise.all([livePricing(), liveRevision("pricing"), openDraft("pricing"), revisionHistory("pricing"), liveSlots()]);
  const form: PricingData = draft ? { ...defaultPricing(), ...(draft.data as Partial<PricingData>) } : live;
  const preview = await previewPricing(form, slots);
  const lines = preview.lines;
  const models = [...new Set(SLOT_IDS.map((id) => slots[id].model))];

  return (
    <>
      <PageHeader title="Pricing" description="1 credit = $0.01. Cost always comes from the platform. A price is the cost times the markup, unless you set a fixed one. Margin is the part of the price we keep. Changes go through a draft." />
      <Flash msg={msg} err={err} />

      {draft && (
        <Panel title="Draft, not live yet" className="mb-4">
          <p className="text-sm text-muted">
            Saved {ago(draft.createdAt)} by {draft.createdBy}
            {draft.note ? `: ${draft.note}` : "."}
          </p>
          {preview.summary.length === 0 ? (
            <p className="mt-3 text-sm text-muted">This draft is the same as the live prices.</p>
          ) : (
            <ul className="mt-3 space-y-1 text-sm">
              {preview.summary.map((line) => (
                <li key={line}>{line}</li>
              ))}
            </ul>
          )}
          {preview.blocked.length > 0 && (
            <div role="alert" className="mt-3 space-y-1 rounded-[14px] border border-danger/40 bg-danger/[0.08] px-4 py-3 text-sm">
              {preview.blocked.map((b) => (
                <p key={b}>{b}</p>
              ))}
            </div>
          )}
          {preview.warnings.length > 0 && (
            <div className="mt-3 space-y-1 rounded-[14px] border border-[#f5c16c]/40 bg-[#f5c16c]/[0.08] px-4 py-3 text-sm">
              {preview.warnings.map((w) => (
                <p key={w}>{w}</p>
              ))}
            </div>
          )}
          <div className="mt-4 flex flex-wrap items-end gap-2">
            <form action={publishPricingDraft} className="flex min-w-64 flex-1 flex-wrap items-end gap-2">
              <label className="min-w-48 flex-1 text-[13px] text-muted">
                Why (kept in the log)
                <input name="reason" required maxLength={500} placeholder="Higher cost at the platform" className={`${input} mt-2 block w-full`} />
              </label>
              <CodeField needed={askCode} />
              <button disabled={preview.blocked.length > 0} className="btn-primary disabled:opacity-50">
                Publish
              </button>
            </form>
            <form action={discardPricing}>
              <button className="btn-ghost">Throw away</button>
            </form>
          </div>
        </Panel>
      )}

      {/* Keyed on the numbers it shows: once a draft is saved, thrown away or published, the boxes start from the new
          numbers. A box someone typed in keeps its text otherwise, and the next save would bring a thrown-away draft back. */}
      <form key={JSON.stringify(form)} action={savePricingDraft} className="space-y-4">
        <Panel title="General">
          <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-5">
            <TimesField label="Markup, ×" name="markup" min="0.1" defaultValue={form.markup} />
            <TimesField label="Margin floor, ×" name="marginFloor" min="1" defaultValue={form.marginFloor} />
            <label className="text-[13px] text-muted">
              Free images a day
              <input name="freeImagesPerDay" type="number" min="0" defaultValue={form.freeImagesPerDay} className={`${input} mt-2 block w-full`} />
            </label>
            <label className="text-[13px] text-muted">
              Credits at sign-up
              <input name="signupCredits" type="number" min="0" defaultValue={form.signupCredits} className={`${input} mt-2 block w-full`} />
            </label>
            <label className="text-[13px] text-muted">
              Credits valid, months
              <input name="validityMonths" type="number" min="1" defaultValue={form.validityMonths} className={`${input} mt-2 block w-full`} />
            </label>
          </div>
          <p className="mt-2 text-xs text-faint">No sale goes below the cost times the floor. A fixed price under it is refused here, and if the platform raises its price later, that job is charged from the markup and you get an alert.</p>
        </Panel>

        <Panel title="Price list" flush>
          <Table head={["Item", { label: "Cost", align: "right" }, { label: "Now", align: "right" }, { label: "Fixed price", align: "right" }, { label: "After", align: "right" }, { label: "Margin", align: "right" }, { label: "At best pack", align: "right" }, "How", { label: "Worst, net", align: "right" }]}>
            {lines.map((l) => (
              <tr key={l.item}>
                <td className="whitespace-nowrap">{l.label}</td>
                <td className="text-right tabular-nums text-muted">{l.error ? <span title={l.error}>no price</span> : money(l.costUsd)}</td>
                <td className="text-right tabular-nums">{l.before ?? "–"}</td>
                <td className="text-right">
                  <input aria-label={`Fixed price of ${l.label}`} name={`fixed:${l.item}`} type="number" min="1" step="1" defaultValue={form.fixed[l.item] ?? ""} placeholder="–" className={`${input} ml-auto block w-20 text-right`} />
                </td>
                <td className={`text-right tabular-nums ${l.raisedBy ? "text-[#f5c16c]" : ""}`}>
                  {l.after ?? "–"}
                  {l.raisedBy ? ` +${l.raisedBy}%` : ""}
                </td>
                <td className={`text-right tabular-nums ${l.margin !== null && l.margin < form.marginFloor ? "text-danger" : ""}`} title={times(l.margin)}>
                  {l.margin === null ? "–" : marginPct(l.margin)}
                </td>
                <td className={`text-right tabular-nums ${l.marginBestPack !== null && l.marginBestPack < 1 ? "text-danger" : "text-muted"}`} title={times(l.marginBestPack)}>
                  {l.marginBestPack === null ? "–" : marginPct(l.marginBestPack)}
                </td>
                <td className="whitespace-nowrap text-[13px] text-muted">{l.source ? SOURCE[l.source] : "–"}</td>
                {(() => {
                  // What is left after VAT, the extra credits of the $50 pack and card fees, for a buyer in the EU (lib/margin.ts).
                  const w = l.costUsd !== null && l.after ? netMargin(l.costUsd, l.after) : null;
                  return (
                    <td className={`text-right tabular-nums ${w !== null && w < 0.2 ? "text-danger" : "text-muted"}`} title="Kept from a buyer in the EU with the $50 pack, after VAT, the extra credits and card fees">
                      {pct(w)}
                    </td>
                  );
                })()}
              </tr>
            ))}
          </Table>
        </Panel>

        <Panel title="Packs">
          <input type="hidden" name="packCount" value={form.packs.length + 1} />
          <div className="space-y-2">
            {[...form.packs, { id: "", usd: "", credits: "", extra: "", tag: "" }].map((p, k) => (
              <div key={k} className="grid grid-cols-2 items-end gap-2 sm:grid-cols-[1fr_88px_104px_1.2fr_1.2fr_auto]">
                <label className="text-xs text-muted">
                  {k === form.packs.length ? "New pack, id" : "Id"}
                  <input name={`pack:${k}:id`} defaultValue={p.id} className={`${input} mt-1 block w-full`} />
                </label>
                <label className="text-xs text-muted">
                  Dollars
                  <input name={`pack:${k}:usd`} type="number" defaultValue={p.usd} className={`${input} mt-1 block w-full`} />
                </label>
                <label className="text-xs text-muted">
                  Credits
                  <input name={`pack:${k}:credits`} type="number" defaultValue={p.credits} className={`${input} mt-1 block w-full`} />
                </label>
                <label className="text-xs text-muted">
                  Extra label
                  <input name={`pack:${k}:extra`} defaultValue={p.extra ?? ""} className={`${input} mt-1 block w-full`} />
                </label>
                <label className="text-xs text-muted">
                  Tag
                  <input name={`pack:${k}:tag`} defaultValue={p.tag ?? ""} className={`${input} mt-1 block w-full`} />
                </label>
                <label className={`flex items-center gap-2 pb-2 text-xs text-muted ${k === form.packs.length ? "invisible" : ""}`}>
                  <input type="checkbox" name={`pack:${k}:remove`} className="accent-[var(--color-cta)]" /> Remove
                </label>
              </div>
            ))}
          </div>
          <div className="mt-3 grid gap-2 border-t border-line/60 pt-3 sm:grid-cols-[160px_160px_minmax(0,1fr)]">
            <label className="text-xs text-muted">
              Custom amount from, $
              <input name="customMinUsd" type="number" defaultValue={form.customMinUsd} className={`${input} mt-1 block w-full`} />
            </label>
            <label className="text-xs text-muted">
              Custom amount up to, $
              <input name="customMaxUsd" type="number" defaultValue={form.customMaxUsd} className={`${input} mt-1 block w-full`} />
            </label>
            <label className="text-xs text-muted">
              Extra on custom amounts, dollars=percent
              <input name="customTiers" defaultValue={form.customTiers.map((t) => `${t.fromUsd}=${t.percent}`).join(", ")} placeholder="25=10, 50=20" className={`${input} mt-1 block w-full`} />
            </label>
          </div>
          <p className="mt-2 text-xs text-faint">The landing and the credits page show these. Checkout sells them once Stripe is live.</p>
        </Panel>

        <Panel title="Markup per model">
          <div className="grid gap-x-8 gap-y-2 md:grid-cols-2 xl:grid-cols-3">
            {models.map((slug) => (
              <label key={slug} className="flex items-center justify-between gap-3 text-[13px] text-muted">
                <code className="min-w-0 truncate">{slug}</code>
                <input name={`modelMarkup:${slug}`} type="number" step="0.1" min="0.1" defaultValue={form.modelMarkups[slug] ?? ""} placeholder={`×${form.markup}`} className={`${input} w-24 shrink-0 text-right`} />
              </label>
            ))}
          </div>
          <p className="mt-2 text-xs text-faint">Empty uses the general markup.</p>
        </Panel>

        <div className="flex flex-wrap items-end gap-2">
          <label className="min-w-64 flex-1 text-[13px] text-muted">
            Why
            <input name="reason" maxLength={500} placeholder="Higher cost at the platform" className={`${input} mt-2 block w-full`} />
          </label>
          <button className="btn-primary">Save draft and preview</button>
        </div>
      </form>

      <Panel title="Published versions" className="mt-4" flush>
        <Table head={["When", "By", "Why", ""]} empty={history.length ? undefined : "Nothing published yet: prices follow the settings on the server."}>
          {history.map((h) => (
            <tr key={h.id}>
              <td className="whitespace-nowrap text-muted" title={h.publishedAt ? when(h.publishedAt) : undefined}>
                {h.publishedAt ? ago(h.publishedAt) : "–"}
              </td>
              <td className="max-w-[200px] truncate text-[13px]">{h.publishedBy}</td>
              <td className="text-[13px] text-muted">{h.note ?? "–"}</td>
              <td className="text-right">
                {h.id === liveRev?.id ? (
                  <Status tone="good">live</Status>
                ) : (
                  <form action={rollbackPricingVersion} className="flex items-end justify-end gap-2">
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
    </>
  );
}
