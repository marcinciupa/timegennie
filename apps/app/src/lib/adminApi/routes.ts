import "server-only";
import { adminLog } from "../admin";
import { SCOPES, type Scope } from "../adminKeys";
import { KEY_CREDITS_A_DAY, KEY_CREDITS_AT_ONCE, addNote, adjustCredits, listConnections, refundGeneration, removeGeneration, revokeConnection, setBlocked, setExploreBlocked, setFreeImageLimit, setShareDisabled, signOutEverywhere } from "../adminOps";
import { CSV_MAX_ROWS, GEN_CSV_HEAD, asUserFilter, asUserSort, csv, genCsvRow, genSummary, generationWhere, listLog, listUsers, systemState } from "../adminQueries";
import { liveRevision, openDraft, revisionHistory } from "../configStore";
import { unusedPurchased } from "../credits";
import { countriesOf } from "../geo";
import { discardModelsDraft, draftMenu, draftModels, listCatalog, liveMenu, liveSlots, menuPrices, modelStats, previewModels, publishModels, recentSamples, rollbackModels, runSample, setMenuItemEnabled, setSlotEnabled, syncCatalog, type ModelsPatch } from "../modelConfig";
import { SLOT_IDS, SLOT_INFO } from "../modelSlots";
import { OpError } from "../opError";
import { runPriceWatch, watchDays, watchOf, watchState } from "../priceWatch";
import { PRICE_ITEMS, PRICING_PATCH_FIELDS, discardPricingDraft, draftPricing, livePricing, previewPricing, publishPricing, rollbackPricing, defaultPricing, type PricingData, type PricingPatch } from "../pricing";
import { prisma } from "../prisma";
import type { Ctx } from "./gateway";

// Every route of /api/admin/v1. The gateway finds a route here, so a route can't exist outside its checks.
// What a key can never do is simply not on this list: make a key, change the admin list, read provider keys,
// delete an account, refund money through Stripe, download everything at once.

export interface Route {
  method: "GET" | "POST" | "PUT" | "DELETE";
  path: string;
  scope: Scope;
  summary: string;
  query?: string[];
  /** What a write may carry in its body, besides the reason. Anything else is refused. */
  body?: string[];
  handler: (c: Ctx) => Promise<unknown>;
}

// "Never everything at once": the pages and the rate limit would still allow a slow copy of the whole table, so each key
// gets this many rows of people's data a day. One process, so the counter can live in memory.
const ROWS_A_DAY = 20_000;
const g = globalThis as unknown as { __gtAdminRows?: Map<string, { day: number; rows: number }> };
const rowsRead = (g.__gtAdminRows ??= new Map());
function spendRows(c: Ctx, rows: number) {
  const id = c.actor.kind === "key" ? c.actor.keyId : "panel";
  const day = Math.floor(Date.now() / 86_400_000);
  const seen = rowsRead.get(id);
  const so = seen?.day === day ? seen.rows : 0;
  if (so + rows > ROWS_A_DAY) throw new OpError(`This key read ${so.toLocaleString("en-US")} rows today, and the limit is ${ROWS_A_DAY.toLocaleString("en-US")}. For more, use the panel.`, 429);
  rowsRead.set(id, { day, rows: so + rows });
}

/** `read` sees that a job has a file, not where: a list of addresses would open everyone's work. */
const jobView = (c: Ctx, g: Parameters<typeof genSummary>[0]) => {
  const { file, ...rest } = genSummary(g);
  return c.scopes.includes("read:prompts") ? { ...rest, file } : { ...rest, hasFile: !!file };
};

/** A search that looks inside prompts is a read of prompts. */
const logPromptSearch = async (c: Ctx) => {
  if (c.query.get("q") && c.scopes.includes("read:prompts")) await adminLog(c.actor, "generation.prompt-search");
};

const notFound = (what: string) => new OpError(`${what} does not exist.`, 404);

