import { registerApp, validRedirect } from "@/lib/oauthClients";
import { json, preflight } from "@/lib/cors";

// Dynamic client registration (RFC 7591): public clients only, PKCE required at /oauth/authorize.
// Kept for apps that can't name themselves with a Client ID Metadata Document (the MCP specification's first choice).
export async function POST(req: Request) {
  const body = (await req.json().catch(() => ({}))) as { client_name?: unknown; redirect_uris?: unknown } | null;
  const uris = Array.isArray(body?.redirect_uris) ? body.redirect_uris.filter((u): u is string => typeof u === "string") : [];
  if (uris.length === 0 || uris.length > 10 || !uris.every(validRedirect))
    return json({ error: "invalid_redirect_uri", error_description: "Use https redirect URIs (http only on localhost)" }, 400);
  const name = (typeof body?.client_name === "string" && body.client_name.trim() ? body.client_name.trim() : "MCP client").slice(0, 80);
  const c = await registerApp(name, uris);
  return json(
    {
      client_id: c.id,
      client_name: c.name,
      redirect_uris: c.redirectUris,
      client_id_issued_at: Math.floor(c.createdAt.getTime() / 1000),
      token_endpoint_auth_method: "none",
      grant_types: ["authorization_code", "refresh_token"],
      response_types: ["code"],
      scope: "timegennie",
    },
    201,
  );
}
export const OPTIONS = preflight;
