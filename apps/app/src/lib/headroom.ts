import "server-only";
import { adminAlert } from "./adminAlert";
import { usdCost } from "./money";
import { providerOf } from "./providers";

// What the platform still lets us spend: the account balance and, when our key has one, what is left of its spend limit.
// A job the platform would refuse is refused here instead, before anyone is charged. An expensive job may not take the
// last of it: the reserve keeps the cheap videos and the free images running while someone tops up.

const READ_EVERY_MS = 60_000;
const FRESH_MS = 5_000;
export const RESERVE_USD = 10;
export const EXPENSIVE_USD = 0.5;

interface Room {
  balance: number | null;
  keyLeft: number | null;
  at: number;
  spent: number; // sent since the last read
}
interface Refusals {
  count: number;
  since: Date;
  last: { at: Date; model: string; usd: number; left: number };
}

const g = globalThis as unknown as { __gtRoom?: Map<string, Room>; __gtRefusals?: Refusals | null; __gtRoomAlertAt?: number };
const rooms = (g.__gtRoom ??= new Map());

async function read(provider: string): Promise<Room> {
  const p = providerOf(provider);
  const [balance, key] = await Promise.all([
    p.balance ? p.balance().catch(() => null) : Promise.resolve(null),
    p.keyLimit ? p.keyLimit().catch(() => null) : Promise.resolve(null),
  ]);
  const room: Room = { balance, keyLeft: key?.left ?? null, at: Date.now(), spent: 0 };
  rooms.set(provider, room);
  return room;
}

/** The smaller of the two, less what went out since the read. null when the platform told us neither. */
function leftOf(r: Room): number | null {
  const xs = [r.balance, r.keyLeft].filter((x): x is number => typeof x === "number");
  return xs.length ? Math.min(...xs) - r.spent : null;
}

const needed = (usd: number) => (usd >= EXPENSIVE_USD ? usd + RESERVE_USD : usd);

/** null: go ahead. Otherwise what to tell the person; nothing has been charged yet. */
export async function roomFor(provider: string, usd: number, model: string): Promise<string | null> {
  let r = rooms.get(provider);
  if (!r || Date.now() - r.at > READ_EVERY_MS) r = await read(provider);
  let left = leftOf(r);
  if (left === null || left >= needed(usd)) return null; // nothing known: the platform decides
  // Never refuse on an old number: someone may have topped up a minute ago.
  if (Date.now() - r.at > FRESH_MS) {
    r = await read(provider);
    left = leftOf(r);
    if (left === null || left >= needed(usd)) return null;
  }
  await noteRefusal(provider, model, usd, left, r);
  // A cheap job would still go out: point the person at it. Otherwise everything is waiting for a top-up.
  return usd >= EXPENSIVE_USD && left >= EXPENSIVE_USD ? "This option is busy right now. Try another one, or try again later." : "Creating is paused for a moment. Try again a little later.";
}

/** A job went out: take it off what is left until the next read, so a burst of starts can't spend past it. */
export function tookFrom(provider: string, usd: number) {
  const r = rooms.get(provider);
  if (r) r.spent += usd;
}

async function noteRefusal(provider: string, model: string, usd: number, left: number, r: Room) {
  const now = new Date();
  const was = g.__gtRefusals;
  g.__gtRefusals = { count: (was?.count ?? 0) + 1, since: was?.since ?? now, last: { at: now, model, usd, left } };
  if (Date.now() - (g.__gtRoomAlertAt ?? 0) < 3_600_000) return;
  g.__gtRoomAlertAt = Date.now();
  const parts = [r.balance !== null ? `balance ${usdCost(r.balance)}` : null, r.keyLeft !== null ? `key limit ${usdCost(r.keyLeft)} left` : null].filter(Boolean).join(", ");
  await adminAlert(`${provider} can take ${usdCost(Math.max(0, left))} more (${parts}). Refused a ${usdCost(usd)} job on ${model}. Top up the balance or raise the key's limit.`);
}

/** For the System page: refusals since the app started, the last one first. */
export const refusals = (): Refusals | null => g.__gtRefusals ?? null;
