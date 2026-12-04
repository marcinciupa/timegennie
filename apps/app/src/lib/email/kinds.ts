// Every email TimeGennie sends, in its words (#T1481). Each one is a function from what it needs to know to an Email
// (lib/email/render.ts gives it its look). EMAILS below is the catalog the admin panel shows (Admin → Emails), with
// made-up data for the previews, so add a new email there too.
//
// How they are written: what happened, what it means for you, what you can do. Short sentences, no apologies.
// Statements of reasons (DSA art. 17) keep every fact the law asks for: what we did, why and on which rule, what we
// based it on, that a person decided, and how to appeal. Emails to reporters carry fixed words only, never the reported
// content or the reporter's own words, so the report form can't be used to send our emails to someone else.
import { COMPANY, legalUrl } from "../legal";
import { dateTime, longDate, money, num, words } from "./format";
import type { Block, Email } from "./render";

export type EmailKind =
  | "sign-in"
  | "purchase"
  | "credits-expiring"
  | "link-off"
  | "explore-off"
  | "file-removed"
  | "account-suspended"
  | "report-received"
  | "report-decision"
  | "payments-alert";

// ─── Account ───

export function signInEmail(d: { url: string; email: string }): Email {
  return {
    kind: "sign-in",
    subject: "Sign in to TimeGennie",
    preheader: "Your sign-in link. It works once, for the next 30 minutes.",
    title: "Sign in to TimeGennie",
    blocks: [
      { p: ["Here is your link to sign in as ", { b: d.email }, "."] },
      { button: "Sign in", href: d.url },
      { small: "The link works once and expires in 30 minutes." },
      { small: ["If the button does not work, copy this link into your browser: ", { a: d.url, href: d.url }], only: "html" },
      { small: "Didn't ask for this? You can ignore this email. Nobody can sign in without the link." },
    ],
  };
}

// ─── Money ───

export function purchaseEmail(d: {
  test: boolean;
  paidCredits: number;
  bonusCredits: number;
  priceCents: number;
  taxCents: number | null;
  paidAt: Date;
  creditsExpireAt: Date;
  invoiceWanted: boolean;
  withdrawalAckAt: Date;
  withdrawalText: string;
  termsVersion: string;
  app: string;
}): Email {
  const total = d.paidCredits + d.bonusCredits;
  return {
    kind: "purchase",
    // Terms §10: this confirmation repeats what the buyer agreed to about the right of withdrawal.
    subject: `${d.test ? "[TEST] " : ""}${words(total)} added to your TimeGennie balance`,
    preheader: `Paid ${money(d.priceCents)}. Your credits are valid until ${longDate(d.creditsExpireAt)}.`,
    title: "Thanks for your purchase",
    blocks: [
      { p: [{ b: words(total) }, " are in your TimeGennie balance, ready to use."] },
      {
        rows: [
          ["Credits", d.bonusCredits ? `${num(d.paidCredits)} + ${num(d.bonusCredits)} bonus` : num(d.paidCredits)],
          ["Paid", `${money(d.priceCents)}${d.taxCents ? `, including ${money(d.taxCents)} VAT` : ""}`],
          ["Date", dateTime(d.paidAt)],
          ["Valid until", longDate(d.creditsExpireAt)],
          ["Seller", [{ a: COMPANY.name, href: legalUrl("legal") }]],
        ],
      },
      { button: "Start creating", href: `${d.app}/` },
      {
        small: d.invoiceWanted
          ? ["Your invoice and receipt are on the ", { a: "Payments", href: `${d.app}/payments` }, " page, and your balance on the ", { a: "Credits", href: `${d.app}/credits` }, " page."]
          : ["Your balance is on the ", { a: "Credits", href: `${d.app}/credits` }, " page."],
      },
      { h: "Your right of withdrawal" },
      { p: `On ${dateTime(d.withdrawalAckAt)} you asked us to add the credits right away and confirmed:` },
      { quote: d.withdrawalText },
      { small: ["Terms of Service, version ", d.termsVersion, ": ", { a: "your right of withdrawal", href: `${legalUrl("terms")}#your-right-of-withdrawal` }, "."] },
    ],
    reason: "you bought TimeGennie credits.",
  };
}

