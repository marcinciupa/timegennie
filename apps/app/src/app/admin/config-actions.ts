"use server";

import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { panelActor, type Actor } from "@/lib/admin";
import { confirmSensitive } from "@/lib/adminFactor";
import { discardModelsDraft, draftMenu, draftModels, menuDraftOrLive, publishModels, rollbackModels, runSample, setMenuItemEnabled, setSlotEnabled, syncCatalog } from "@/lib/modelConfig";
import { imageMenuItemFor, menuItemFor, type CatalogLimits } from "@/lib/menu";
import { prisma } from "@/lib/prisma";
import { SLOT_INFO, isSlot, type SlotConfig } from "@/lib/modelSlots";
import { OpError } from "@/lib/opError";
import { ASPECTS } from "@/lib/presets";
import { usdCost } from "@/lib/money";
import { discardPricingDraft, draftPricing, publishPricing, rollbackPricing, PRICE_ITEMS, type Pack, type PricingPatch } from "@/lib/pricing";

// The Models and Pricing pages. Same operations as the API, in lib/modelConfig.ts and lib/pricing.ts.

async function admin(): Promise<Actor> {
  const a = await panelActor();
  if (!a) throw new Error("Not allowed");
  return a;
}

const back = (path: string, msg: string, bad = false) => redirect(`${path}?${bad ? "err" : "msg"}=${encodeURIComponent(msg)}`);

async function attempt<T>(path: string, f: () => Promise<T>): Promise<T> {
  try {
    return await f();
  } catch (e) {
    if (e instanceof OpError) back(path, e.message, true);
    const msg = (e as Error).message ?? "";
    if (/deAPI|fetch failed/i.test(msg)) back(path, "The platform did not answer. Nothing changed.", true);
    throw e;
  }
}

const field = (form: FormData, name: string) => String(form.get(name) ?? "").trim();
const MODELS = "/admin/models";
const PRICING = "/admin/pricing";

// ─── Models ───

export async function syncModels() {
  const a = await admin();
  const r = await attempt(MODELS, () => syncCatalog(a));
  revalidatePath(MODELS);
  const parts = [`${r.total} models`];
  if (r.added.length) parts.push(`new: ${r.added.join(", ")}`);
  if (r.gone.length) parts.push(`withdrawn: ${r.gone.join(", ")}`);
  back(MODELS, `Catalog read. ${parts.join("; ")}.`);
}

function slotFromForm(form: FormData): { slot: string; settings: Partial<SlotConfig> } {
  const slot = field(form, "slot");
  if (!isSlot(slot)) throw new OpError("Unknown place.");
  const shape = SLOT_INFO[slot].shape;
  const settings: Partial<SlotConfig> = { model: field(form, "model") };
  const n = (name: string) => (field(form, name) === "" ? undefined : Number(field(form, name)));
  if (shape === "image") {
    settings.steps = n("steps");
    settings.quality = field(form, "quality") || undefined;
  }
  if (shape === "video" || shape === "talking") {
    settings.fps = n("fps");
    settings.frames = shape === "talking" ? { max: n("framesMax") ?? 0 } : { "5": n("frames5") ?? 0, "10": n("frames10") ?? 0 };
  }
  if (shape === "image" || shape === "video" || shape === "talking") {
    settings.sizes = Object.fromEntries(ASPECTS.map((a) => [a, [n(`w:${a}`) ?? 0, n(`h:${a}`) ?? 0]])) as SlotConfig["sizes"];
  }
  if (shape === "upscale") settings.scale = n("scale");
  return { slot, settings };
}

export async function saveSlotDraft(form: FormData) {
  const a = await admin();
  const r = await attempt(MODELS, async () => {
    const { slot, settings } = slotFromForm(form);
    return draftModels(a, { [slot]: settings }, { reason: field(form, "reason") || null });
  });
  revalidatePath(MODELS);
  back(MODELS, r.blocked.length ? `Draft saved. Before it can go live: ${r.blocked[0]}` : "Draft saved. Nothing stops it from going live.");
}

export async function runSlotSample(form: FormData) {
  const a = await admin();
  const r = await attempt(MODELS, async () => {
    const { slot, settings } = slotFromForm(form);
    return runSample(a, { slot, settings, prompt: field(form, "prompt") }, { reason: field(form, "reason") || null });
  });
  revalidatePath(MODELS);
  if ("id" in r) back(MODELS, `Sample started on ${r.model}. It costs about ${usdCost(r.costUsd)} and appears below when it is done.`);
}

export async function discardModelDraft() {
  const a = await admin();
  await attempt(MODELS, () => discardModelsDraft(a));
  revalidatePath(MODELS);
  back(MODELS, "Draft thrown away.");
}

export async function publishModelDraft(form: FormData) {
  const a = await admin();
  const reason = field(form, "reason");
  if (!reason) back(MODELS, "Add a reason: why this change.", true);
  await attempt(MODELS, async () => {
    await confirmSensitive(a, field(form, "code"));
    return publishModels(a, { reason });
  });
  revalidatePath(MODELS);
  back(MODELS, "Published. It works from the next job.");
}

