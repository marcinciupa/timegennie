import "server-only";

// MCP clients that run in a browser (e.g. MCP Inspector) call the OAuth and MCP endpoints cross-origin.
export const CORS = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Methods": "GET, POST, DELETE, OPTIONS",
  // Mcp-Method and Mcp-Name: every request carries them since protocol 2026-07-28. Mcp-Session-Id: older clients still send it.
  "Access-Control-Allow-Headers": "Authorization, Content-Type, Accept, Mcp-Protocol-Version, Mcp-Method, Mcp-Name, Mcp-Session-Id, Last-Event-ID",
  "Access-Control-Expose-Headers": "WWW-Authenticate, Mcp-Session-Id",
};

export const json = (body: unknown, status = 200, headers: Record<string, string> = {}) =>
  Response.json(body, { status, headers: { ...CORS, "Cache-Control": "no-store", ...headers } });

export const preflight = () => new Response(null, { status: 204, headers: CORS });