/** Sent once per lot, within 30 days of its end (Terms §7). Lots that end on the same day are added up. */
export function creditsExpiringEmail(d: { lots: { credits: number; expiresAt: Date }[]; app: string }): Email {
  const lots = [...d.lots].sort((a, b) => a.expiresAt.getTime() - b.expiresAt.getTime());
  const byDay = new Map<string, number>();
  for (const l of lots) byDay.set(longDate(l.expiresAt), (byDay.get(longDate(l.expiresAt)) ?? 0) + l.credits);
  const total = lots.reduce((a, l) => a + l.credits, 0);
  return {
    kind: "credits-expiring",
    subject: `Your TimeGennie credits expire on ${longDate(lots[0].expiresAt)}`,
    preheader: `${words(total)} will expire soon. Anything you create now uses them first.`,
    title: "Your credits expire soon",
    blocks: [
      { p: [{ b: words(total) }, " on your TimeGennie account will expire:"] },
      { rows: [...byDay].map(([day, n]) => [day, words(n)] as [string, string]) },
      { p: "TimeGennie always uses the credits that expire first, so anything you create now counts against these. Expired credits are removed from your balance and are not refunded." },
      { button: "Use my credits", href: `${d.app}/` },
      { small: ["Your balance and when each part ends are on the ", { a: "Credits", href: `${d.app}/credits` }, " page."] },
    ],
    reason: "you have TimeGennie credits that expire within 30 days.",
  };
}

/** To the team (COMPANY.email): a payment that needs a person. */
export function paymentsAlertEmail(d: { subject: string; text: string; app: string }): Email {
  return {
    kind: "payments-alert",
    subject: `[TimeGennie payments] ${d.subject}`,
    preheader: d.text.slice(0, 140),
    title: d.subject.charAt(0).toUpperCase() + d.subject.slice(1),
    blocks: [{ p: d.text }, { small: ["Open ", { a: "Admin → Payments", href: `${d.app}/admin/payments` }, "."] }],
    reason: "this address gets TimeGennie's payment alerts.",
  };
}

// ─── Moderation (DSA) ───

type Ground = { rule: string; label: string };

/** What every statement of reasons says about the decision and the appeal (DSA art. 17(3), art. 20, art. 21). */
const decidedBy: [string, string] = ["Decided by", "A person on our team, not an automated system"];
const appeal = (by: Date): Block[] => [
  { h: "If you think we got it wrong" },
  { p: `Reply to this email within 6 months (by ${longDate(by)}) and tell us why. Someone who was not part of the first decision will look at it again where possible, and we will tell you the outcome.` },
  { p: "If you live in the EU, you can also use a certified out-of-court dispute settlement body or go to court." },
  { small: [{ a: "Content Policy", href: legalUrl("content-policy") }, " · ", { a: "Terms of Service", href: legalUrl("terms") }] },
];
const why = (g: Ground) => `It breaks our Content Policy (${g.rule}): ${g.label.toLowerCase()}.`;
const prompt = (s: string) => {
  const t = s.trim();
  return t ? [["Prompt", `“${t.length > 160 ? `${t.slice(0, 160)}…` : t}”`] as [string, string]] : [];
};
const found = (reported: boolean): [string, string] => [
  "How we found it",
  reported ? "Someone who watched its public link reported it, and we reviewed it." : "Our own review.",
];

export function linkOffEmail(d: { what: "video" | "image"; createdAt: Date; prompt: string; ground: Ground; note: string; reported: boolean; appealBy: Date }): Email {
  return {
    kind: "link-off",
    subject: `We turned off a public link to your TimeGennie ${d.what}`,
    preheader: `The ${d.what} stays in your library. Here is why, and how to appeal.`,
    title: `We turned off a public link to your ${d.what}`,
    blocks: [
      { p: `People who open the link now see that it is no longer available, and the ${d.what} can't be shared again. It stays in your library, and your account is not affected.` },
      {
        rows: [
          [`The ${d.what}`, `Created ${longDate(d.createdAt)}`],
          ...prompt(d.prompt),
          ["Why", why(d.ground)],
          ...(d.note ? [["Details", d.note] as [string, string]] : []),
          found(d.reported),
          decidedBy,
        ],
      },
      ...appeal(d.appealBy),
    ],
  };
}