export async function rollbackModelVersion(form: FormData) {
  const a = await admin();
  await attempt(MODELS, async () => {
    await confirmSensitive(a, field(form, "code"));
    return rollbackModels(a, { revisionId: field(form, "id") }, { reason: field(form, "reason") || "Back to an earlier version" });
  });
  revalidatePath(MODELS);
  back(MODELS, "Back on the earlier version. It works from the next job.");
}

export async function toggleSlot(form: FormData) {
  const a = await admin();
  const enabled = form.get("enabled") === "1";
  const slot = field(form, "slot");
  await attempt(MODELS, () => setSlotEnabled(a, { slot, enabled }, { reason: field(form, "reason") || (enabled ? "Turned back on in the panel" : "Paused in the panel") }));
  revalidatePath(MODELS);
  back(MODELS, enabled ? "Back on." : "Paused. People see a clear message instead of a failed job.");
}

// ─── The menu of models (lib/menu.ts): the whole list goes into the models draft, so Publish covers it ───

const numberList = (v: string) =>
  v
    .split(/[,\s]+/)
    .filter(Boolean)
    .map(Number);

/** One entry from its form. lib/modelConfig.ts checks every field. */
function menuItemFromForm(form: FormData) {
  const markup = field(form, "markup").replace(/^×/, "");
  const maxCredits = field(form, "maxCredits").replace(/[,\s]/g, "");
  if (field(form, "kind") === "image")
    return {
      id: field(form, "id"),
      label: field(form, "label"),
      blurb: field(form, "blurb"),
      provider: field(form, "provider") || "deapi",
      model: field(form, "model"),
      kind: "image",
      modes: form.getAll("modes").map(String),
      ...(field(form, "steps") ? { steps: Number(field(form, "steps")) } : {}),
      ...(field(form, "quality") ? { quality: field(form, "quality") } : {}),
      // Only a model that edits starts from pictures.
      ...(form.getAll("modes").includes("edit") && field(form, "maxPictures") ? { maxPictures: Number(field(form, "maxPictures")) } : {}),
      ...(markup ? { markup: Number(markup) } : {}),
      ...(maxCredits ? { maxCredits: Number(maxCredits) } : {}),
      audience: field(form, "audience") === "everyone" ? "everyone" : "admins",
      enabled: form.get("enabled") === "1",
    };
  return {
    id: field(form, "id"),
    label: field(form, "label"),
    blurb: field(form, "blurb"),
    provider: field(form, "provider") || "deapi",
    model: field(form, "model"),
    modes: form.getAll("modes").map(String),
    lengths: numberList(field(form, "lengths")),
    resolutions: form.getAll("resolutions").map(String),
    fps: Number(field(form, "fps") || 24),
    ...(markup ? { markup: Number(markup) } : {}),
    ...(maxCredits ? { maxCredits: Number(maxCredits) } : {}),
    audience: field(form, "audience") === "everyone" ? "everyone" : "admins",
    enabled: form.get("enabled") === "1",
    sizes: (() => {
      try {
        return JSON.parse(field(form, "sizes") || "{}");
      } catch {
        throw new OpError("The sizes of this entry could not be read. Reload the page and try again.");
      }
    })(),
  };
}

export async function saveMenuItem(form: FormData) {
  const a = await admin();
  const r = await attempt(MODELS, async () => {
    const was = field(form, "was");
    const item = menuItemFromForm(form);
    const menu = await menuDraftOrLive();
    const at = menu.findIndex((m) => m.id === was);
    const next = at === -1 ? [...menu, item] : menu.map((m, i) => (i === at ? item : m));
    return draftMenu(a, next, { reason: field(form, "reason") || `Menu: ${item.label}` });
  });
  revalidatePath(MODELS);
  if ("draftId" in r) back(MODELS, r.blocked.length ? `Saved in the draft. Before publishing: ${r.blocked[0]}` : "Saved in the draft. Publish it at the top of the page.", r.blocked.length > 0);
}

export async function addMenuModel(form: FormData) {
  const a = await admin();
  const r = await attempt(MODELS, async () => {
    const [provider, slug] = field(form, "model").split(":");
    const row = provider && slug ? await prisma.providerModel.findUnique({ where: { provider_slug: { provider, slug } } }) : null;
    if (!row) throw new OpError("Pick a model from the catalog.");
    const menu = await menuDraftOrLive();
    if (menu.some((m) => m.provider === provider && m.model === slug)) throw new OpError(`${row.name} is already on the menu.`);
    const limits = { types: row.types, limits: row.limits as CatalogLimits["limits"], features: row.features as CatalogLimits["features"] };
    // A model that makes videos goes on as a video model; one that only makes pictures, as an image model (stage 4).
    const video = row.types.includes("txt2video") || row.types.includes("img2video");
    if (!video && !row.types.includes("txt2img") && !row.types.includes("img2img")) throw new OpError(`${row.name} makes neither videos nor pictures.`);
    const item = video ? menuItemFor(provider, slug, row.name, limits) : imageMenuItemFor(provider, slug, row.name, limits);
    while (menu.some((m) => m.id === item.id)) item.id = `${item.id.slice(0, 27)}-${Math.floor(Math.random() * 90 + 10)}`;
    return draftMenu(a, [...menu, item], { reason: `Menu: add ${row.name}` });
  });
  revalidatePath(MODELS);
  if ("draftId" in r) back(MODELS, "Added to the draft, for admins only. Name it, check what it offers, run a sample, then publish.");
}

