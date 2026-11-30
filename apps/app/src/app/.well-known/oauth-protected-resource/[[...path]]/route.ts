import { resourceMetadata } from "@/lib/oauth";
import { json, preflight } from "@/lib/cors";

// Served at /.well-known/oauth-protected-resource and /.well-known/oauth-protected-resource/mcp.
export const GET = () => json(resourceMetadata());
export const OPTIONS = preflight;