export function exploreOffEmail(d: { what: "video" | "image"; createdAt: Date; prompt: string; ground: Ground; note: string; reported: boolean; appealBy: Date }): Email {
  return {
    kind: "explore-off",
    subject: `We took your TimeGennie ${d.what} off the Exhibition`,
    preheader: `Its link still works and it stays in your library. Here is why, and how to appeal.`,
    title: `We took your ${d.what} off the Exhibition`,
    blocks: [
      { p: `It is no longer listed on TimeGennie's Exhibition, and we ask search engines to drop it. Its link still works for the people who have it, the ${d.what} stays in your library, and your account is not affected. It can't be made Public again.` },
      {
        rows: [
          [`The ${d.what}`, `Created ${longDate(d.createdAt)}`],
          ...prompt(d.prompt),
          ["Why", why(d.ground)],
          ...(d.note ? [["Details", d.note] as [string, string]] : []),
          found(d.reported),
          decidedBy,
        ],
      },
      ...appeal(d.appealBy),
    ],
  };
}

export function fileRemovedEmail(d: { what: "video" | "image"; createdAt: Date; prompt: string; ground: Ground; note: string; madeFromIt: number; reported: boolean; appealBy: Date }): Email {
  const also = d.madeFromIt ? `, and ${d.madeFromIt === 1 ? "one creation" : `${d.madeFromIt} creations`} made from it` : "";
  return {
    kind: "file-removed",
    subject: `We removed one of your TimeGennie ${d.what}s`,
    preheader: `It is no longer in your library. Here is why, and how to appeal.`,
    title: `We removed one of your ${d.what}s`,
    blocks: [
      { p: `We removed one of your TimeGennie ${d.what}s${also}. It is no longer in your library and any public link to it has stopped working. Your account is not affected.` },
      {
        rows: [
          [`The ${d.what}`, `Created ${longDate(d.createdAt)}`],
          ...prompt(d.prompt),
          ["Why", why(d.ground)],
          ...(d.note ? [["Details", d.note] as [string, string]] : []),
          found(d.reported),
          decidedBy,
        ],
      },
      ...appeal(d.appealBy),
    ],
  };
}

export function accountSuspendedEmail(d: { ground: Ground; note: string; appealBy: Date }): Email {
  return {
    kind: "account-suspended",
    subject: "Your TimeGennie account is suspended",
    preheader: "Your data is kept and nothing has been deleted. Here is why, and how to appeal.",
    title: "Your account is suspended",
    blocks: [
      { p: "We suspended your TimeGennie account until further notice. While it is suspended you can't sign in, create, use codes or use TimeGennie from Claude or ChatGPT. Your data is kept and nothing has been deleted." },
      {
        rows: [
          ["Why", `A breach of our rules (${d.ground.rule}): ${d.ground.label.toLowerCase()}.`],
          ...(d.note ? [["Details", d.note] as [string, string]] : []),
          decidedBy,
        ],
      },
      { p: "Your credits stay on the account while it is suspended. If we close the account for good, we will tell you what happens to them under our Terms." },
      ...appeal(d.appealBy),
      { small: ["Your data: you can still ask for a copy or for deletion at ", { a: COMPANY.privacyEmail, href: `mailto:${COMPANY.privacyEmail}` }, ". ", { a: "Privacy Policy", href: legalUrl("privacy") }] },
    ],
  };
}

// DSA art. 16(4)–(5). Fixed words only (see the top of this file).
export function reportReceivedEmail(): Email {
  return {
    kind: "report-received",
    subject: "We received your report",
    preheader: "A person on our team will review the link and email you the decision.",
    title: "We received your report",
    blocks: [
      { p: "Thank you for reporting a TimeGennie link. A person on our team will review it, and we will email you our decision." },
      { p: "We don't tell the creator who reported it." },
      { small: ["How we handle reports: ", { a: "Content Policy", href: `${legalUrl("content-policy")}#reporting` }, "."] },
      { small: "If you didn't send this report, you can ignore this email." },
    ],
  };
}