export async function removeMenuItem(form: FormData) {
  const a = await admin();
  const id = field(form, "id");
  const r = await attempt(MODELS, async () => draftMenu(a, (await menuDraftOrLive()).filter((m) => m.id !== id), { reason: `Menu: remove ${id}` }));
  revalidatePath(MODELS);
  if ("draftId" in r) back(MODELS, "Taken off in the draft. Publish to take it off the form.");
}

export async function toggleMenuItem(form: FormData) {
  const a = await admin();
  const enabled = form.get("enabled") === "1";
  await attempt(MODELS, () => setMenuItemEnabled(a, { id: field(form, "id"), enabled }, { reason: enabled ? "Turned back on in the panel" : "Paused in the panel" }));
  revalidatePath(MODELS);
  back(MODELS, enabled ? "Back on." : "Paused. People see a clear message instead of a failed job.");
}

export async function runMenuItemSample(form: FormData) {
  const a = await admin();
  const r = await attempt(MODELS, () => runSample(a, { slot: `menu:${field(form, "id")}`, resolution: field(form, "resolution") || undefined, prompt: field(form, "prompt") }, { reason: field(form, "reason") || null }));
  revalidatePath(MODELS);
  if ("id" in r) back(MODELS, `Sample started on ${r.model}. It costs about ${usdCost(r.costUsd)} and appears below when it is done.`);
}

// ─── Prices ───

export async function savePricingDraft(form: FormData) {
  const a = await admin();
  const r = await attempt(PRICING, async () => {
    const n = (name: string) => (field(form, name) === "" ? undefined : Number(field(form, name)));
    const rules = PRICE_ITEMS.map((i) => {
      const v = field(form, `fixed:${i.id}`);
      return { item: i.id, credits: v === "" ? null : Number(v) };
    });
    const packs: Pack[] = [];
    for (let k = 0; k < Number(form.get("packCount") ?? 0); k++) {
      if (form.get(`pack:${k}:remove`) === "on" || !field(form, `pack:${k}:id`)) continue;
      packs.push({
        id: field(form, `pack:${k}:id`),
        usd: Number(field(form, `pack:${k}:usd`)),
        credits: Number(field(form, `pack:${k}:credits`)),
        extra: field(form, `pack:${k}:extra`) || null,
        tag: field(form, `pack:${k}:tag`) || null,
      });
    }
    const modelMarkups: Record<string, number | null> = {};
    for (const [name, v] of form.entries()) {
      if (!name.startsWith("modelMarkup:")) continue;
      const slug = name.slice("modelMarkup:".length);
      modelMarkups[slug] = String(v).trim() === "" ? null : Number(v);
    }
    const customTiers = field(form, "customTiers")
      .split(",")
      .map((t) => t.trim())
      .filter(Boolean)
      .map((t) => {
        const [fromUsd, percent] = t.split("=").map(Number);
        return { fromUsd, percent };
      });
    const patch: PricingPatch = {
      customTiers,
      markup: n("markup"),
      marginFloor: n("marginFloor"),
      freeImagesPerDay: n("freeImagesPerDay"),
      signupCredits: n("signupCredits"),
      validityMonths: n("validityMonths"),
      customMinUsd: n("customMinUsd"),
      customMaxUsd: n("customMaxUsd"),
      rules,
      modelMarkups,
      packs,
    };
    return draftPricing(a, patch, { reason: field(form, "reason") || null });
  });
  revalidatePath(PRICING);
  back(PRICING, r.blocked.length ? `Draft saved. Before it can go live: ${r.blocked[0]}` : "Draft saved. See the new prices below, then publish.");
}

export async function discardPricing() {
  const a = await admin();
  await attempt(PRICING, () => discardPricingDraft(a));
  revalidatePath(PRICING);
  back(PRICING, "Draft thrown away.");
}

export async function publishPricingDraft(form: FormData) {
  const a = await admin();
  const reason = field(form, "reason");
  if (!reason) back(PRICING, "Add a reason: why this change.", true);
  await attempt(PRICING, async () => {
    await confirmSensitive(a, field(form, "code"));
    return publishPricing(a, { reason });
  });
  revalidatePath(PRICING);
  back(PRICING, "Published. New jobs use these prices, and the landing follows within a few minutes.");
}

export async function rollbackPricingVersion(form: FormData) {
  const a = await admin();
  await attempt(PRICING, async () => {
    await confirmSensitive(a, field(form, "code"));
    return rollbackPricing(a, { revisionId: field(form, "id") }, { reason: field(form, "reason") || "Back to an earlier version" });
  });
  revalidatePath(PRICING);
  back(PRICING, "Back on the earlier prices.");
}
