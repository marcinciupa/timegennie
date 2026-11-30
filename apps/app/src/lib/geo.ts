import "server-only";
import { readFile } from "node:fs/promises";
import { isIP } from "node:net";
import { gunzipSync } from "node:zlib";
import { Reader, type CountryResponse } from "mmdb-lib";

// The country of an IP address, for staff in the admin panel. DB-IP's free "IP to Country Lite" database, looked up on
// this server: no address leaves it. Its licence (CC BY 4.0) asks for a link back to db-ip.com on every page that shows
// a result (GeoCredit in app/admin/ui.tsx). The app fetches the month's file itself (about 4 MB), keeps it in memory and
// fetches the next one when a new month starts; until it has one, the panel shows the addresses without countries.
// GEO_COUNTRY_DB points at a local .mmdb file instead: the tests, or a server without the internet.

type Rec = CountryResponse;

const fileUrl = (month: string) => `https://download.db-ip.com/free/dbip-country-lite-${month}.mmdb.gz`;
const MAX_BYTES = 64 * 1024 * 1024;
const WAIT_MS = 3000; // a page waits this long for the first copy, then shows the addresses without countries
const RETRY_MS = 60 * 60_000; // after a failed download
const LATE_MS = 6 * 60 * 60_000; // the new month's file comes out a day or so into the month

let db: { reader: Reader<Rec>; month: string } | null = null;
let loading: Promise<void> | null = null;
let nextTry = 0;

const monthOf = (d: Date) => d.toISOString().slice(0, 7);
const monthBefore = (d: Date) => monthOf(new Date(Date.UTC(d.getUTCFullYear(), d.getUTCMonth() - 1, 15)));
const current = () => !!db && (db.month === "file" || db.month === monthOf(new Date()));

async function download(month: string): Promise<Buffer | null> {
  const res = await fetch(fileUrl(month), { signal: AbortSignal.timeout(60_000) });
  if (res.status === 404) return null;
  if (!res.ok) throw new Error(`DB-IP answered ${res.status}`);
  if (Number(res.headers.get("content-length") ?? 0) > MAX_BYTES) throw new Error("DB-IP's file is too big");
  const gz = Buffer.from(await res.arrayBuffer());
  if (gz.length > MAX_BYTES) throw new Error("DB-IP's file is too big");
  return gunzipSync(gz, { maxOutputLength: MAX_BYTES });
}

function open(buf: Buffer): Reader<Rec> {
  const r = new Reader<Rec>(buf);
  if (!/country/i.test(r.metadata.databaseType)) throw new Error(`not a country database: ${r.metadata.databaseType}`);
  return r;
}

async function load(): Promise<void> {
  const file = process.env.GEO_COUNTRY_DB;
  if (file) {
    db = { reader: open(await readFile(file)), month: "file" };
    return;
  }
  const now = new Date();
  for (const month of [monthOf(now), monthBefore(now)]) {
    if (db?.month === month) return; // the newest there is: this month's is not out yet
    const buf = await download(month);
    if (buf) {
      db = { reader: open(buf), month };
      return;
    }
  }
  throw new Error("DB-IP has no file for this month or the one before");
}

/** Starts a download when there is no copy or a new month began. The old copy keeps answering meanwhile. */
function refresh(): Promise<void> | null {
  if (loading || current() || Date.now() < nextTry) return loading;
  loading = load()
    .then(() => {
      nextTry = current() ? 0 : Date.now() + LATE_MS;
    })
    .catch((e) => {
      nextTry = Date.now() + RETRY_MS;
      console.error("[geo] no country database:", (e as Error).message);
    })
    .finally(() => {
      loading = null;
    });
  return loading;
}

/** The two-letter code of each address that has one ("PL"). Private and unknown addresses are left out. Never fails. */
export async function countriesOf(ips: Iterable<string | null | undefined>): Promise<Map<string, string>> {
  const out = new Map<string, string>();
  try {
    const pending = refresh();
    if (!db && pending) {
      let timer: NodeJS.Timeout | undefined;
      await Promise.race([pending, new Promise((r) => (timer = setTimeout(r, WAIT_MS)))]);
      clearTimeout(timer);
    }
    if (!db) return out;
    for (const ip of ips) {
      if (!ip || out.has(ip)) continue;
      const plain = ip.replace(/^::ffff:/i, "").split("/")[0]; // an allowed range of a key: its first address
      if (!isIP(plain)) continue;
      const rec = db.reader.get(plain);
      const code = rec?.country?.iso_code ?? rec?.registered_country?.iso_code;
      if (code && /^[A-Z]{2}$/.test(code)) out.set(ip, code);
    }
  } catch (e) {
    console.error("[geo] lookup failed:", (e as Error).message);
  }
  return out;
}