export function reportDecisionEmail(d: { outcome: "disabled" | "dismissed" }): Email {
  const off = d.outcome === "disabled";
  return {
    kind: "report-decision",
    subject: "We reviewed the link you reported",
    preheader: off ? "We turned it off." : "It stays available.",
    title: off ? "We turned off the link you reported" : "The link you reported stays up",
    blocks: [
      {
        p: off
          ? "We reviewed the TimeGennie link you reported and turned it off. It can't be shared again."
          : "We reviewed the TimeGennie link you reported. We found that it doesn't break our Content Policy or the law, so it stays available.",
      },
      { p: "This decision was made by a person on our team." },
      { p: "If you disagree, reply to this email within 6 months and tell us why." },
      { small: ["How we decide: ", { a: "Content Policy", href: legalUrl("content-policy") }, "."] },
    ],
  };
}

// ─── The catalog (Admin → Emails) ───

export interface EmailInfo {
  kind: EmailKind;
  name: string;
  to: string;
  /** A few words for the list. */
  trigger: string;
  when: string;
  /** Made-up data. More than one when the words change with the case. */
  samples: { label: string; email: () => Email }[];
}

const SAMPLE_APP = "https://app.timegennie.app";
const day = 86_400_000;
const ago = (days: number) => new Date(Date.now() - days * day);
const ground = (rule: string, label: string): Ground => ({ rule, label });

