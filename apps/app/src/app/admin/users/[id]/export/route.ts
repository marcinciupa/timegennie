import { panelActor } from "@/lib/admin";
import { exportAccount } from "@/lib/adminOps";
import { OpError } from "@/lib/opError";

// A copy of one person's data, for a data access request (GDPR art. 15). Panel only.
export async function GET(_req: Request, ctx: { params: Promise<{ id: string }> }) {
  const a = await panelActor();
  if (!a) return new Response("Not found", { status: 404 });
  const { id } = await ctx.params;
  try {
    const data = await exportAccount(a, id);
    return new Response(JSON.stringify(data, null, 2), {
      headers: { "Content-Type": "application/json; charset=utf-8", "Content-Disposition": `attachment; filename="timegennie-account-${id}.json"`, "Cache-Control": "no-store" },
    });
  } catch (e) {
    if (e instanceof OpError) return new Response(e.message, { status: e.status });
    throw e;
  }
}
