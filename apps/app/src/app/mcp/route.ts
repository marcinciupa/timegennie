import { prisma } from "@/lib/prisma";
import { BASE, userFromBearer } from "@/lib/oauth";
import { menuFor } from "@/lib/menuView";
import { CORS, json, preflight } from "@/lib/cors";
import { EFFECTS, EFFECT_GROUPS, LOOKS } from "@/lib/effects";
import { pausedEffects } from "@/lib/effectSettings";
import { planJob, type JobRequest } from "@/lib/jobs";
import { startGeneration } from "@/lib/startGeneration";
import { livePricing } from "@/lib/pricing";
import { freeStardustLeft } from "@/lib/allowance";
import { OWNER_VISIBLE, toDto } from "@/lib/dto";

// TimeGennie MCP server (Streamable HTTP, stateless, JSON responses).
// Claude / ChatGPT add https://app.timegennie.app/mcp as a connector; OAuth (see lib/oauth.ts) links it to a TimeGennie account.
// Jobs go through startGeneration — the same pricing, free allowance and credit checks as the web form.
//
// Two generations of the protocol are answered on this one address (a "dual-era" server in the specification's words):
// - 2026-07-28 and later: no handshake. Every request names its version in the MCP-Protocol-Version header and in
//   params._meta, results carry resultType, lists carry ttlMs and cacheScope, server/discover describes the server.
// - 2025-11-25 and earlier: initialize first, then the same methods.
// Nothing is remembered between requests in either, so the only difference is the shape of the answers.

const MODERN = ["2026-07-28"];
const LEGACY = ["2025-11-25", "2025-06-18", "2025-03-26", "2024-11-05"];
const SUPPORTED = [...MODERN, ...LEGACY];
const META_VERSION = "io.modelcontextprotocol/protocolVersion";
const META_CLIENT = "io.modelcontextprotocol/clientInfo";
const META_SERVER = "io.modelcontextprotocol/serverInfo";
const SERVER_INFO = { name: "timegennie", title: "TimeGennie", version: "1.1.0", websiteUrl: "https://timegennie.app" };

// How long check_status may hold a request. nginx gives the app 60 s to answer; Claude allows 240 s a tool call.
const MAX_WAIT = 50;
const DEFAULT_WAIT = 40;
const MOST_IN_A_BATCH = 10;

const INSTRUCTIONS = `TimeGennie makes short AI videos and images on the user's TimeGennie account.
- A look such as "tornado", "melting" or "epic fail": call list_effects, then pass the effect's id as effect and only the subject as prompt. Effects give much better results than a raw prompt.
- Every account gets 10 free credits a day, and any generation pays from them first; the rest costs credits (1 credit = $0.01). A standard image costs 2.
- Before anything that costs credits: call quote, tell the user the price, and go on only when they agree. Then pass that price as expected_credits. Without expected_credits a paid job does not start: the answer is its price.
- Defaults: fast quality, vertical format, 5 seconds. Use premium only when asked (effects marked premium use it by themselves).
- A named model (Seedance, Kling...), a clip longer than 10 seconds or 1080p: call list_models and pass its id as model, with seconds and resolution that model offers. list_models also has image models (kind image) with their price per picture.
- After create_video or create_image, call check_status with the id. It waits up to ${MAX_WAIT} seconds a call: repeat until the status is DONE (a video takes 1-3 minutes), then give the user the link once.
- Effects that start from the user's photo can't be made from a chat yet: give the user the effect's link instead.
- Never create real public figures, minors, or sexual content.`;

const FORMAT = { vertical: "9:16", wide: "16:9", square: "1:1" } as const;
type Format = keyof typeof FORMAT;

const expectedCredits = {
  type: "integer",
  minimum: 0,
  description: "The price in credits the user agreed to (from quote). Needed for anything that costs credits: without it nothing starts and the answer is the price. If the price is higher than this, nothing starts either.",
};