function pageOf(q: URLSearchParams, most = 100) {
  const page = Number(q.get("page") ?? 1);
  const limit = Number(q.get("limit") ?? 50);
  if (!Number.isInteger(page) || page < 1) throw new OpError("page must be a whole number from 1.");
  if (!Number.isInteger(limit) || limit < 1 || limit > most) throw new OpError(`limit must be a whole number from 1 to ${most}.`);
  return { page, limit };
}

function daysOf(q: URLSearchParams, fallback: number | null = 7) {
  const raw = q.get("days");
  if (raw === null) return fallback;
  if (raw === "all") return null;
  const d = Number(raw);
  if (!Number.isInteger(d) || d < 1 || d > 365) throw new OpError("days must be a whole number from 1 to 365, or all.");
  return d;
}

const str = (v: unknown) => (typeof v === "string" ? v : "");
const asBool = (v: unknown, name: string) => {
  if (typeof v !== "boolean") throw new OpError(`${name} must be true or false.`);
  return v;
};
const opts = (c: Ctx) => ({ dryRun: c.dryRun, reason: c.reason });

const genFilter = (c: Ctx) => ({
  kind: c.query.get("kind") ?? undefined,
  status: c.query.get("status") ?? undefined,
  platform: c.query.get("platform") ?? undefined,
  effect: c.query.get("effect") ?? undefined,
  preset: c.query.get("preset") ?? undefined,
  model: c.query.get("model") ?? undefined,
  user: c.query.get("user") ?? undefined,
  days: daysOf(c.query),
  q: c.query.get("q") ?? undefined,
  prompts: c.scopes.includes("read:prompts"),
  shared: c.query.get("shared") ?? undefined,
});

const GEN_QUERY = ["kind", "status", "platform", "effect", "preset", "model", "user", "days", "q", "shared"];

