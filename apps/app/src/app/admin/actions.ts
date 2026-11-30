"use server";

import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { prisma } from "@/lib/prisma";
import { adminLog, panelActor, type Actor } from "@/lib/admin";
import { confirmSensitive } from "@/lib/adminFactor";
import { KeyError, createKey, revokeAllKeys, revokeKey } from "@/lib/adminKeys";
import * as ops from "@/lib/adminOps";
import { OpError } from "@/lib/opError";
import { normalizeCode, randomCode } from "@/lib/promo";
import { notifyReportDecision } from "@/lib/moderation";
import { refundPurchase } from "@/lib/payments";

// Every action re-checks the admin (server actions are public endpoints). The work itself is in lib/adminOps.ts,
// shared with the API, and writes the AdminLog there.

async function admin(): Promise<Actor> {
  const a = await panelActor();
  if (!a) throw new Error("Not allowed");
  return a;
}

// Success comes back as ?msg=, a refusal as ?err= (shown in red, and the codes sheet reopens on it).
const back = (path: string, msg: string, bad = false) => redirect(`${path}?${bad ? "err" : "msg"}=${encodeURIComponent(msg)}`);

/** Runs an operation; a refusal goes back to the page as a message. */
async function attempt<T>(path: string, f: () => Promise<T>): Promise<T> {
  try {
    return await f();
  } catch (e) {
    if (e instanceof OpError) back(path, e.message, true);
    throw e;
  }
}

const field = (form: FormData, name: string) => String(form.get(name) ?? "").trim();

// ─── Accounts ───

export async function adjustCredits(form: FormData) {
  const a = await admin();
  const userId = field(form, "userId");
  const path = `/admin/users/${userId}`;
  // Above what a key may move at once, the panel asks for the code again.
  const r = await attempt(path, async () => {
    const size = Math.abs(Number(form.get("amount")));
    if (size > ops.KEY_CREDITS_AT_ONCE || (await ops.creditsMovedInPanel()) + size > ops.KEY_CREDITS_A_DAY) await confirmSensitive(a, field(form, "code"));
    return ops.adjustCredits(a, { userId, amount: Number(form.get("amount")), note: field(form, "note") });
  });
  revalidatePath(path);
  if ("balance" in r) back(path, `${(r.amount ?? 0) > 0 ? "Added" : "Removed"} ${Math.abs(r.amount ?? 0)} credits. Balance: ${r.balance}.`);
}

export async function setBlocked(form: FormData) {
  const a = await admin();
  const userId = field(form, "userId");
  const path = `/admin/users/${userId}`;
  const block = form.get("block") === "1";
  const r = await attempt(path, () => ops.setBlocked(a, { userId, block, ground: form.get("ground"), note: field(form, "note") }));
  revalidatePath(path);
  if ("mailed" in r) back(path, block ? `Account blocked.${r.mailed ? " The owner got an email with the reason." : " No email sent (check SMTP)."}` : "Account unblocked.");
}

export async function addUserNote(form: FormData) {
  const a = await admin();
  const userId = field(form, "userId");
  const path = `/admin/users/${userId}`;
  await attempt(path, () => ops.addNote(a, { userId, text: field(form, "text") }));
  revalidatePath(path);
  back(path, "Note saved.");
}

export async function removeUserNote(form: FormData) {
  const a = await admin();
  const path = `/admin/users/${field(form, "userId")}`;
  await attempt(path, () => ops.deleteNote(a, field(form, "id")));
  revalidatePath(path);
  back(path, "Note deleted.");
}

export async function setUserFreeImages(form: FormData) {
  const a = await admin();
  const userId = field(form, "userId");
  const path = `/admin/users/${userId}`;
  const raw = field(form, "perDay");
  await attempt(path, () => ops.setFreeImageLimit(a, { userId, perDay: raw === "" ? null : Number(raw) }));
  revalidatePath(path);
  back(path, raw === "" ? "This account follows the general number again." : `This account now gets ${raw} free images a day.`);
}

