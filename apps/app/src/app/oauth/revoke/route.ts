import { revoke } from "@/lib/oauth";
import { preflight, CORS } from "@/lib/cors";

export async function POST(req: Request) {
  const token = new URLSearchParams(await req.text()).get("token");
  if (token) await revoke(token);
  return new Response(null, { status: 200, headers: CORS });
}
export const OPTIONS = preflight;
