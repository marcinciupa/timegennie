import "server-only";
import { isAdminEmail } from "./adminEmails";
import { planJob } from "./jobs";
import { IMAGE_MODES, MENU_MODES, STANDARD_IMAGE, isImageItem, type MenuMode, type Resolution } from "./menu";
import { liveMenu, liveSlots } from "./modelConfig";
import { livePricing } from "./pricing";
import { prisma } from "./prisma";

// What one person may pick: Fast and Premium, then the menu (lib/menu.ts); admins also see the entries still for admins
// only. Image mode has Standard (the free images), then the menu's image models. The form reads it through GET /api/menu,
// Claude and ChatGPT through the MCP tool list_models. "From" is priced by the same planner as a quote, so it is what
// the cheapest job on the model costs: the shortest video at the lowest resolution, or one picture from text, in 9:16.

export interface MenuModel {
  id: string;
  kind: "video" | "image";
  label: string;
  blurb: string;
  modes: MenuMode[];
  lengths: number[];
  resolutions: Resolution[];
  maxPictures?: number; // image: the most pictures an edit starts from
  from: number | null; // credits: the shortest text-to-video at the lowest resolution, or a picture from text; 9:16
  free?: boolean; // Standard: its pictures are free up to the daily number
  adminsOnly: boolean;
}

export async function menuFor(userId: string | null): Promise<MenuModel[]> {
  const email = userId ? (await prisma.user.findUnique({ where: { id: userId }, select: { email: true } }))?.email : null;
  const admin = isAdminEmail(email);
  const [slots, menu, pricing] = await Promise.all([liveSlots(), liveMenu(), livePricing()]);
  const who = userId ?? "anonymous";
  const from = async (body: Parameters<typeof planJob>[1]) => {
    const r = await planJob(who, body, { resolveInputs: false }).catch(() => null);
    return r?.ok ? r.plan.credits : null;
  };
  const models: MenuModel[] = [];
  for (const id of ["fast", "premium"] as const) {
    if (!slots[id].enabled) continue;
    models.push({
      id,
      kind: "video",
      label: id === "fast" ? "Fast" : "Premium",
      blurb: id === "fast" ? "Quick drafts, about 1 min" : "Sharper motion, about 2 min",
      modes: [...MENU_MODES],
      lengths: [5, 10],
      resolutions: [],
      from: await from({ kind: "text-to-video", preset: id, seconds: 5, aspect: "9:16" }),
      adminsOnly: false,
    });
  }
  const visible = menu.filter((m) => m.enabled && (m.audience === "everyone" || admin));
  for (const m of visible.filter((x) => !isImageItem(x))) {
    models.push({
      id: m.id,
      kind: "video",
      label: m.label,
      blurb: m.blurb,
      modes: m.modes,
      lengths: m.lengths,
      resolutions: m.resolutions,
      from: await from({ kind: "text-to-video", model: m.id, resolution: m.resolutions[0], seconds: m.lengths[0], aspect: "9:16" }),
      adminsOnly: m.audience === "admins",
    });
  }
  if (slots.image.enabled)
    models.push({
      id: STANDARD_IMAGE,
      kind: "image",
      label: "Standard",
      blurb: pricing.freeImagesPerDay > 0 ? `${pricing.freeImagesPerDay} free a day` : "Quick pictures",
      modes: [...IMAGE_MODES],
      lengths: [],
      resolutions: [],
      maxPictures: 2,
      from: await from({ kind: "image", aspect: "9:16" }),
      free: pricing.freeImagesPerDay > 0,
      adminsOnly: false,
    });
  for (const m of visible.filter(isImageItem)) {
    // A quote reads no files: one made-up picture id prices an edit, for a model that only edits.
    const body = { kind: "image" as const, model: m.id, aspect: "9:16" as const, ...(m.modes.includes("image") ? {} : { imageUploadIds: ["quote"] }) };
    models.push({
      id: m.id,
      kind: "image",
      label: m.label,
      blurb: m.blurb,
      modes: m.modes,
      lengths: [],
      resolutions: [],
      ...(m.modes.includes("edit") ? { maxPictures: m.maxPictures ?? 2 } : {}),
      from: await from(body),
      adminsOnly: m.audience === "admins",
    });
  }
  return models;
}