export async function signOutUser(form: FormData) {
  const a = await admin();
  const userId = field(form, "userId");
  const path = `/admin/users/${userId}`;
  await attempt(path, () => ops.signOutEverywhere(a, { userId }));
  revalidatePath(path);
  back(path, "Signed out on every device. A new sign-in works as usual.");
}

export async function clearUserNickname(form: FormData) {
  const a = await admin();
  const userId = field(form, "userId");
  const path = `/admin/users/${userId}`;
  await attempt(path, () => ops.clearNickname(a, { userId }));
  revalidatePath(path);
  back(path, "Nickname cleared. Their shared pages show no name until they pick another.");
}

export async function revokeUserConnection(form: FormData) {
  const a = await admin();
  const userId = field(form, "userId");
  const path = `/admin/users/${userId}`;
  await attempt(path, () => ops.revokeConnection(a, { userId, clientId: field(form, "clientId") }));
  revalidatePath(path);
  back(path, "Connection turned off.");
}

export async function removeAccount(form: FormData) {
  const a = await admin();
  const userId = field(form, "userId");
  const r = await attempt(`/admin/users/${userId}`, async () => {
    await confirmSensitive(a, field(form, "code"));
    return ops.deleteAccount(a, { userId, confirmEmail: field(form, "confirm"), note: field(form, "note") });
  });
  revalidatePath("/admin/users");
  back("/admin/users", `Account deleted, with ${r.filesRemoved} files. Payment records and the action log stay.`);
}

// ─── API keys ───

export interface KeyFormState {
  key?: string;
  name?: string;
  error?: string;
}

/** Answers with the key itself instead of a redirect: a URL would put it in logs and in the browser's history. */
export async function createApiKey(_prev: KeyFormState, form: FormData): Promise<KeyFormState> {
  const a = await admin();
  try {
    await confirmSensitive(a, field(form, "code"));
    const k = await createKey(a, { name: field(form, "name"), scopes: form.getAll("scope"), ips: field(form, "ips"), days: Number(form.get("days")) });
    revalidatePath("/admin/keys");
    return { key: k.value, name: field(form, "name") };
  } catch (e) {
    if (e instanceof KeyError || e instanceof OpError) return { error: e.message };
    throw e;
  }
}

export async function revokeApiKey(form: FormData) {
  const a = await admin();
  const ok = await revokeKey(a, field(form, "id"));
  revalidatePath("/admin/keys");
  back("/admin/keys", ok ? "Key revoked. It stopped working at once." : "That key was already revoked.", !ok);
}

export async function revokeAllApiKeys() {
  const a = await admin();
  const n = await revokeAllKeys(a);
  revalidatePath("/admin/keys");
  back("/admin/keys", n ? `All ${n} keys revoked. They stopped working at once.` : "No live keys to revoke.");
}

// ─── Codes ───

