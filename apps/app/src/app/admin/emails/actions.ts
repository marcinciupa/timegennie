"use server";

import { redirect } from "next/navigation";
import { adminLog, panelActor } from "@/lib/admin";
import { EMAILS } from "@/lib/email/kinds";
import { render } from "@/lib/email/render";
import { mailOf, sendMail } from "@/lib/mail";

// A preview goes only to the admin who asks, never to a typed address, so the panel can't be used to mail anyone else.
// It is not counted in Admin → Emails. A few an hour is plenty: it is for seeing one in a real inbox.
const PER_HOUR = 20;
const sent = new Map<string, number[]>();

export async function sendPreview(form: FormData) {
  const a = await panelActor();
  if (!a) throw new Error("Not allowed");
  const info = EMAILS.find((e) => e.kind === String(form.get("kind") ?? ""));
  if (!info) redirect("/admin/emails");
  const v = Math.min(Math.max(Math.trunc(Number(form.get("v"))) || 0, 0), info.samples.length - 1);
  const path = `/admin/emails/${info.kind}?${v ? `v=${v}&` : ""}`;
  const back = (msg: string, bad = false): never => redirect(`${path}${bad ? "err" : "msg"}=${encodeURIComponent(msg)}`);

  const now = Date.now();
  const recent = (sent.get(a.email) ?? []).filter((t) => now - t < 3_600_000);
  if (recent.length >= PER_HOUR) back(`That is ${PER_HOUR} previews in an hour. Try again later.`, true);
  sent.set(a.email, [...recent, now]);

  const r = render(info.samples[v].email());
  const ok = await sendMail({ ...mailOf(a.email, r), subject: `[Preview] ${r.subject}` }, { count: false });
  await adminLog(a, "email.preview", info.kind, { sample: info.samples[v].label, sent: ok });
  if (ok) back(`Sent to ${a.email}. It should arrive within a minute.`);
  back(process.env.EMAIL_SERVER ? "It did not go out. The server log says why." : "This server has no EMAIL_SERVER, so the email went to the server log.", true);
}