const videoProps = {
  effect: { type: "string", description: "Effect id from list_effects, e.g. 'tornado'. With an effect, 'prompt' is only the subject, e.g. 'a red barn'." },
  prompt: { type: "string", description: "What should happen in the video (or only the subject, when an effect is set)." },
  format: { type: "string", enum: ["vertical", "wide", "square"], default: "vertical" },
  seconds: { type: "integer", default: 5, description: "5 or 10 with fast and premium. A model from list_models lists its own lengths, up to 30." },
  quality: { type: "string", enum: ["fast", "premium"], default: "fast", description: "premium = smoother motion, about 2x the price" },
  model: { type: "string", description: "A model id from list_models, e.g. 'seedance'. Leave it out for fast/premium (quality)." },
  resolution: { type: "string", enum: ["720p", "1080p"], description: "Only with a model from list_models that offers it. Default: its lowest." },
};

const NO_INPUT = { type: "object", properties: {}, additionalProperties: false };
const READ = { readOnlyHint: true, destructiveHint: false, idempotentHint: true, openWorldHint: false };
const CREATE = { readOnlyHint: false, destructiveHint: false, idempotentHint: false, openWorldHint: false };

// One order, always: clients keep the list, and a stable list keeps the model's cache warm.
const TOOLS = [
  {
    name: "list_effects",
    title: "List video effects",
    description: `Ready-made TimeGennie video effects (tornado, melting, action figure...). Each has a tested prompt: the caller gives only the subject. Groups: ${EFFECT_GROUPS.join(", ")}.`,
    inputSchema: { type: "object", properties: { group: { type: "string", description: "Part of a group name to filter by, e.g. 'funny'." } } },
    annotations: READ,
  },
  {
    name: "list_models",
    title: "List models",
    description:
      "The models this account can use. Video: fast and premium, and models such as Seedance or Kling with their lengths, resolutions and starting price in credits. Image: standard (free images up to a daily number), and models such as Nano Banana with their price per picture.",
    inputSchema: NO_INPUT,
    annotations: READ,
  },
  {
    name: "quote",
    title: "Price it",
    description: "The price in credits of a video or an image, before creating it (1 credit = $0.01), and the user's balance. Charges nothing and starts nothing.",
    inputSchema: {
      type: "object",
      properties: { kind: { type: "string", enum: ["video", "image"], default: "video", description: "image: only prompt, format and model are used." }, ...videoProps },
    },
    annotations: READ,
  },
  {
    name: "create_video",
    title: "Create a video",
    description: "Starts an AI video and charges the user's credits. Returns an id right away; the video takes 1-3 minutes, then check_status returns its link.",
    inputSchema: { type: "object", properties: { ...videoProps, expected_credits: expectedCredits } },
    annotations: CREATE,
  },
  {
    name: "create_image",
    title: "Create an image",
    description:
      "Starts an AI image from a prompt (2 credits on the standard model; the 10 free daily credits pay first). Image models from list_models cost more. Returns an id right away; the image takes a few seconds, then check_status returns its link.",
    inputSchema: {
      type: "object",
      properties: {
        prompt: { type: "string", description: "What the picture shows." },
        format: videoProps.format,
        model: { type: "string", description: "An image model id from list_models (kind image), e.g. 'nano-banana'. Leave it out for the standard model." },
        expected_credits: expectedCredits,
      },
      required: ["prompt"],
    },
    annotations: CREATE,
  },
  {
    name: "check_status",
    title: "Check a creation",
    description: `The status of an image or video and, when it is DONE, its link. Waits for the result up to wait_seconds (default ${DEFAULT_WAIT}, at most ${MAX_WAIT}) before answering.`,
    inputSchema: {
      type: "object",
      properties: { id: { type: "string", description: "The id from create_video or create_image." }, wait_seconds: { type: "integer", minimum: 0, maximum: MAX_WAIT, default: DEFAULT_WAIT } },
      required: ["id"],
    },
    annotations: READ,
  },
  {
    name: "get_balance",
    title: "Credits and free daily credits",
    description: "The user's credit balance, free daily credits left, and where to buy credits.",
    inputSchema: NO_INPUT,
    annotations: READ,
  },
];

