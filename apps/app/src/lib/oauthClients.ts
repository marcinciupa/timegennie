import "server-only";
import { lookup, type LookupAddress } from "node:dns";
import { request } from "node:https";
import { BlockList, isIP } from "node:net";
import { prisma } from "./prisma";

// Who is asking to connect. Two kinds of apps:
// - registered here (POST /oauth/register, RFC 7591): the id is one of ours;
// - named by an https address that holds the app's own details (Client ID Metadata Document, the way the MCP
//   specification prefers since 2025-11-25): the id IS that address. Claude calls it "Claude's published identity".
//   Nothing is registered: we read the document, check it and remember it.

export interface OAuthApp {
  id: string;
  name: string;
  redirectUris: string[];
  /** Set for an app named by an address: the host that vouches for the name. */
  host: string | null;
}

const LOOPBACK = ["localhost", "127.0.0.1", "[::1]"];

/** Redirect URIs we accept at all: https anywhere, http only on this computer (desktop and terminal apps). */
export function validRedirect(uri: string): boolean {
  try {
    const u = new URL(uri);
    if (u.hash || u.username || u.password) return false;
    if (u.protocol === "https:") return true;
    return u.protocol === "http:" && LOOPBACK.includes(u.hostname);
  } catch {
    return false;
  }
}

/**
 * Is this redirect one of the app's own? Exact for web addresses. For http on this computer the port is not compared:
 * a desktop or terminal app (Claude Code) listens on whatever port is free at that moment (RFC 8252 §7.3), and Claude's
 * documentation asks for the same on "localhost" as on 127.0.0.1.
 */
export function redirectAllowed(registered: string[], uri: string): boolean {
  if (!validRedirect(uri)) return false;
  if (registered.includes(uri)) return true;
  const u = new URL(uri);
  if (u.protocol !== "http:") return false;
  return registered.some((r) => {
    try {
      const x = new URL(r);
      return x.protocol === "http:" && x.hostname === u.hostname && x.pathname === u.pathname && x.search === u.search;
    } catch {
      return false;
    }
  });
}

// ─── Client ID Metadata Documents ───

const MAX_BYTES = 64 * 1024;
const FRESH_MS = 60 * 60_000; // read again after an hour
const RETRY_MS = 60_000; // a document that failed is not asked for again within a minute

// Never reach into this server, the Docker network or anyone's private network on a stranger's say-so: every address
// the name resolves to must be a public one. Checked inside the connection's own lookup, so the address that was checked
// is the address that is used.
const closed = new BlockList();
for (const [net, bits] of [
  ["0.0.0.0", 8], ["10.0.0.0", 8], ["100.64.0.0", 10], ["127.0.0.0", 8], ["169.254.0.0", 16], ["172.16.0.0", 12], ["192.0.0.0", 24],
  ["192.0.2.0", 24], ["192.88.99.0", 24], ["192.168.0.0", 16], ["198.18.0.0", 15], ["198.51.100.0", 24], ["203.0.113.0", 24], ["224.0.0.0", 4], ["240.0.0.0", 4],
] as const)
  closed.addSubnet(net, bits, "ipv4");
// IPv6: unspecified and loopback, the NAT64, Teredo and 6to4 prefixes (each can carry a private IPv4 address inside),
// documentation, unique-local, the old site-local, link-local and multicast. An IPv4 address written as IPv6
// (::ffff:a.b.c.d) is checked by BlockList against the IPv4 list above.
for (const [net, bits] of [
  ["::", 127], ["64:ff9b::", 96], ["64:ff9b:1::", 48], ["2001::", 32], ["2001:db8::", 32], ["2002::", 16], ["fc00::", 7], ["fe80::", 10], ["fec0::", 10], ["ff00::", 8],
] as const)
  closed.addSubnet(net, bits, "ipv6");
const isClosed = (a: LookupAddress) => closed.check(a.address, a.family === 6 ? "ipv6" : "ipv4");

type LookupCallback = (err: NodeJS.ErrnoException | null, address?: string | LookupAddress[], family?: number) => void;
function publicLookup(hostname: string, options: { all?: boolean; family?: number; hints?: number }, callback: LookupCallback) {
  lookup(hostname, { family: options.family, hints: options.hints, all: true }, (err, list) => {
    if (err) return callback(err);
    if (list.length === 0 || list.some(isClosed)) return callback(Object.assign(new Error(`${hostname} is not a public address`), { code: "ENOTFOUND" }));
    if (options.all) callback(null, list);
    else callback(null, list[0].address, list[0].family);
  });
}

