import "server-only";
import { currentAdmin } from "./admin";
import { currentUserId } from "./auth";
import type { Download } from "./invoices";
import { prisma } from "./prisma";

// Invoice, receipt and credit note downloads (/payments/:id/…). Only the buyer, or an admin past the second factor,
// gets a purchase's documents: they carry a billing name and address. Each download asks Stripe, so it is rationed.

const WINDOW_MS = 10 * 60_000;
const PER_WINDOW = 30;
const recent = new Map<string, number[]>();

function rationed(userId: string): boolean {
  const now = Date.now();
  const list = (recent.get(userId) ?? []).filter((t) => now - t < WINDOW_MS);
  if (list.length >= PER_WINDOW) return true;
  list.push(now);
  recent.set(userId, list);
  if (recent.size > 5000) for (const [k, v] of recent) if (!v.some((t) => now - t < WINDOW_MS)) recent.delete(k);
  return false;
}

// Back to the payments page with a word on what went wrong, instead of a bare error page. A relative Location is fine.
const back = (why: "missing" | "error" | "busy") => new Response(null, { status: 303, headers: { Location: `/payments?doc=${why}`, "Cache-Control": "no-store" } });

export async function serveDownload(purchaseId: string, get: () => Promise<Download>): Promise<Response> {
  const userId = await currentUserId();
  if (!userId) return new Response(null, { status: 303, headers: { Location: "/login?callbackUrl=%2Fpayments" } });
  const p = await prisma.purchase.findUnique({ where: { id: purchaseId }, select: { userId: true } });
  if (!p || (p.userId !== userId && !(await currentAdmin()))) return new Response("Not found", { status: 404, headers: { "Content-Type": "text/plain", "Cache-Control": "no-store" } });
  if (rationed(userId)) return back("busy");
  let d: Download;
  try {
    d = await get();
  } catch (e) {
    console.error(`[payments] download for ${purchaseId}:`, (e as Error).message);
    return back("error");
  }
  if (!d) return back("missing");
  if ("url" in d) return new Response(null, { status: 303, headers: { Location: d.url, "Cache-Control": "no-store", "Referrer-Policy": "no-referrer" } });
  return new Response(new Uint8Array(d.pdf), {
    headers: {
      "Content-Type": "application/pdf",
      "Content-Disposition": `attachment; filename="${d.name}"`,
      "Cache-Control": "private, no-store",
      "X-Content-Type-Options": "nosniff",
    },
  });
}