type Args = Record<string, unknown>;
const str = (v: unknown) => (typeof v === "string" ? v.trim() : "");
const TEXT_ARGS = ["effect", "prompt", "format", "quality", "model", "resolution", "kind", "group", "id"];
/** A text argument sent as a number, a list or an object is named, instead of being read as if it were left out. */
function notText(a: Args): string | null {
  const wrong = TEXT_ARGS.filter((k) => a[k] !== undefined && a[k] !== null && typeof a[k] !== "string");
  return wrong.length ? `${wrong.join(", ")}: send ${wrong.length === 1 ? "it" : "them"} as text.` : null;
}
/** A whole number sent as 10, 10.0 or "10". undefined when it is left out, NaN when it is something else. */
function whole(v: unknown): number | undefined {
  if (v === undefined || v === null || v === "") return undefined;
  const n = typeof v === "number" ? v : typeof v === "string" && /^\s*-?\d+(\.0+)?\s*$/.test(v) ? Number(v) : NaN;
  return Number.isInteger(n) ? n : NaN;
}
const usd = (credits: number) => `$${(credits / 100).toFixed(2)}`;
const credits = (n: number) => `${n.toLocaleString("en-US")} ${n === 1 ? "credit" : "credits"}`;

/** What was asked for, or one sentence saying what is wrong with it. Nothing is ever quietly swapped for a default. */
function expected(a: Args): number | undefined | string {
  const n = whole(a.expected_credits);
  if (Number.isNaN(n) || (n !== undefined && n < 0)) return "expected_credits is a whole number of credits: the price from quote.";
  return n;
}

function videoRequest(a: Args): JobRequest | string {
  const fxId = str(a.effect);
  const fx = fxId ? EFFECTS.find((e) => e.id === fxId) : undefined;
  if (fxId && !fx) return `There is no effect "${fxId}". Call list_effects for the ids.`;
  if (fx?.photo) return `The ${fx.name} effect starts from the user's own photo, and a photo can't be sent from a chat yet. Give the user this link to make it on TimeGennie: ${BASE}/effects/${fx.id}`;
  const format = str(a.format) || "vertical";
  if (!(format in FORMAT)) return `format is vertical, wide or square, not "${format}".`;
  const quality = str(a.quality) || "fast";
  if (quality !== "fast" && quality !== "premium") return `quality is fast or premium, not "${quality}". A named model goes in model, with an id from list_models.`;
  const model = str(a.model);
  const menu = !!model && model !== "fast" && model !== "premium";
  const seconds = whole(a.seconds);
  if (Number.isNaN(seconds)) return "seconds is a whole number.";
  if (!menu && seconds !== undefined && seconds !== 5 && seconds !== 10)
    return `Fast and premium make videos of 5 or 10 seconds, not ${seconds}. For another length call list_models and pass a model that offers it.`;
  const resolution = str(a.resolution);
  if (resolution && !menu) return "resolution goes with a model from list_models. Leave it out for fast and premium.";
  const price = expected(a);
  if (typeof price === "string") return price;
  return {
    kind: "text-to-video",
    prompt: str(a.prompt),
    effectId: fx?.id,
    aspect: FORMAT[format as Format],
    // A model from list_models takes its own lengths; the planner refuses one it doesn't offer, with the list.
    seconds: menu ? seconds : (seconds ?? 5),
    preset: model === "premium" || (!menu && quality === "premium") ? "premium" : "fast",
    ...(menu ? { model, ...(resolution ? { resolution } : {}) } : {}),
    expectedCredits: price,
  };
}

function imageRequest(a: Args): JobRequest | string {
  const format = str(a.format) || "vertical";
  if (!(format in FORMAT)) return `format is vertical, wide or square, not "${format}".`;
  const price = expected(a);
  if (typeof price === "string") return price;
  const model = str(a.model);
  return { kind: "image", prompt: str(a.prompt), aspect: FORMAT[format as Format], ...(model && model !== "standard" ? { model } : {}), expectedCredits: price };
}

const text = (t: string, structured?: Record<string, unknown>, isError = false) => ({
  content: [{ type: "text", text: t }],
  ...(structured ? { structuredContent: structured } : {}),
  ...(isError ? { isError: true } : {}),
});
const refuse = (t: string, structured?: Record<string, unknown>) => text(t, structured, true);

function describe(g: ReturnType<typeof toDto>) {
  return {
    id: g.id,
    status: g.status,
    progress: Math.round(g.progress),
    kind: g.kind === "image" ? "image" : "video",
    credits: g.credits,
    url: g.url ? `${BASE}${g.url}` : null,
    poster: g.poster ? `${BASE}${g.poster}` : null,
    library: `${BASE}/library`,
    error: g.error,
  };
}

