import { handleAdminApi } from "@/lib/adminApi/gateway";

// The admin API has one entry: see lib/adminApi/gateway.ts for the checks and routes.ts for what exists.
export const dynamic = "force-dynamic";

const run = async (req: Request, ctx: { params: Promise<{ path?: string[] }> }) => handleAdminApi(req, (await ctx.params).path ?? []);

export const GET = run;
export const POST = run;
export const PUT = run;
export const DELETE = run;
export const PATCH = run;
export const OPTIONS = run; // without this Next answers by itself and shows that the route exists