export const ROUTES: Route[] = [
  // ─── This key ───
  {
    method: "GET",
    path: "",
    scope: "read",
    summary: "What this key is and what it can do.",
    handler: async (c) => ({
      key: c.keyName,
      owner: c.actor.email,
      expiresAt: c.keyExpiresAt,
      scopes: c.scopes,
      allScopes: SCOPES,
      limits: { readsAMinute: 60, writesAMinute: 10, creditsAtOnce: KEY_CREDITS_AT_ONCE, creditsADay: KEY_CREDITS_A_DAY },
      routes: ROUTES.map((r) => ({ method: r.method, path: `/api/admin/v1${r.path ? `/${r.path}` : ""}`, scope: r.scope, summary: r.summary, query: r.query ?? [], allowed: c.scopes.includes(r.scope) })),
    }),
  },

  // ─── Accounts ───
  {
    method: "GET",
    path: "users",
    scope: "read",
    summary: "Accounts, 100 a page at most.",
    query: ["q", "filter", "sort", "page", "limit"],
    handler: async (c) => {
      const { page, limit } = pageOf(c.query);
      const { total, rows } = await listUsers({ q: c.query.get("q") ?? undefined, filter: asUserFilter(c.query.get("filter")), sort: asUserSort(c.query.get("sort")), page, limit });
      spendRows(c, rows.length);
      const countries = await countriesOf(rows.map((u) => u.lastIp));
      return { total, page, limit, users: rows.map((u) => ({ ...u, lastIpCountry: u.lastIp ? (countries.get(u.lastIp) ?? null) : null })) };
    },
  },
  {
    method: "GET",
    path: "users/:id",
    scope: "read",
    summary: "One account: balance, credit lots, notes, connections, IP addresses.",
    handler: async (c) => {
      const id = c.params.id;
      const u = await prisma.user.findUnique({ where: { id } });
      if (!u) throw notFound("That account");
      const [lots, notes, connections, made, used, cost, ips] = await Promise.all([
        prisma.creditLot.findMany({ where: { userId: id, remaining: { gt: 0 } }, orderBy: { expiresAt: "asc" }, select: { source: true, amount: true, remaining: true, expiresAt: true } }),
        prisma.adminNote.findMany({ where: { userId: id }, orderBy: { createdAt: "desc" }, select: { id: true, text: true, author: true, createdAt: true } }),
        listConnections(id),
        prisma.generation.count({ where: { userId: id, platform: { not: "sample" } } }),
        prisma.creditEntry.aggregate({ where: { userId: id, reason: { in: ["GENERATION", "REFUND"] } }, _sum: { amount: true } }),
        prisma.generation.aggregate({ where: { userId: id, status: "DONE" }, _sum: { costUsd: true } }),
        prisma.userIp.findMany({ where: { userId: id }, orderBy: { lastSeenAt: "desc" }, select: { ip: true, firstSeenAt: true, lastSeenAt: true } }),
      ]);
      const allLots = await prisma.creditLot.findMany({ where: { userId: id } });
      const countries = await countriesOf(ips.map((x) => x.ip));
      return {
        id: u.id,
        email: u.email,
        name: u.name,
        credits: u.credits,
        refundableCredits: unusedPurchased(allLots),
        platform: u.platform,
        createdAt: u.createdAt,
        blockedAt: u.blockedAt,
        freeImagesPerDay: u.freeImagesPerDay,
        sessionsValidFrom: u.sessionsValidFrom,
        termsVersion: u.termsVersion,
        made,
        creditsUsed: -(used._sum.amount ?? 0),
        costUsd: cost._sum.costUsd ?? 0,
        lots,
        notes,
        connections,
        ips: ips.map((x) => ({ ...x, country: countries.get(x.ip) ?? null })), // two-letter code from DB-IP (lib/geo.ts)
      };
    },
  },
  {
    method: "GET",
    path: "users/:id/ledger",
    scope: "read",
    summary: "One account's credit history.",
    query: ["page", "limit"],
    handler: async (c) => {
      const { page, limit } = pageOf(c.query);
      const where = { userId: c.params.id };
      const [total, entries] = await Promise.all([prisma.creditEntry.count({ where }), prisma.creditEntry.findMany({ where, orderBy: { createdAt: "desc" }, skip: (page - 1) * limit, take: limit })]);
      return { total, page, limit, entries };
    },
  },
  {
    method: "POST",
    path: "users/:id/credits",
    body: ["amount"],
    scope: "write:credits",
    summary: "Add credits, or remove them with a minus: { amount, reason }.",
    handler: (c) => adjustCredits(c.actor, { userId: c.params.id, amount: Number(c.body.amount), note: c.reason ?? "" }, opts(c)),
  },
  {
    method: "POST",
    path: "users/:id/block",
    body: ["block", "ground", "note"],
    scope: "write:users",
    summary: "Block or unblock: { block, ground, note, reason }. A block emails the owner the reason.",
    handler: (c) => setBlocked(c.actor, { userId: c.params.id, block: asBool(c.body.block, "block"), ground: c.body.ground, note: str(c.body.note) }, opts(c)),
  },
  {
    method: "POST",
    path: "users/:id/notes",
    body: ["text"],
    scope: "write:users",
    summary: "Add a staff note: { text, reason }.",
    handler: (c) => addNote(c.actor, { userId: c.params.id, text: str(c.body.text) }, opts(c)),
  },
  {
    method: "PUT",
    path: "users/:id/free-images",
    body: ["perDay"],
    scope: "write:users",
    summary: "This account's own free images a day: { perDay, reason }. perDay null goes back to the general number.",
    handler: (c) => setFreeImageLimit(c.actor, { userId: c.params.id, perDay: c.body.perDay === null ? null : Number(c.body.perDay) }, opts(c)),
  },
  {
    method: "POST",
    path: "users/:id/sign-out",
    body: [],
    scope: "write:users",
    summary: "Sign this account out on every device: { reason }.",
    handler: (c) => signOutEverywhere(c.actor, { userId: c.params.id }, opts(c)),
  },
  {
    method: "POST",
    path: "users/:id/connections/:clientId/revoke",
    body: [],
    scope: "write:users",
    summary: "Turn off one Claude or ChatGPT connection: { reason }.",
    handler: (c) => revokeConnection(c.actor, { userId: c.params.id, clientId: c.params.clientId }, opts(c)),
  },

  // ─── Generations ───
  {
    method: "GET",
    path: "generations",
    scope: "read",
    summary: "Jobs from every account, without prompts. Samples only with platform=sample. q searches ids and email, and prompts with read:prompts.",
    query: [...GEN_QUERY, "page", "limit"],
    handler: async (c) => {
      const { page, limit } = pageOf(c.query);
      const where = generationWhere(genFilter(c));
      const [total, sums, rows] = await Promise.all([
        prisma.generation.count({ where }),
        prisma.generation.aggregate({ where, _sum: { credits: true, costUsd: true } }),
        prisma.generation.findMany({ where, orderBy: { createdAt: "desc" }, skip: (page - 1) * limit, take: limit, include: { user: { select: { email: true } } } }),
      ]);
      spendRows(c, rows.length);
      await logPromptSearch(c);
      return { total, page, limit, credits: sums._sum.credits ?? 0, costUsd: sums._sum.costUsd ?? 0, generations: rows.map((g) => jobView(c, g)) };
    },
  },
  {
    method: "GET",
    path: "generations.csv",
    scope: "read",
    summary: "The same list as CSV for accounting: no prompts, no email, 10,000 rows at most.",
    query: GEN_QUERY,
    handler: async (c) => {
      const rows = await prisma.generation.findMany({ where: generationWhere(genFilter(c)), orderBy: { createdAt: "desc" }, take: CSV_MAX_ROWS });
      spendRows(c, rows.length);
      await logPromptSearch(c);
      await adminLog(c.actor, "generations.csv", undefined, { rows: rows.length });
      return new Response(csv([GEN_CSV_HEAD, ...rows.map((g) => genCsvRow(genSummary(g)))]), { headers: { "Content-Type": "text/csv; charset=utf-8", "Cache-Control": "no-store" } });
    },
  },
  {
    method: "GET",
    path: "generations/:id",
    scope: "read",
    summary: "One job, without its prompt.",
    handler: async (c) => {
      const g = await prisma.generation.findUnique({ where: { id: c.params.id }, include: { user: { select: { email: true } } } });
      if (!g) throw notFound("That generation");
      const ledger = await prisma.creditEntry.findMany({ where: { generationId: g.id }, orderBy: { createdAt: "asc" }, select: { createdAt: true, amount: true, reason: true, note: true } });
      return { ...jobView(c, g), ledger };
    },
  },
  {
    method: "GET",
    path: "generations/:id/prompt",
    scope: "read:prompts",
    summary: "What the person typed and which files went in. Each read is logged.",
    handler: async (c) => {
      const g = await prisma.generation.findUnique({ where: { id: c.params.id }, select: { id: true, prompt: true, finalPrompt: true, inputs: true } });
      if (!g) throw notFound("That generation");
      await adminLog(c.actor, "generation.prompt-read", g.id);
      return g;
    },
  },
  {
    method: "POST",
    path: "generations/:id/refund",
    body: [],
    scope: "write:generations",
    summary: "Give the job's credits back, once: { reason }.",
    handler: (c) => refundGeneration(c.actor, { id: c.params.id, note: c.reason ?? "" }, opts(c)),
  },
  {
    method: "POST",
    path: "generations/:id/share",
    body: ["disable", "ground", "note"],
    scope: "write:generations",
    summary: "Turn a public link off, or allow sharing again: { disable, ground, note, reason }.",
    handler: (c) => setShareDisabled(c.actor, { id: c.params.id, disable: asBool(c.body.disable, "disable"), ground: c.body.ground, note: str(c.body.note) }, opts(c)),
  },
  {
    method: "POST",
    path: "generations/:id/explore",
    body: ["remove", "ground", "note"],
    scope: "write:generations",
    summary: "Take a Public creation off Explore (its link keeps working), or allow it there again: { remove, ground, note, reason }.",
    handler: (c) => setExploreBlocked(c.actor, { id: c.params.id, block: asBool(c.body.remove, "remove"), ground: c.body.ground, note: str(c.body.note) }, opts(c)),
  },
  {
    method: "POST",
    path: "generations/:id/remove",
    body: ["ground", "note"],
    scope: "write:generations",
    summary: "Take the file down and email the owner: { ground, note, reason }.",
    handler: (c) => removeGeneration(c.actor, { id: c.params.id, ground: c.body.ground, note: str(c.body.note) || (c.reason ?? "") }, opts(c)),
  },

  // ─── Figures and state ───
  {
    method: "GET",
    path: "system",
    scope: "read",
    summary: "Job loop, queue, provider balance, disk, recent failures.",
    handler: async () => {
      const s = await systemState();
      return { ...s, pricing: undefined, poller: { ok: s.poller.ok, lastTickAt: s.poller.lastTickAt, lastError: s.poller.lastError?.message ?? null } };
    },
  },
  {
    method: "GET",
    path: "log",
    scope: "read",
    summary: "The action log: who did what, when, from where, before and after.",
    query: ["action", "actor", "email", "target", "days", "page", "limit"],
    handler: async (c) => {
      const { page, limit } = pageOf(c.query, 200);
      const { total, rows } = await listLog({ action: c.query.get("action") ?? undefined, actor: c.query.get("actor") ?? undefined, email: c.query.get("email") ?? undefined, target: c.query.get("target") ?? undefined, days: daysOf(c.query, null) ?? undefined, page, limit });
      spendRows(c, rows.length);
      return { total, page, limit, entries: rows };
    },
  },

  // ─── Models ───
  {
    method: "GET",
    path: "models",
    scope: "read",
    summary: "What each place in the product runs on now, plus the open draft.",
    handler: async () => {
      const [slots, live, draft, menu] = await Promise.all([liveSlots(), liveRevision("models"), openDraft("models"), liveMenu()]);
      return { live: { revision: live?.id ?? null, publishedAt: live?.publishedAt ?? null, slots, menu }, places: SLOT_IDS.map((id) => ({ id, ...SLOT_INFO[id] })), draft: draft && { id: draft.id, by: draft.createdBy, at: draft.createdAt, note: draft.note, data: draft.data } };
    },
  },
  {
    method: "GET",
    path: "models/catalog",
    scope: "read",
    summary: "Every model the platforms offer, with limits. Withdrawn ones have goneAt.",
    handler: async () => ({ models: await listCatalog() }),
  },
  {
    method: "GET",
    path: "models/stats",
    scope: "read",
    summary: "Jobs, failures, average time and cost per model.",
    query: ["days"],
    handler: async (c) => {
      const days = daysOf(c.query, 7) ?? 365;
      return { days, models: await modelStats(days) };
    },
  },
  {
    method: "GET",
    path: "models/samples",
    scope: "read",
    summary: "Samples from the last 30 days.",
    handler: async (c) => ({ samples: (await recentSamples()).map((g) => ({ ...jobView(c, g), sample: (g.inputs as { sample?: unknown } | null)?.sample })) }),
  },
  {
    method: "GET",
    path: "models/history",
    scope: "read",
    summary: "Published versions, newest first.",
    handler: async () => ({ versions: await revisionHistory("models") }),
  },
  {
    method: "POST",
    path: "models/sync",
    body: [],
    scope: "draft",
    summary: "Read the platform's model list and report what is new or withdrawn: { reason }.",
    handler: (c) => syncCatalog(c.actor, "deapi", opts(c)),
  },
  {
    method: "POST",
    path: "models/samples",
    body: ["slot", "settings", "prompt", "resolution", "seconds", "aspect", "edit"],
    scope: "draft",
    summary:
      "Run a real job on one place's settings, paid by the platform balance, with a daily limit: { slot, settings?, prompt?, reason }. For a menu model: { slot: \"menu:<id>\", resolution?, seconds?, aspect? }; an image model also takes { edit: true } for an edit of a picture we ship.",
    handler: (c) => runSample(c.actor, { slot: c.body.slot, settings: c.body.settings as never, prompt: str(c.body.prompt), resolution: c.body.resolution, seconds: c.body.seconds, aspect: c.body.aspect, edit: c.body.edit }, opts(c)),
  },
  {
    method: "PUT",
    path: "models/draft",
    body: ["slots"],
    scope: "draft",
    summary: "Change the draft and see the effect: { slots: { fast: { model, sizes, frames } }, reason }. With dryRun nothing is saved.",
    handler: (c) => draftModels(c.actor, (c.body.slots ?? {}) as ModelsPatch, opts(c)),
  },
  {
    method: "DELETE",
    path: "models/draft",
    scope: "draft",
    summary: "Throw the draft away: { reason }.",
    handler: (c) => discardModelsDraft(c.actor, opts(c)),
  },
  {
    method: "GET",
    path: "models/draft/preview",
    scope: "read",
    summary: "What publishing the draft would change, and what stops it.",
    handler: async () => {
      const draft = await openDraft("models");
      if (!draft) throw new OpError("There is no draft.", 404);
      return previewModels((draft.data as { slots?: never }).slots ?? {}, (draft.data as { menu?: never }).menu);
    },
  },
  {
    method: "POST",
    path: "models/publish",
    body: [],
    scope: "publish",
    summary: "Publish the draft. Refused without a good sample, or below the margin floor: { reason }.",
    handler: (c) => publishModels(c.actor, opts(c)),
  },
  {
    method: "POST",
    path: "models/rollback",
    body: ["revisionId"],
    scope: "publish",
    summary: "Go back to an earlier published version: { revisionId, reason }.",
    handler: (c) => rollbackModels(c.actor, { revisionId: str(c.body.revisionId) }, opts(c)),
  },
  {
    method: "POST",
    path: "models/:slot/enabled",
    body: ["enabled"],
    scope: "publish",
    summary: "Pause one place at once, or turn it back on: { enabled, reason }.",
    handler: (c) => setSlotEnabled(c.actor, { slot: c.params.slot, enabled: asBool(c.body.enabled, "enabled") }, opts(c)),
  },
  {
    method: "GET",
    path: "models/menu/prices",
    scope: "read",
    summary: "What each length and resolution of the menu's video models (text to video), and a picture from text and an edit on its image models, cost us and people, in 9:16.",
    handler: async (c) => {
      const owner = (await prisma.user.findFirst({ where: { email: { equals: c.actor.email, mode: "insensitive" } }, select: { id: true } }))?.id ?? "anonymous";
      return { prices: await menuPrices(await liveMenu(), owner) };
    },
  },
  {
    method: "PUT",
    path: "models/menu",
    body: ["menu"],
    scope: "draft",
    summary:
      'The whole menu of models after Fast and Premium (video) and after Standard (images), in order, into the draft: { menu: [ { id, label, blurb, model, modes, lengths, resolutions, markup?, maxCredits?, audience, enabled }, { id, kind: "image", label, blurb, model, modes: ["image", "edit"], steps?, quality?, maxPictures?, markup?, maxCredits?, audience, enabled } ], reason }.',
    handler: (c) => draftMenu(c.actor, c.body.menu, opts(c)),
  },
  {
    method: "POST",
    path: "models/menu/:id/enabled",
    body: ["enabled"],
    scope: "publish",
    summary: "Pause one menu model at once, or turn it back on: { enabled, reason }.",
    handler: (c) => setMenuItemEnabled(c.actor, { id: c.params.id, enabled: asBool(c.body.enabled, "enabled") }, opts(c)),
  },

  // ─── Price watch ───
  {
    method: "GET",
    path: "watch",
    scope: "read",
    summary: "The daily price watch: the platform's models and what each thing sold here costs us, costs people and keeps, with what changed since the day before. The latest day, or ?day=YYYY-MM-DD.",
    query: ["day"],
    handler: async (c) => {
      const [row, state] = await Promise.all([watchOf(c.query.get("day")), watchState()]);
      if (!row) throw new OpError(c.query.get("day") ? "Nothing was measured that day." : "Nothing has been measured yet.", 404);
      return { ...row, daily: state.daily, hourUtc: state.hourUtc, stale: state.stale };
    },
  },
  {
    method: "GET",
    path: "watch/days",
    scope: "read",
    summary: "The days measured, newest first, with what was new on each.",
    query: ["days"],
    handler: async (c) => ({ days: await watchDays(daysOf(c.query, 30) ?? 365) }),
  },
  {
    method: "POST",
    path: "watch/run",
    body: [],
    scope: "draft",
    summary: "Measure now: asks the platform for its model list and every price (free, no job is created) and keeps the result as today's: { reason }.",
    handler: async (c) => {
      if (c.dryRun) return { dryRun: true as const, wouldMeasure: true };
      const row = await runPriceWatch(c.actor.kind === "key" ? `key ${c.actor.keyName}` : c.actor.email, c.actor, { reason: c.reason });
      return { day: row.day, takenAt: row.takenAt, alarms: row.alarms, warnings: row.warnings, changes: row.changes, prices: row.data.lines.length, models: row.data.models?.length ?? null, asked: row.data.asked, incomplete: row.data.incomplete === true, flags: row.flags };
    },
  },

  // ─── Prices ───
  {
    method: "GET",
    path: "pricing",
    scope: "read",
    summary: "The numbers in force, the price list and the open draft.",
    handler: async () => {
      const [live, rev, draft, slots] = await Promise.all([livePricing(), liveRevision("pricing"), openDraft("pricing"), liveSlots()]);
      const preview = await previewPricing(live, slots);
      return { live: { revision: rev?.id ?? null, publishedAt: rev?.publishedAt ?? null, ...live }, items: PRICE_ITEMS, lines: preview.lines, draft: draft && { id: draft.id, by: draft.createdBy, at: draft.createdAt, note: draft.note, data: draft.data } };
    },
  },
  {
    method: "GET",
    path: "pricing/history",
    scope: "read",
    summary: "Published versions, newest first.",
    handler: async () => ({ versions: await revisionHistory("pricing") }),
  },
  {
    method: "POST",
    path: "pricing/drafts",
    body: PRICING_PATCH_FIELDS,
    scope: "draft",
    summary: "Change the draft and see old price, new price, cost and margin: { markup?, marginFloor?, rules?: [{ item, credits }], packs?, freeImagesPerDay?, reason }. With dryRun nothing is saved.",
    handler: (c) => {
      const { reason: _reason, ...patch } = c.body;
      return draftPricing(c.actor, patch as PricingPatch, opts(c));
    },
  },
  {
    method: "DELETE",
    path: "pricing/draft",
    scope: "draft",
    summary: "Throw the draft away: { reason }.",
    handler: (c) => discardPricingDraft(c.actor, opts(c)),
  },
  {
    method: "GET",
    path: "pricing/draft/preview",
    scope: "read",
    summary: "What publishing the draft would change, and what stops it.",
    handler: async () => {
      const draft = await openDraft("pricing");
      if (!draft) throw new OpError("There is no draft.", 404);
      return previewPricing({ ...defaultPricing(), ...(draft.data as Partial<PricingData>) });
    },
  },
  {
    method: "POST",
    path: "pricing/publish",
    body: [],
    scope: "publish",
    summary: "Publish the draft. Refused below the margin floor: { reason }.",
    handler: (c) => publishPricing(c.actor, opts(c)),
  },
  {
    method: "POST",
    path: "pricing/rollback",
    body: ["revisionId"],
    scope: "publish",
    summary: "Go back to an earlier published version: { revisionId, reason }.",
    handler: (c) => rollbackPricing(c.actor, { revisionId: str(c.body.revisionId) }, opts(c)),
  },
];