const balanceOf = async (userId: string) => (await prisma.user.findUnique({ where: { id: userId }, select: { credits: true } }))?.credits ?? 0;
/** What the user can spend now: the balance plus today's free credits, which pay first (lib/allowance.ts). */
const pocketOf = async (userId: string) => (await balanceOf(userId)) + (await freeStardustLeft(userId));
const short = (have: number, need: number) => (have < need ? ` The user has ${credits(have)}, so they need ${credits(need - have)} more: ${BASE}/credits` : ` The user has ${credits(have)}.`);

async function callTool(userId: string, name: string, a: Args, o: { signal?: AbortSignal; noWait?: boolean } = {}) {
  if (typeof a !== "object" || a === null || Array.isArray(a)) return refuse("arguments is an object, e.g. {\"prompt\": \"a red barn\"}.");
  const wrong = notText(a);
  if (wrong) return refuse(wrong);
  switch (name) {
    case "list_models": {
      // Here there are no pictures to start from, so an image model that only edits is left out.
      const models = (await menuFor(userId)).filter((m) => m.kind !== "image" || m.modes.includes("image"));
      const lines = models.map((m) =>
        m.kind === "image"
          ? `${m.id} — ${m.label} (image): ${m.blurb}.${m.from !== null ? ` ${m.free ? "After the free ones, " : ""}${m.from} credits a picture.` : ""}${m.adminsOnly ? " (admins only)" : ""}`
          : `${m.id} — ${m.label}: ${m.blurb}. ${m.lengths.join("/")} s${m.resolutions.length ? `, ${m.resolutions.join("/")}` : ""}${m.from !== null ? `, from ${m.from} credits` : ""}${m.adminsOnly ? " (admins only)" : ""}`,
      );
      return text(lines.join("\n"), {
        models: models.map((m) =>
          m.kind === "image"
            ? { id: m.id, kind: "image", name: m.label, what: m.blurb, credits_a_picture: m.from, free_daily: !!m.free, admins_only: m.adminsOnly }
            : { id: m.id, kind: "video", name: m.label, what: m.blurb, seconds: m.lengths, resolutions: m.resolutions, from_credits: m.from, admins_only: m.adminsOnly },
        ),
      });
    }
    case "list_effects": {
      const group = str(a.group).toLowerCase();
      const paused = await pausedEffects();
      const list = LOOKS.filter((e) => !paused.has(e.id) && (!group || e.group.toLowerCase().includes(group))).map((e) => ({
        id: e.id,
        name: e.name,
        group: e.group,
        what: e.blurb,
        subject_example: e.photo ? null : e.subjectHint,
        needs_photo: !!e.photo,
        premium: !!e.premium || !!e.photo,
        link: `${BASE}/effects/${e.id}`,
      }));
      if (list.length === 0) return text(`No effect group matches "${group}". The groups: ${EFFECT_GROUPS.join(", ")}.`, { effects: [] });
      const lines = list.map((e) => `${e.id}: ${e.name}, ${e.what}${e.needs_photo ? ` (starts from the user's photo: only on TimeGennie, ${e.link})` : e.premium ? " (premium)" : ""}`);
      return text(lines.join("\n"), { effects: list });
    }
    case "quote": {
      const kind = str(a.kind) || "video";
      if (kind !== "video" && kind !== "image") return refuse(`kind is video or image, not "${kind}".`);
      const body = kind === "image" ? imageRequest(a) : videoRequest(a);
      if (typeof body === "string") return refuse(body);
      const r = await planJob(userId, body, { resolveInputs: false });
      if (!r.ok) return refuse(r.error);
      const left = await freeStardustLeft(userId);
      const have = (await balanceOf(userId)) + left;
      // The free daily credits pay first: when they cover the price, nothing is taken from the balance.
      if (left >= r.plan.credits)
        return text(`Free: ${credits(r.plan.credits)}, covered by the user's free daily credits (${left} left today).`, {
          credits: r.plan.credits,
          free: true,
          free_credits_left_today: left,
          balance: have,
        });
      return text(`${credits(r.plan.credits)} (${usd(r.plan.credits)}).${short(have, r.plan.credits)}`, {
        credits: r.plan.credits,
        free: false,
        balance: have,
        enough: have >= r.plan.credits,
        buy_url: `${BASE}/credits`,
        preset: r.plan.preset,
        seconds: r.plan.seconds || undefined,
      });
    }
    case "create_video":
    case "create_image": {
      const what = name === "create_image" ? "image" : "video";
      const body = name === "create_image" ? imageRequest(a) : videoRequest(a);
      if (typeof body === "string") return refuse(body);
      const told = body.expectedCredits;
      // The price first, kept by the server and not by good manners (Terms §7; the Allow page says so): with no price
      // from the caller the job is asked for at 0 credits, so a free image starts and anything paid stops at its price.
      const r = await startGeneration(userId, { ...body, expectedCredits: told ?? 0 }, "api");
      if (r.status !== 200) {
        if (r.json.priceChanged) {
          const price = Number(r.json.credits);
          const have = await pocketOf(userId);
          const why = told === undefined ? `This ${what} costs ${credits(price)} (${usd(price)}).` : `This ${what} now costs ${credits(price)} (${usd(price)}), more than the ${credits(told)} passed.`;
          // Not an error: asking the price is a normal step, and the chat should not show a failure for it.
          return text(`Nothing has started and nothing was charged. ${why}${short(have, price)} Tell the user the price and, when they agree, call ${name} again with the same arguments and expected_credits ${price}.`, {
            started: false,
            credits: price,
            balance: have,
            enough: have >= price,
            buy_url: `${BASE}/credits`,
          });
        }
        const msg = String(r.json.error ?? "Could not start");
        return refuse(r.json.buy ? `${msg} The user has ${credits(await pocketOf(userId))}. Buy credits: ${BASE}/credits` : msg, r.json.buy ? { started: false, buy_url: `${BASE}/credits` } : undefined);
      }
      const item = describe(r.json.item as ReturnType<typeof toDto>);
      const wait = what === "image" ? "a few seconds" : "1-3 minutes";
      return text(`Started (${item.credits ? credits(item.credits) : "free"}). id: ${item.id}. It takes ${wait}: call check_status with this id.`, { started: true, ...item });
    }
    case "check_status": {
      const id = str(a.id);
      if (!id) return refuse("id is missing: pass the id from create_video or create_image.");
      const asked = whole(a.wait_seconds);
      const waitMs = o.noWait ? 0 : Math.min(MAX_WAIT, Math.max(0, asked === undefined || Number.isNaN(asked) ? DEFAULT_WAIT : asked)) * 1000;
      const until = Date.now() + waitMs;
      for (;;) {
        const g = await prisma.generation.findFirst({ where: { id, userId, ...OWNER_VISIBLE } });
        if (!g) return refuse("There is no creation with that id on this account.");
        const done = g.status === "DONE" || g.status === "FAILED";
        // Nobody is listening any more (the chat app hung up): stop asking the database for them.
        if (done || Date.now() >= until || o.signal?.aborted) {
          const d = describe(toDto(g));
          const msg =
            g.status === "DONE"
              ? `Ready: ${d.url}\nIt is also in the user's TimeGennie library: ${d.library}`
              : g.status === "FAILED"
                ? `Failed: ${d.error ?? "unknown error"}. ${g.credits > 0 ? `The ${credits(g.credits)} went back to the user.` : "Nothing was charged."}`
                : `Still working (${d.progress}%). Call check_status again.`;
          return text(msg, d, g.status === "FAILED");
        }
        await new Promise((r) => setTimeout(r, 2000));
      }
    }
    case "get_balance": {
      const free = await freeStardustLeft(userId);
      const have = (await balanceOf(userId)) + free;
      return text(`${credits(have)} to spend (${free} of them free today). Buy credits: ${BASE}/credits`, {
        credits: have,
        free_credits_left_today: free,
        buy_url: `${BASE}/credits`,
      });
    }
  }
  return null;
}

interface RpcMsg {
  jsonrpc: "2.0";
  id?: string | number | null;
  method: string;
  params?: Record<string, unknown>;
}
type Rpc = { result: Record<string, unknown> } | { error: { code: number; message: string; data?: unknown }; status?: number };

const result = (r: Record<string, unknown>): Rpc => ({ result: r });
const rpcError = (code: number, message: string, status?: number, data?: unknown): Rpc => ({ error: { code, message, ...(data !== undefined ? { data } : {}) }, status });

const freeDaily = async () => (await livePricing()).freeImagesPerDay;
const withFree = (s: string, free: number) => s.replace("10 a day", `${free} a day`);
const who = (c: unknown) => {
  const i = c as { name?: unknown; version?: unknown } | undefined;
  // What a stranger sends goes into the log as one short line of plain characters, whatever they put in it.
  const plain = (v: string, max: number) => v.replace(/[^\x20-\x7e]/g, "?").slice(0, max);
  return typeof i?.name === "string" ? `${plain(i.name, 60)}${typeof i.version === "string" ? ` ${plain(i.version, 20)}` : ""}` : "unnamed client";
};

/** The methods both generations share. `modern` adds what the 2026-07-28 shapes need (lists: ttlMs and cacheScope). */
async function serve(userId: string, m: RpcMsg, modern: boolean, o: { signal?: AbortSignal; noWait?: boolean } = {}): Promise<Rpc> {
  // The tool list is the same for everyone and changes only with a release (or the daily free number): a client may keep it.
  const cache = modern ? { ttlMs: 300_000, cacheScope: "public" } : {};
  switch (m.method) {
    case "tools/list": {
      const free = await freeDaily();
      return result({ tools: TOOLS.map((t) => ({ ...t, description: withFree(t.description, free) })), ...cache });
    }
    case "tools/call": {
      const name = String(m.params?.name ?? "");
      const started = Date.now();
      try {
        const r = await callTool(userId, name, (m.params?.arguments ?? {}) as Args, o);
        if (!r) return rpcError(-32602, `Unknown tool: ${name}`);
        console.log(`[mcp] ${name} ${"isError" in r ? "refused" : "ok"} ${Date.now() - started} ms`);
        return result(r);
      } catch (e) {
        console.error("[mcp] tool failed:", name, (e as Error).message);
        return result(refuse("Something went wrong on TimeGennie's side, and nothing was charged for this call. Try again in a moment."));
      }
    }
    case "resources/list":
      return result({ resources: [], ...cache });
    case "resources/templates/list":
      return result({ resourceTemplates: [], ...cache });
    case "prompts/list":
      return result({ prompts: [], ...cache });
  }
  return rpcError(-32601, `Method not found: ${m.method}`, modern ? 404 : undefined);
}

async function legacy(userId: string, m: RpcMsg, o: { signal?: AbortSignal; noWait?: boolean } = {}): Promise<Rpc> {
  switch (m.method) {
    case "initialize": {
      const asked = String(m.params?.protocolVersion ?? "");
      console.log(`[mcp] initialize from ${who(m.params?.clientInfo)}, protocol ${asked || "none"}`);
      return result({
        // A version from before the handshake went away, or our newest of those: the client decides whether it can go on.
        protocolVersion: LEGACY.includes(asked) ? asked : LEGACY[0],
        capabilities: { tools: { listChanged: false } },
        serverInfo: SERVER_INFO,
        instructions: withFree(INSTRUCTIONS, await freeDaily()),
      });
    }
    case "ping":
      return result({});
  }
  return serve(userId, m, false, o);
}

/** `=?base64?…?=` is how a client sends a name that is not plain ASCII in a header. */
function headerValue(v: string): string {
  const b = /^=\?base64\?(.*)\?=$/.exec(v);
  return b ? Buffer.from(b[1], "base64").toString("utf8") : v;
}

async function modern(userId: string, m: RpcMsg, req: Request, asked: string): Promise<Rpc> {
  const header = req.headers.get("mcp-protocol-version");
  const declared = (m.params?._meta as Record<string, unknown> | undefined)?.[META_VERSION];
  if (!MODERN.includes(asked)) return rpcError(-32022, "Unsupported protocol version", 400, { supported: SUPPORTED, requested: asked });
  // Whoever routes by the headers and whoever reads the body must be looking at the same request. A header that is
  // simply missing is let through; one that says something else than the body is refused.
  if (header !== null && typeof declared === "string" && header !== declared)
    return rpcError(-32020, `Header mismatch: MCP-Protocol-Version header value '${header}' does not match body value '${declared}'`, 400);
  const method = req.headers.get("mcp-method");
  if (method !== null && method !== m.method) return rpcError(-32020, `Header mismatch: Mcp-Method header value '${method}' does not match body value '${m.method}'`, 400);
  const named = req.headers.get("mcp-name");
  const target = m.params?.name ?? m.params?.uri;
  if (named !== null && typeof target === "string" && headerValue(named) !== target)
    return rpcError(-32020, `Header mismatch: Mcp-Name header value '${headerValue(named)}' does not match body value '${target}'`, 400);

  if (m.method === "server/discover") {
    console.log(`[mcp] discover from ${who((m.params?._meta as Record<string, unknown> | undefined)?.[META_CLIENT])}, protocol ${asked}`);
    return result({ supportedVersions: SUPPORTED, capabilities: { tools: {} }, instructions: withFree(INSTRUCTIONS, await freeDaily()), ttlMs: 3_600_000, cacheScope: "public" });
  }
  return serve(userId, m, true, { signal: req.signal });
}

function envelope(m: RpcMsg, r: Rpc, isModern: boolean) {
  if ("error" in r) return { jsonrpc: "2.0", id: m.id ?? null, error: r.error };
  return { jsonrpc: "2.0", id: m.id, result: isModern ? { resultType: "complete", ...r.result, _meta: { [META_SERVER]: SERVER_INFO } } : r.result };
}

export async function POST(req: Request) {
  const userId = await userFromBearer(req);
  if (!userId) {
    // A token that was sent and is no longer good says so (RFC 6750): the app refreshes it instead of starting over.
    const stale = req.headers.has("authorization") ? 'error="invalid_token", ' : "";
    return json({ error: "unauthorized" }, 401, {
      "WWW-Authenticate": `Bearer ${stale}resource_metadata="${BASE}/.well-known/oauth-protected-resource/mcp", scope="timegennie"`,
    });
  }
  const body = (await req.json().catch(() => null)) as RpcMsg | RpcMsg[] | null;
  if (!body || typeof body !== "object") return json({ jsonrpc: "2.0", id: null, error: { code: -32700, message: "Parse error" } }, 400);

  // Several messages in one request: only the oldest revisions had that. A few at most, and none of them may wait
  // (twenty check_status calls in one request would otherwise hold it for a quarter of an hour).
  if (Array.isArray(body)) {
    if (body.length > MOST_IN_A_BATCH) return json({ jsonrpc: "2.0", id: null, error: { code: -32600, message: `At most ${MOST_IN_A_BATCH} messages in one request` } }, 400);
    const out = [];
    for (const m of body) if (m && typeof m.method === "string" && m.id !== undefined && m.id !== null) out.push(envelope(m, await legacy(userId, m, { signal: req.signal, noWait: true }), false));
    return out.length === 0 ? new Response(null, { status: 202, headers: CORS }) : json(out);
  }

  const m = body;
  if (typeof m.method !== "string") return json({ jsonrpc: "2.0", id: m.id ?? null, error: { code: -32600, message: "Invalid Request" } }, 400);
  if (m.id === undefined || m.id === null) return new Response(null, { status: 202, headers: CORS }); // notifications get no reply
  // Which generation is speaking: the version in the body's _meta, or else the header. A version from before
  // 2026-07-28 (or none at all, or the handshake itself) is the older generation.
  const declared = (m.params?._meta as Record<string, unknown> | undefined)?.[META_VERSION];
  const asked = typeof declared === "string" ? declared : req.headers.get("mcp-protocol-version");
  if (typeof asked === "string" && !LEGACY.includes(asked) && m.method !== "initialize") {
    const r = await modern(userId, m, req, asked);
    return json(envelope(m, r, true), "error" in r ? (r.status ?? 200) : 200);
  }
  return json(envelope(m, await legacy(userId, m, { signal: req.signal }), false));
}

// No stream opened by the server: GET is not offered (clients then use plain POST), and there are no sessions to end.
export const GET = () => new Response("Method Not Allowed", { status: 405, headers: { ...CORS, Allow: "POST" } });
export const DELETE = () => new Response("Method Not Allowed", { status: 405, headers: { ...CORS, Allow: "POST" } });
export const OPTIONS = preflight;
export const dynamic = "force-dynamic";