export async function createCampaign(form: FormData) {
  const a = await admin();
  await attempt("/admin/codes", () => confirmSensitive(a, field(form, "code"))); // codes are credits waiting to be claimed
  const name = String(form.get("name") ?? "").trim();
  const kind = form.get("kind") === "discount" ? "discount" : "credits";
  const usd = Number(form.get("usd"));
  const percent = Math.trunc(Number(form.get("percent")));
  const mode = form.get("mode") === "shared" ? "shared" : "batch";
  const count = Math.trunc(Number(form.get("count")));
  const custom = normalizeCode(String(form.get("code") ?? ""));
  const maxUsesRaw = String(form.get("maxUses") ?? "").trim();
  const maxUses = maxUsesRaw ? Math.trunc(Number(maxUsesRaw)) : null;
  const expires = String(form.get("expiresAt") ?? "");
  const newAccountsOnly = form.get("newAccountsOnly") === "on";
  const fail = (m: string) => back("/admin/codes", m, true);

  if (!name) fail("Give the campaign a name, e.g. “Discord September”.");
  if (kind === "credits" && !(usd > 0 && usd <= 1000)) fail("Amount: between $0.01 and $1,000.");
  if (kind === "discount" && !(percent >= 1 && percent <= 90)) fail("Discount: between 1% and 90%.");
  if (mode === "batch" && !(count >= 1 && count <= 1000)) fail("Number of codes: 1 to 1,000.");
  if (mode === "shared" && custom && (custom.length < 4 || custom.length > 32)) fail("A custom code needs 4–32 letters or digits.");
  if (mode === "shared" && maxUses !== null && !(maxUses >= 1)) fail("Max uses: a positive number, or empty for no limit.");
  if (mode === "shared" && custom && (await prisma.promoCode.findUnique({ where: { code: custom } }))) fail(`The code ${custom} already exists.`);

  const camp = await prisma.$transaction(async (tx) => {
    const c = await tx.promoCampaign.create({
      data: {
        name,
        kind,
        credits: kind === "credits" ? Math.round(usd * 100) : null,
        percentOff: kind === "discount" ? percent : null,
        newAccountsOnly,
        expiresAt: expires ? new Date(`${expires}T23:59:59Z`) : null,
        createdBy: a.email,
      },
    });
    if (mode === "shared") {
      await tx.promoCode.create({ data: { code: custom || randomCode(), campaignId: c.id, maxUses } });
    } else {
      // 31^10 possible codes: a collision is practically impossible, skipDuplicates covers it anyway.
      const codes = new Set<string>();
      while (codes.size < count) codes.add(randomCode());
      await tx.promoCode.createMany({ data: [...codes].map((code) => ({ code, campaignId: c.id, maxUses: 1 })), skipDuplicates: true });
    }
    return c;
  });
  await adminLog(a, "promo.create", camp.id, { name, kind, usd, percent, mode, count, maxUses, expires, newAccountsOnly });
  revalidatePath("/admin/codes");
  redirect(`/admin/codes/${camp.id}`);
}

export async function toggleCampaign(form: FormData) {
  const a = await admin();
  const id = String(form.get("id"));
  const off = form.get("off") === "1";
  await prisma.promoCampaign.update({ where: { id }, data: { disabledAt: off ? new Date() : null } });
  await adminLog(a, off ? "promo.disable" : "promo.enable", id);
  revalidatePath(`/admin/codes/${id}`);
  back(`/admin/codes/${id}`, off ? "Campaign turned off: none of its codes work now." : "Campaign turned on.");
}

export async function toggleCode(form: FormData) {
  const a = await admin();
  const id = String(form.get("id"));
  const off = form.get("off") === "1";
  const c = await prisma.promoCode.update({ where: { id }, data: { disabledAt: off ? new Date() : null } });
  await adminLog(a, off ? "code.disable" : "code.enable", id);
  revalidatePath(`/admin/codes/${c.campaignId}`);
  back(`/admin/codes/${c.campaignId}`, off ? "Code turned off." : "Code turned on.");
}

// ─── Generations ───

export async function refundGeneration(form: FormData) {
  const a = await admin();
  const id = field(form, "id");
  const path = `/admin/generations/${id}`;
  const r = await attempt(path, () => ops.refundGeneration(a, { id, note: field(form, "note") }));
  revalidatePath(path);
  back(path, `Refunded ${r.credits} credits.`);
}

export async function removeGenerationFile(form: FormData) {
  const a = await admin();
  const id = field(form, "id");
  const path = `/admin/generations/${id}`;
  const r = await attempt(path, () => ops.removeGeneration(a, { id, ground: form.get("ground"), note: field(form, "note") }));
  revalidatePath(path);
  if ("mailed" in r) back(path, `File taken down${r.alsoRemoved ? `, with ${r.alsoRemoved} made from it` : ""}.${r.mailed ? " The owner got an email with the reason." : " No email sent (check SMTP)."}`);
}

export async function retryGeneration(form: FormData) {
  const a = await admin();
  const id = field(form, "id");
  const r = await attempt(`/admin/generations/${id}`, () => ops.retryGeneration(a, { id, note: field(form, "note") }));
  revalidatePath(`/admin/generations/${id}`);
  redirect(`/admin/generations/${r.id}?msg=${encodeURIComponent("Running again at our cost. Nothing is charged to the user.")}`);
}

