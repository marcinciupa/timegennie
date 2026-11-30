import "server-only";
import { prisma } from "./prisma";
import { accountSuspendedEmail, exploreOffEmail, fileRemovedEmail, linkOffEmail, reportDecisionEmail, reportReceivedEmail } from "./email/kinds";
import { render } from "./email/render";
import { mailOf, sendMail } from "./mail";

// DSA art. 17: when we restrict someone's content or account we tell them what, why, on which rule, that a person
// decided, and how to appeal. The ground is picked by the admin (reports page: taken from the report reason).
// The words are in lib/email/kinds.ts.
export const GROUNDS = [
  { id: "sexual", label: "Sexual or nude content", rule: "Sexual content" },
  { id: "minors", label: "Content involving minors", rule: "Protecting children" },
  { id: "person", label: "Real person without consent / intimate imagery", rule: "Real people and consent" },
  { id: "deceptive", label: "Deceptive deepfake, impersonation or fraud", rule: "Deception and impersonation" },
  { id: "hate", label: "Hate, harassment or bullying", rule: "Hate and harassment" },
  { id: "violence", label: "Violence, extremism or self-harm", rule: "Violence and harm" },
  { id: "copyright", label: "Copyright or trademark", rule: "Other people's rights" },
  { id: "illegal", label: "Other illegal content", rule: "Illegal content" },
  { id: "spam", label: "Spam, scams or misleading ads", rule: "Spam and scams" },
  { id: "other", label: "Other breach of the Terms", rule: "Terms of Service" },
] as const;

export type Ground = (typeof GROUNDS)[number]["id"];
export const groundOf = (v: FormDataEntryValue | null | undefined): (typeof GROUNDS)[number] =>
  GROUNDS.find((g) => g.id === String(v ?? "")) ?? GROUNDS[GROUNDS.length - 1];

// Report reasons (lib/reportReasons.ts) → ground, so "Turn off link" from the reports list needs no extra choice.
export const groundForReport = (reason: string): Ground =>
  (({ minor: "minors", deceptive: "deceptive", illegal: "illegal", spam: "spam", sexual: "sexual", violence: "violence", hate: "hate", person: "person", copyright: "copyright" }) as Record<string, Ground>)[reason] ?? "other";

/** The last day to appeal (DSA art. 20: at least six months). */
function sixMonths() {
  const d = new Date();
  d.setUTCMonth(d.getUTCMonth() + 6);
  return d;
}

const kindOf = (k: string) => (k === "image" ? "image" : "video");

export async function notifyLinkTurnedOff(generationId: string, ground: Ground, note: string, reported: boolean) {
  const g = await prisma.generation.findUnique({ where: { id: generationId }, select: { kind: true, prompt: true, createdAt: true, user: { select: { email: true } } } });
  if (!g?.user.email) return false;
  const email = linkOffEmail({ what: kindOf(g.kind), createdAt: g.createdAt, prompt: g.prompt ?? "", ground: groundOf(ground), note, reported, appealBy: sixMonths() });
  return sendMail(mailOf(g.user.email, render(email)));
}

/** Taken off Explore (#T1553): the link still works, so the open reports stay open and nobody else is told. */
export async function notifyTakenOffExplore(generationId: string, ground: Ground, note: string) {
  const g = await prisma.generation.findUnique({
    where: { id: generationId },
    select: { kind: true, prompt: true, createdAt: true, user: { select: { email: true } }, _count: { select: { reports: { where: { resolvedAt: null } } } } },
  });
  if (!g?.user.email) return false;
  const email = exploreOffEmail({ what: kindOf(g.kind), createdAt: g.createdAt, prompt: g.prompt ?? "", ground: groundOf(ground), note, reported: g._count.reports > 0, appealBy: sixMonths() });
  return sendMail(mailOf(g.user.email, render(email)));
}

export async function notifyFileRemoved(
  email: string | null,
  g: { kind: string; prompt: string; createdAt: Date },
  ground: Ground,
  note: string,
  madeFromIt = 0,
  reported = false,
) {
  if (!email) return false;
  const e = fileRemovedEmail({ what: kindOf(g.kind), createdAt: g.createdAt, prompt: g.prompt ?? "", ground: groundOf(ground), note, madeFromIt, reported, appealBy: sixMonths() });
  return sendMail(mailOf(email, render(e)));
}

export async function notifyAccountBlocked(userId: string, ground: Ground, note: string) {
  const u = await prisma.user.findUnique({ where: { id: userId }, select: { email: true } });
  if (!u?.email) return false;
  return sendMail(mailOf(u.email, render(accountSuspendedEmail({ ground: groundOf(ground), note, appealBy: sixMonths() }))));
}

// DSA art. 16(4)–(5): a reporter who left an email gets a receipt and, later, the decision.
// Fixed text only (never the reported content or the reporter's words), so the form can't be used to mail others.
export async function notifyReportReceived(email: string) {
  return sendMail(mailOf(email, render(reportReceivedEmail())));
}

export async function notifyReportDecision(emails: string[], outcome: "disabled" | "dismissed") {
  const r = render(reportDecisionEmail({ outcome }));
  const unique = [...new Set(emails.map((e) => e.toLowerCase()))];
  await Promise.all(unique.map((to) => sendMail(mailOf(to, r))));
  return unique.length;
}
