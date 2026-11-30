import { redirect } from "next/navigation";
import { isAdminEmail } from "@/lib/admin";
import { publicPricing } from "@/lib/pricing";
import { currentUserId } from "@/lib/auth";
import { nextExpiry } from "@/lib/credits";
import { isPackPick } from "@/lib/packs";
import { shownToBuyer } from "@/lib/invoices";
import { fulfillSession } from "@/lib/payments";
import { prisma } from "@/lib/prisma";
import { checkoutOpenFor, getStripe, stripeMode } from "@/lib/stripe";
import { CreditsPage } from "./CreditsPage";

export const metadata = { title: "Get Moments | TimeGennie" };
export const dynamic = "force-dynamic";

const LABEL: Record<string, string> = {
  SIGNUP_BONUS: "Welcome Moments",
  GENERATION: "Created",
  REFUND: "Refund",
  PURCHASE: "Top-up",
  ADMIN: "Added by TimeGennie",
  PROMO: "Promo code",
  AD_REWARD: "Collected from an ad",
  EXPIRY: "Expired",
  PAYMENT_REVERSAL: "Payment refunded",
};

type Bought = { credits: number; bonus: number; expires: string | null; invoice: boolean };

// Back from Stripe. The webhook does the same work; whichever comes first adds the credits, so the balance is right on this page.
async function settleReturn(userId: string, sessionId: string): Promise<{ notice: "done" | "pending" | null; bought?: Bought }> {
  try {
    const session = await getStripe()?.checkout.sessions.retrieve(sessionId);
    const mine = session && (await prisma.purchase.findFirst({ where: { stripeSessionId: session.id, userId }, select: { id: true } }));
    if (!session || !mine) return { notice: null }; // not this account's payment: say nothing about it
    await fulfillSession(session);
    const after = await prisma.purchase.findUnique({ where: { id: mine.id }, select: { status: true, paidCredits: true, bonusCredits: true, creditsExpireAt: true, invoiceWanted: true } });
    if (after?.status === "PAID")
      return { notice: "done", bought: { credits: after.paidCredits, bonus: after.bonusCredits, expires: after.creditsExpireAt?.toISOString() ?? null, invoice: after.invoiceWanted } };
    return { notice: after?.status === "PROCESSING" || session.status === "complete" ? "pending" : null };
  } catch (e) {
    console.error("[payments] return page:", (e as Error).message);
    return { notice: null }; // a bad address, or Stripe is down: the webhook still adds the credits of a real payment
  }
}

export default async function Page({ searchParams }: { searchParams: Promise<{ checkout?: string; session_id?: string; pack?: string }> }) {
  const userId = await currentUserId();
  if (!userId) redirect("/login?callbackUrl=%2Fcredits");
  const q = await searchParams;
  const back = q.checkout === "done" && q.session_id ? await settleReturn(userId, q.session_id) : null;
  const notice = q.checkout === "cancelled" ? "cancelled" : (back?.notice ?? null);
  const [user, rows, expiry, payments] = await Promise.all([
    prisma.user.findUnique({ where: { id: userId }, select: { credits: true, email: true } }),
    prisma.creditEntry.findMany({ where: { userId }, orderBy: { createdAt: "desc" }, take: 12 }),
    nextExpiry(userId),
    prisma.purchase.count({ where: shownToBuyer(userId) }),
  ]);
  const gens = await prisma.generation.findMany({
    where: { id: { in: rows.map((r) => r.generationId).filter((x): x is string => !!x) } },
    select: { id: true, kind: true, effect: true, preset: true, inputs: true },
  });
  const what = (id: string | null) => {
    const g = gens.find((x) => x.id === id);
    if (!g) return null;
    if (g.preset === "image-pro") {
      const cast = (g.inputs as { cast?: { kind: string; name: string } } | null)?.cast;
      return cast ? `${cast.kind} “${cast.name}”` : "scene frame";
    }
    if (g.kind === "image") return "image";
    if (g.kind === "talking") return "talking video";
    if (g.kind === "upscale") return "HD upscale";
    return g.effect ? `${g.effect.replace(/-/g, " ")} video` : "video";
  };
  const history = rows.map((r) => ({
    id: r.id,
    label: r.reason === "GENERATION" || r.reason === "REFUND" ? `${LABEL[r.reason]}: ${what(r.generationId) ?? "creation"}` : LABEL[r.reason],
    amount: r.amount,
    at: r.createdAt.toISOString(),
  }));
  const admin = isAdminEmail(user?.email);
  const pricing = await publicPricing();
  return (
    <CreditsPage
      balance={user?.credits ?? 0}
      hasPayments={payments > 0}
      history={history}
      expiry={expiry}
      checkoutOpen={checkoutOpenFor(admin)}
      testMode={admin && stripeMode() === "test"}
      notice={notice}
      bought={back?.bought}
      initialPick={isPackPick(q.pack, pricing) ? q.pack : (pricing.packs.find((p) => p.tag === "Most popular") ?? pricing.packs[0]).id}
      pricing={pricing}
    />
  );
}