export async function setEffectPaused(form: FormData) {
  const a = await admin();
  const id = String(form.get("id"));
  const pause = form.get("pause") === "1";
  const note = String(form.get("note") ?? "").trim() || null;
  if (pause) await prisma.effectSetting.upsert({ where: { id }, create: { id, pausedBy: a.email, note }, update: { pausedBy: a.email, note, pausedAt: new Date() } });
  else await prisma.effectSetting.deleteMany({ where: { id } });
  await adminLog(a, pause ? "effect.pause" : "effect.resume", id, note ? { note } : undefined);
  revalidatePath("/admin/effects");
  back("/admin/effects", pause ? `${id} paused: hidden in the app and refused over MCP.` : `${id} is live again.`);
}

// Where a moderation action came from (generation page or reports list); only admin pages, never an outside URL.
const adminPath = (v: FormDataEntryValue | null, fallback: string) => {
  const p = String(v ?? "");
  return /^\/admin(\/[\w-]+)*$/.test(p) ? p : fallback;
};

export async function setShareDisabled(form: FormData) {
  const a = await admin();
  const id = field(form, "id");
  const disable = form.get("disable") === "1";
  const path = adminPath(form.get("back"), `/admin/generations/${id}`);
  const r = await attempt(path, () => ops.setShareDisabled(a, { id, disable, ground: form.get("ground"), note: field(form, "note") }));
  revalidatePath(path);
  if ("mailed" in r) back(path, disable ? `Link turned off. The owner can't share it again.${r.mailed ? " They got an email with the reason." : " No email sent (check SMTP)."}` : "Sharing allowed again.");
}

export async function setExploreBlocked(form: FormData) {
  const a = await admin();
  const id = field(form, "id");
  const block = form.get("block") === "1";
  const path = adminPath(form.get("back"), `/admin/generations/${id}`);
  const r = await attempt(path, () => ops.setExploreBlocked(a, { id, block, ground: form.get("ground"), note: field(form, "note") }));
  revalidatePath(path);
  if ("mailed" in r)
    back(path, block ? `Taken off Explore. The link still works; the owner can't make it Public again.${r.mailed ? " They got an email with the reason." : " No email sent (check SMTP)."}` : "It can be made Public again. The owner decides.");
}

export async function dismissReport(form: FormData) {
  const a = await admin();
  const id = String(form.get("id"));
  const path = adminPath(form.get("back"), "/admin/reports");
  const rep = await prisma.shareReport.findUnique({ where: { id }, select: { email: true } });
  const r = await prisma.shareReport.updateMany({ where: { id, resolvedAt: null }, data: { resolvedAt: new Date(), resolvedBy: a.email, resolution: "dismissed" } });
  if (r.count !== 1) back(path, "That report is already closed.", true);
  if (rep?.email) await notifyReportDecision([rep.email], "dismissed"); // DSA art. 16(5)
  await adminLog(a, "report.dismiss", id);
  revalidatePath(path);
  back(path, "Report dismissed. The link stays on.");
}

// ─── Payments ───

/** A refund through Stripe: money first, then the credits of that purchase and a credit note on its invoice (lib/payments.ts). */
export async function refundPayment(form: FormData) {
  const a = await admin();
  const path = "/admin/payments";
  const r = await attempt(path, async () => {
    await confirmSensitive(a, field(form, "code"));
    const usd = Number(field(form, "usd").replace(/[$,\s]/g, ""));
    if (!Number.isFinite(usd)) throw new OpError("Enter the amount in dollars, for example 12.50.");
    return refundPurchase(a, { id: field(form, "id"), cents: Math.round(usd * 100), note: field(form, "note") });
  });
  revalidatePath(path);
  back(path, `Refunded $${(r.cents / 100).toFixed(2)}${r.status === "pending" ? " (Stripe: pending)" : ""}. What is left of that purchase's credits came off, and the invoice gets a credit note.`);
}
