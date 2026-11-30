import { authServerMetadata } from "@/lib/oauth";
import { json, preflight } from "@/lib/cors";

export const GET = () => json(authServerMetadata());
export const OPTIONS = preflight;
