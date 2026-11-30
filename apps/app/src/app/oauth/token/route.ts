import { exchangeCode, refresh } from "@/lib/oauth";
import { json, preflight } from "@/lib/cors";

/** The request's fields, from a form (what RFC 6749 asks for) or from JSON. Anything that is not text is left out. */
async function fields(req: Request): Promise<URLSearchParams> {
  if (!(req.headers.get("content-type") ?? "").includes("application/json")) return new URLSearchParams(await req.text());
  const body: unknown = await req.json().catch(() => null);
  const p = new URLSearchParams();
  if (body && typeof body === "object" && !Array.isArray(body)) for (const [k, v] of Object.entries(body)) if (typeof v === "string") p.set(k, v);
  return p;
}

export async function POST(req: Request) {
  const p = await fields(req);
  const grant = p.get("grant_type");
  const r =
    grant === "authorization_code" ? await exchangeCode(p) : grant === "refresh_token" ? await refresh(p) : { error: "unsupported_grant_type" };
  return json(r, "error" in r ? 400 : 200);
}
export const OPTIONS = preflight;
