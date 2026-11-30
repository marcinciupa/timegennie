import "server-only";
import { AsyncLocalStorage } from "node:async_hooks";
import { providerOf, type ProviderJob, type Quote } from "./providers";

// Provider quotes depend on the shape of a job only, and the admin pages ask for many at once, so they are kept for an hour.
const g = globalThis as unknown as { __gtQuotes?: Map<string, { q: Quote; at: number }>; __gtQuoteTrace?: AsyncLocalStorage<Trace> };
const quotes = (g.__gtQuotes ??= new Map());

// The daily price watch (lib/priceWatch.ts) prices things through the same code as a job (planJob, itemCost), and needs
// two things from here: today's numbers instead of the kept ones, and what each number is (exact, or an estimate and
// from what). A trace gives both to whatever runs inside it, and to nothing else.
interface Trace {
  fresh: boolean;
  asked: Map<string, Promise<Quote>>; // one question per shape per trace
  seen: Quote[];
}
const trace = (g.__gtQuoteTrace ??= new AsyncLocalStorage<Trace>());

export async function cachedQuote(provider: string, key: string, job: ProviderJob): Promise<number> {
  const k = `${provider}:${key}`;
  const t = trace.getStore();
  if (t) {
    let ask = t.asked.get(k);
    if (!ask) {
      const hit = quotes.get(k);
      // A question the platform failed to answer is forgotten, so whoever asks next (a second try) asks it again.
      ask = (!t.fresh && hit && Date.now() - hit.at < 3_600_000 ? Promise.resolve(hit.q) : fetchQuote(provider, k, job)).catch((e) => {
        t.asked.delete(k);
        throw e;
      });
      t.asked.set(k, ask);
    }
    const q = await ask;
    t.seen.push(q);
    return q.usd;
  }
  const hit = quotes.get(k);
  if (hit && Date.now() - hit.at < 3_600_000) return hit.q.usd;
  return (await fetchQuote(provider, k, job)).usd;
}

async function fetchQuote(provider: string, k: string, job: ProviderJob): Promise<Quote> {
  const q = await providerOf(provider).quoteDetail(job);
  quotes.set(k, { q, at: Date.now() });
  return q;
}

/**
 * Runs `fn` and returns its value with every quote it asked for. `fresh` asks the platform again instead of using the
 * kept numbers (and keeps the new ones, so the next job is priced from today's).
 */
export async function withQuotes<T>(fn: () => Promise<T>, o: { fresh?: boolean; share?: Map<string, Promise<Quote>> } = {}): Promise<{ value: T; quotes: Quote[] }> {
  const t: Trace = { fresh: o.fresh === true, asked: o.share ?? new Map(), seen: [] };
  const value = await trace.run(t, fn);
  return { value, quotes: t.seen };
}

/** One word for what a set of quotes is: exact, or the estimate bases in them ("price_matrix", "request_params + model_history"). */
export function basisOf(qs: Quote[]): { estimated: boolean; basis: string | null } {
  const est = qs.filter((q) => q.estimated);
  if (!est.length) return { estimated: false, basis: null };
  return { estimated: true, basis: [...new Set(est.map((q) => q.basis ?? "estimate"))].sort().join(" + ") };
}