/** The address an app may name itself by: https, a real host name (no IP, no port), a path, nothing hidden in it. */
export function isMetadataUrl(clientId: string): boolean {
  if (clientId.length > 300 || !/^https:\/\//.test(clientId)) return false;
  try {
    const u = new URL(clientId);
    // Exactly as a browser would write it: a stray tab, line break, capital letter in the host or ":443" would make
    // the address we fetch differ from the address the app is known by (and from what goes into the log).
    if (u.href !== clientId) return false;
    const host = u.hostname.replace(/^\[|\]$/g, "");
    return u.protocol === "https:" && !u.username && !u.password && !u.hash && !u.port && u.pathname !== "/" && isIP(host) === 0 && host.includes(".");
  } catch {
    return false;
  }
}

const DEADLINE_MS = 8000; // for the whole read: the lookup, the connection and every byte

function getJson(url: string): Promise<unknown> {
  return new Promise((resolve, reject) => {
    // The idle timeout below starts again with every byte, so a host that drips one byte at a time needs this one.
    const deadline = setTimeout(() => req.destroy(new Error(`not done in ${DEADLINE_MS / 1000} s`)), DEADLINE_MS);
    const fail = (e: Error) => {
      clearTimeout(deadline);
      reject(e);
    };
    const req = request(
      url,
      { method: "GET", lookup: publicLookup as never, timeout: 5000, headers: { Accept: "application/json", "User-Agent": "TimeGennie-OAuth/1.0 (+https://timegennie.app/mcp)" } },
      (res) => {
        // No redirects are followed: the address names the document, so the document must be there.
        if (res.statusCode !== 200) {
          res.resume();
          return fail(new Error(`answered ${res.statusCode}`));
        }
        const parts: Buffer[] = [];
        let size = 0;
        res.on("data", (c: Buffer) => {
          size += c.length;
          if (size > MAX_BYTES) req.destroy(new Error("document too large"));
          else parts.push(c);
        });
        res.on("end", () => {
          clearTimeout(deadline);
          try {
            resolve(JSON.parse(Buffer.concat(parts).toString("utf8")));
          } catch {
            reject(new Error("not JSON"));
          }
        });
        res.on("error", fail);
      },
    );
    req.on("timeout", () => req.destroy(new Error("no answer in 5 s")));
    req.on("error", fail);
    req.end();
  });
}

const g = globalThis as unknown as { __gtOAuthApps?: Map<string, { at: number; app: OAuthApp | null }> };
const seen = (g.__gtOAuthApps ??= new Map());
const MOST_SEEN = 500; // addresses remembered at once; the oldest goes first
function remember(url: string, hit: { at: number; app: OAuthApp | null }) {
  seen.delete(url);
  seen.set(url, hit);
  while (seen.size > MOST_SEEN) seen.delete(seen.keys().next().value as string);
}

async function readDocument(url: string): Promise<OAuthApp> {
  const doc = (await getJson(url)) as { client_id?: unknown; client_name?: unknown; redirect_uris?: unknown } | null;
  if (!doc || typeof doc !== "object") throw new Error("not a document");
  // The document must name itself by the very address it was read from, or anyone could borrow someone else's.
  if (doc.client_id !== url) throw new Error("client_id does not match its address");
  const uris = Array.isArray(doc.redirect_uris) ? doc.redirect_uris.filter((u): u is string => typeof u === "string") : [];
  if (uris.length === 0 || uris.length > 20 || !uris.every(validRedirect)) throw new Error("redirect_uris missing or not allowed");
  const host = new URL(url).hostname;
  const name = (typeof doc.client_name === "string" && doc.client_name.trim() ? doc.client_name.trim() : host).slice(0, 80);
  return { id: url, name, redirectUris: uris, host };
}

const reading = new Map<string, Promise<OAuthApp | null>>();
const MOST_READS = 4; // documents being read at one moment; a fifth address waits for its next try

async function metadataApp(url: string): Promise<OAuthApp | null> {
  if (!isMetadataUrl(url)) return null;
  const hit = seen.get(url);
  if (hit && Date.now() - hit.at < (hit.app ? FRESH_MS : RETRY_MS)) return hit.app;
  const running = reading.get(url);
  if (running) return running;
  if (reading.size >= MOST_READS) return hit?.app ?? null;
  const read = (async () => {
    try {
      const app = await readDocument(url);
      remember(url, { at: Date.now(), app });
      return app;
    } catch (e) {
      console.error("[oauth] could not read", url, "-", (e as Error).message);
      // An app someone has connected before keeps working from its row while its own host is down.
      const row = await prisma.oAuthClient.findUnique({ where: { id: url } }).catch(() => null);
      const app = row ? { id: row.id, name: row.name, redirectUris: row.redirectUris, host: new URL(url).hostname } : null;
      remember(url, { at: Date.now() - (app ? FRESH_MS - RETRY_MS : 0), app }); // either way, ask again in a minute
      return app;
    } finally {
      reading.delete(url);
    }
  })();
  reading.set(url, read);
  return read;
}

/**
 * Keeps a row for an app named by its address, once someone has allowed it: the panel and the Profile page name
 * connections by it, and it stands in when the app's host is down. Never before that, so the table grows with the
 * apps people connect and not with the addresses someone throws at the Allow page.
 */
export async function keepApp(app: OAuthApp): Promise<void> {
  if (!app.host) return;
  await prisma.oAuthClient
    .upsert({ where: { id: app.id }, create: { id: app.id, name: app.name, redirectUris: app.redirectUris }, update: { name: app.name, redirectUris: app.redirectUris } })
    .catch((e) => console.error("[oauth] app not saved:", (e as Error).message));
}

/** The app behind a client_id, or null when there is none we can vouch for. */
export async function findApp(clientId: string): Promise<OAuthApp | null> {
  if (!clientId) return null;
  if (clientId.startsWith("https://")) return metadataApp(clientId);
  const row = await prisma.oAuthClient.findUnique({ where: { id: clientId } });
  return row ? { id: row.id, name: row.name, redirectUris: row.redirectUris, host: null } : null;
}

/**
 * Registration (RFC 7591). The same app registers again every time someone connects it (Claude and ChatGPT do, once per
 * person), and nothing in a registration is secret or personal: an app with the same name and addresses gets the row it
 * already has. The table stays as long as the list of apps, not as long as the list of people.
 */
export async function registerApp(name: string, uris: string[]): Promise<{ id: string; name: string; redirectUris: string[]; createdAt: Date }> {
  const sorted = [...new Set(uris)].sort();
  const same = await prisma.oAuthClient.findFirst({ where: { name, redirectUris: { equals: sorted }, NOT: { id: { startsWith: "https://" } } }, orderBy: { createdAt: "asc" } });
  return same ?? (await prisma.oAuthClient.create({ data: { name, redirectUris: sorted } }));
}