export const EMAILS: EmailInfo[] = [
  {
    kind: "sign-in",
    name: "Sign-in link",
    trigger: "Asked for on the sign-in page",
    to: "Whoever signs in with email",
    when: "They ask for a link on the sign-in page, also when connecting Claude or ChatGPT. Google sign-in sends nothing.",
    samples: [
      {
        label: "Sign-in link",
        email: () =>
          signInEmail({ email: "maya@example.com", url: `${SAMPLE_APP}/api/auth/callback/email?callbackUrl=${encodeURIComponent(`${SAMPLE_APP}/create`)}&token=sample-not-a-real-token&email=maya%40example.com` }),
      },
    ],
  },
  {
    kind: "purchase",
    name: "Purchase confirmation",
    trigger: "A payment goes through",
    to: "The buyer",
    when: "As soon as Stripe confirms a payment; retried by the daily round for 7 days if it did not go out. Repeats the right-of-withdrawal statement (Terms §10).",
    samples: [
      {
        label: "With bonus and VAT",
        email: () =>
          purchaseEmail({
            test: false,
            paidCredits: 1000,
            bonusCredits: 100,
            priceCents: 1000,
            taxCents: 153,
            paidAt: ago(0),
            creditsExpireAt: new Date(Date.now() + 365 * day),
            invoiceWanted: true,
            withdrawalAckAt: ago(0),
            withdrawalText: "Add my credits right away. I understand that I lose my 14-day right of withdrawal once they are added.",
            termsVersion: "2026-11-11",
            app: SAMPLE_APP,
          }),
      },
    ],
  },
  {
    kind: "credits-expiring",
    name: "Credits expire soon",
    trigger: "Credits end within 30 days",
    to: "The account owner",
    when: "Once per lot, when its credits end within 30 days (daily round, Terms §7).",
    samples: [
      {
        label: "Two dates",
        email: () =>
          creditsExpiringEmail({
            lots: [
              { credits: 120, expiresAt: new Date(Date.now() + 12 * day) },
              { credits: 40, expiresAt: new Date(Date.now() + 26 * day) },
            ],
            app: SAMPLE_APP,
          }),
      },
    ],
  },
  {
    kind: "link-off",
    name: "Public link turned off",
    trigger: "An admin turns off a link",
    to: "The owner of the link",
    when: "An admin turns off a public link (Reports, Generations or the admin API). A statement of reasons (DSA art. 17).",
    samples: [
      {
        label: "After a report",
        email: () =>
          linkOffEmail({
            what: "video",
            createdAt: ago(9),
            prompt: "a news anchor announcing that the president resigned, realistic studio",
            ground: ground("Deception and impersonation", "Deceptive deepfake, impersonation or fraud"),
            note: "Presented as real news about a real person.",
            reported: true,
            appealBy: new Date(Date.now() + 182 * day),
          }),
      },
    ],
  },
  {
    kind: "explore-off",
    name: "Taken off the Exhibition",
    trigger: "An admin takes a creation off the Exhibition",
    to: "The owner",
    when: "An admin takes a Public creation off the Exhibition (Generations or the admin API); its link keeps working. A statement of reasons (DSA art. 17).",
    samples: [
      {
        label: "Our own review",
        email: () =>
          exploreOffEmail({
            what: "video",
            createdAt: ago(2),
            prompt: "the same logo spinning, version 14",
            ground: ground("Spam and scams", "Spam, scams or misleading ads"),
            note: "Fourteen near-identical posts in an hour.",
            reported: false,
            appealBy: new Date(Date.now() + 182 * day),
          }),
      },
    ],
  },
  {
    kind: "file-removed",
    name: "Video or image removed",
    trigger: "An admin takes a file down",
    to: "The owner",
    when: "An admin takes a file down (Generations or the admin API), with what was made from it. A statement of reasons (DSA art. 17).",
    samples: [
      {
        label: "With one creation made from it",
        email: () =>
          fileRemovedEmail({
            what: "image",
            createdAt: ago(3),
            prompt: "poster with a famous cartoon mouse",
            ground: ground("Other people's rights", "Copyright or trademark"),
            note: "The rights holder asked us to take it down.",
            madeFromIt: 1,
            reported: false,
            appealBy: new Date(Date.now() + 182 * day),
          }),
      },
    ],
  },
  {
    kind: "account-suspended",
    name: "Account suspended",
    trigger: "An admin suspends an account",
    to: "The account owner",
    when: "An admin suspends the account (Users or the admin API). A statement of reasons (DSA art. 17).",
    samples: [
      {
        label: "Suspended",
        email: () =>
          accountSuspendedEmail({
            ground: ground("Spam and scams", "Spam, scams or misleading ads"),
            note: "Repeated links to a fake giveaway.",
            appealBy: new Date(Date.now() + 182 * day),
          }),
      },
    ],
  },
  {
    kind: "report-received",
    name: "Report received",
    trigger: "Someone reports a link",
    to: "Whoever reports a public link and leaves an email",
    when: "Right after the report (DSA art. 16). Fixed words only, so the form can't be used to mail others.",
    samples: [{ label: "Received", email: () => reportReceivedEmail() }],
  },
  {
    kind: "report-decision",
    name: "Decision on a report",
    trigger: "An admin decides a report",
    to: "Reporters who left an email",
    when: "An admin turns the link off, takes the file down, suspends its owner, or dismisses the report (DSA art. 16).",
    samples: [
      { label: "Link turned off", email: () => reportDecisionEmail({ outcome: "disabled" }) },
      { label: "Report dismissed", email: () => reportDecisionEmail({ outcome: "dismissed" }) },
    ],
  },
  {
    kind: "payments-alert",
    name: "Payment alert",
    trigger: "A payment needs a person",
    to: `The team (${COMPANY.email})`,
    when: "A payment needs a person: an amount that does not match, a dispute, a missing invoice or credit note (once a day per problem).",
    samples: [
      {
        label: "Disputed payment",
        email: () =>
          paymentsAlertEmail({
            subject: "disputed payment",
            text: "Purchase cmh3x0sample ($10.00), dispute du_sample, reason fraudulent. Answer it in Stripe. If the dispute is won, give the credits back and clear the pause in Admin → Payments.",
            app: SAMPLE_APP,
          }),
      },
    ],
  },
];

/** Emails the buyer gets from Stripe, not from us: listed so Admin → Emails shows everything a person can receive. */
export const STRIPE_EMAILS = [
  {
    name: "Receipt and invoice",
    to: "The buyer",
    when: "Stripe sends them after each payment (Stripe Dashboard → Settings → Customer emails). Our confirmation does not repeat the documents: it links to Payments, where both can be downloaded.",
  },
  {
    name: "Refund",
    to: "The buyer",
    when: "TimeGennie sends no email of its own about a refund. Stripe emails the buyer only if Refunds is on in the same settings.",
  },
];
