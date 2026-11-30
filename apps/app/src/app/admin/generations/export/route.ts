import { adminLog, panelActor } from "@/lib/admin";
import { CSV_MAX_ROWS, GEN_CSV_HEAD, csv, genCsvRow, genSummary, generationWhere } from "@/lib/adminQueries";
import { prisma } from "@/lib/prisma";

// For accounting and analysis: the filters on the page, no prompt text.
export async function GET(req: Request) {
  const a = await panelActor();
  if (!a) return new Response("Not found", { status: 404 });
  const q = new URL(req.url).searchParams;
  const days = q.get("days");
  const where = generationWhere({
    kind: q.get("kind") ?? undefined,
    status: q.get("status") ?? undefined,
    platform: q.get("platform") ?? undefined,
    effect: q.get("effect") ?? undefined,
    preset: q.get("preset") ?? undefined,
    model: q.get("model") ?? undefined,
    days: days === "all" ? null : Number(days) || 7,
    q: q.get("q") ?? undefined,
    prompts: true,
    shared: q.get("shared") ?? undefined,
  });
  const rows = await prisma.generation.findMany({ where, orderBy: { createdAt: "desc" }, take: CSV_MAX_ROWS });
  await adminLog(a, "generations.csv", undefined, { rows: rows.length });
  return new Response(csv([GEN_CSV_HEAD, ...rows.map((g) => genCsvRow(genSummary(g)))]), {
    headers: { "Content-Type": "text/csv; charset=utf-8", "Content-Disposition": 'attachment; filename="timegennie-generations.csv"', "Cache-Control": "no-store" },
  });
}
