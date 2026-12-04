import "server-only";
import { randomUUID } from "node:crypto";
import type { Attachment, Rendered } from "./email/render";
import { noteSent } from "./email/stats";

// Every email goes out from here: the words and the look are in lib/email (kinds.ts, render.ts). Without EMAIL_SERVER
// an email is printed to the log instead, so local runs work.

export type Mail = { to: string; subject: string; text: string; html?: string; attachments?: Attachment[]; kind?: string };

/** An email from lib/email/kinds.ts, rendered, addressed and ready for sendMail. */
export const mailOf = (to: string, r: Rendered): Mail => ({ to, kind: r.kind, subject: r.subject, text: r.text, html: r.html, attachments: r.attachments });

async function deliver(m: Mail) {
  const { createTransport } = await import("nodemailer");
  await createTransport(process.env.EMAIL_SERVER || "smtp://localhost:25").sendMail({
    to: m.to,
    from: process.env.EMAIL_FROM || "TimeGennie <hello@timegennie.app>",
    // Appeals and questions arrive here (statements of reasons ask people to reply).
    replyTo: process.env.MODERATION_REPLY_TO || "hello@timegennie.app",
    subject: m.subject,
    text: m.text,
    html: m.html,
    attachments: m.attachments,
    // Every email is its own event: without this Gmail folds emails with the same subject into one thread, and a
    // fresh sign-in link hides under an old one.
    headers: { "X-Entity-Ref-ID": randomUUID() },
  });
}

/** Never throws: a failed email must not undo the action that triggered it. `count: false` keeps it out of Admin → Emails. */
export async function sendMail(m: Mail, o: { count?: boolean } = {}): Promise<boolean> {
  if (!process.env.EMAIL_SERVER) {
    console.log(`\n[mail] to ${m.to}: ${m.subject}\n${m.text}\n`);
    return false;
  }
  const count = Boolean(m.kind) && o.count !== false;
  try {
    await deliver(m);
    if (count) await noteSent(m.kind!, true);
    return true;
  } catch (e) {
    console.error(`[mail] send failed${m.kind ? ` (${m.kind})` : ""}:`, (e as Error).message);
    if (count) await noteSent(m.kind!, false);
    return false;
  }
}

/** For the sign-in link: a failure throws, so the sign-in page can tell the person the email did not go out. */
export async function sendMailOrThrow(m: Mail): Promise<void> {
  try {
    await deliver(m);
  } catch (e) {
    if (m.kind) await noteSent(m.kind, false);
    throw e;
  }
  if (m.kind) await noteSent(m.kind, true);
}
