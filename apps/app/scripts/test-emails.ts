// The email template and every email in the catalog (#T1481), without a database or a mail server:
// npx tsx scripts/test-emails.ts
import assert from "node:assert/strict";
import { EMAILS, fileRemovedEmail, linkOffEmail, purchaseEmail, signInEmail, type EmailKind } from "../src/lib/email/kinds";
import { MARK_CID, MARK_PNG_BASE64 } from "../src/lib/email/mark";
import { previewHtml, render, type Email } from "../src/lib/email/render";

const step = (name: string, f: () => void) => {
  f();
  console.log("ok  ", name);
};
const all = EMAILS.flatMap((i) => i.samples.map((s) => ({ info: i, label: s.label, email: s.email() })));
const hrefs = (html: string) => [...html.matchAll(/href="([^"]*)"/g)].map((m) => m[1].replace(/&amp;/g, "&"));

step("the catalog lists every kind once, and each sample is that kind", () => {
  const every: Record<EmailKind, true> = {
    "sign-in": true,
    purchase: true,
    "credits-expiring": true,
    "link-off": true,
    "explore-off": true,
    "file-removed": true,
    "account-suspended": true,
    "report-received": true,
    "report-decision": true,
    "payments-alert": true,
  };
  assert.deepEqual(EMAILS.map((e) => e.kind).sort(), Object.keys(every).sort());
  for (const x of all) assert.equal(x.email.kind, x.info.kind, `${x.info.kind} / ${x.label}`);
});

step("every email: subject, preheader, title, HTML and text, nothing left unfilled", () => {
  for (const { email, info, label } of all) {
    const r = render(email);
    const where = `${info.kind} / ${label}`;
    assert.ok(r.subject && email.preheader && email.title, where);
    assert.ok(r.html.startsWith("<!doctype html>"), where);
    assert.ok(r.html.includes(`<title>${r.subject.replace(/&/g, "&amp;")}</title>`) || r.html.includes("<title>"), where);
    assert.ok(r.text.startsWith(`${email.title}\n\n`), where);
    for (const bad of ["undefined", "NaN", "[object Object]", "Invalid Date", "null"]) {
      assert.ok(!r.html.includes(bad) && !r.text.includes(bad), `${where}: "${bad}" in the email`);
    }
    assert.ok(!/<[a-z]/i.test(r.text), `${where}: HTML in the plain text`);
    assert.ok(r.html.length < 60_000, `${where}: ${r.html.length} bytes (Gmail cuts emails above 102 KB)`);
    assert.ok(r.html.includes(email.preheader.replace(/&/g, "&amp;").replace(/'/g, "&#39;")), `${where}: preheader`);
    // the footer: who we are, in both versions
    assert.ok(r.html.includes("CoinAxe Ltd") && r.text.includes("CoinAxe Ltd"), where);
    assert.ok(r.text.includes("Questions: hello@timegennie.app"), where);
  }
});

step("no picture from the web: the mark is an inline attachment", () => {
  for (const { email } of all) {
    const r = render(email);
    const srcs = [...r.html.matchAll(/src="([^"]*)"/g)].map((m) => m[1]);
    assert.deepEqual(srcs, [`cid:${MARK_CID}`]);
    assert.ok(!/url\(/.test(r.html), "no CSS background pictures");
    assert.equal(r.attachments.length, 1);
    assert.equal(r.attachments[0].cid, MARK_CID);
    assert.equal(r.attachments[0].contentDisposition, "inline");
    assert.deepEqual([...r.attachments[0].content.subarray(0, 8)], [0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a], "a PNG");
  }
  const p = previewHtml(render(all[0].email));
  assert.ok(!p.includes("cid:") && p.includes(`data:image/png;base64,${MARK_PNG_BASE64}`));
});

step("links: only absolute https and mailto, every link in the HTML also in the text", () => {
  for (const { email, info } of all) {
    const r = render(email);
    for (const h of hrefs(r.html)) {
      assert.match(h, /^(https:\/\/|mailto:)/, `${info.kind}: ${h}`);
      assert.ok(r.text.includes(h.replace(/^mailto:/, "")), `${info.kind}: ${h} missing from the text version`);
    }
  }
  const relative: Email = { kind: "x", subject: "s", preheader: "p", title: "t", blocks: [{ button: "Go", href: "/create" }] };
  assert.throws(() => render(relative), /absolute/);
  const script: Email = { kind: "x", subject: "s", preheader: "p", title: "t", blocks: [{ p: { a: "x", href: "javascript:alert(1)" } }] };
  assert.throws(() => render(script), /absolute/);
});

step("at most one button per email", () => {
  for (const { email, info } of all) assert.ok(email.blocks.filter((b) => "button" in b).length <= 1, info.kind);
});

step("what people typed stays text: escaped in HTML, never turned into links or markup", () => {
  const evil = `<script>alert(1)</script> "quoted" & 'single' **bold** [link](https://evil.example) <img src=x onerror=alert(1)>`;
  const e = linkOffEmail({
    what: "video",
    createdAt: new Date("2026-11-01T10:00:00Z"),
    prompt: evil,
    ground: { rule: "Spam and scams", label: "Spam, scams or misleading ads" },
    note: evil,
    reported: true,
    appealBy: new Date("2027-05-12T00:00:00Z"),
  });
  const r = render(e);
  assert.ok(!r.html.includes("<script") && !r.html.includes("<img src=x"), "raw tags in the HTML");
  assert.ok(r.html.includes("&lt;script&gt;alert(1)&lt;/script&gt;"));
  assert.ok(r.html.includes("&quot;quoted&quot; &amp; &#39;single&#39; **bold** [link](https://evil.example)"));
  assert.ok(!hrefs(r.html).some((h) => h.includes("evil.example")), "a typed link became a link");
  assert.ok(r.text.includes(evil.slice(0, 120)), "the text version keeps the words as typed");
  // a long prompt is cut at 160 characters
  const long = render(fileRemovedEmail({ what: "image", createdAt: new Date(), prompt: "x".repeat(400), ground: { rule: "r", label: "l" }, note: "", madeFromIt: 0, reported: false, appealBy: new Date() }));
  assert.ok(long.text.includes(`“${"x".repeat(160)}…”`) && !long.text.includes("x".repeat(161)));
});

step("sign-in: the button and the written-out link are the link; no fallback line in plain text", () => {
  const url = "https://app.timegennie.app/api/auth/callback/email?callbackUrl=https%3A%2F%2Fapp.timegennie.app%2Fcreate&token=abc&email=a%40b.c";
  const r = render(signInEmail({ url, email: "a@b.c" }));
  assert.deepEqual(
    hrefs(r.html).filter((h) => h.startsWith("https://app.timegennie.app/api/auth")),
    [url, url],
  );
  assert.ok(r.html.includes("word-break:break-all"), "the long link can break on a phone");
  assert.equal(r.text.split(url).length - 1, 1, "the link once in the text version");
  assert.ok(!r.text.includes("If the button does not work"));
  assert.equal(r.subject, "Sign in to TimeGennie");
});

step("purchase: VAT only when there is some, bonus only when there is one, [TEST] only in test mode", () => {
  const base = {
    test: false,
    paidCredits: 500,
    bonusCredits: 0,
    priceCents: 500,
    taxCents: null,
    paidAt: new Date("2026-11-12T09:41:00Z"),
    creditsExpireAt: new Date("2027-11-12T09:41:00Z"),
    invoiceWanted: false,
    withdrawalAckAt: new Date("2026-11-12T09:40:00Z"),
    withdrawalText: "Add my credits right away.",
    termsVersion: "2026-11-11",
    app: "https://app.timegennie.app",
  };
  const plain = render(purchaseEmail(base));
  assert.equal(plain.subject, "500 credits added to your TimeGennie balance");
  assert.ok(plain.text.includes("Paid: $5.00\n") && !plain.text.includes("VAT") && !plain.text.includes("bonus"));
  assert.ok(!plain.text.includes("/payments"), "no invoice line without an invoice");
  assert.ok(plain.text.includes("Date: November 12, 2026, 09:41 UTC"));
  assert.ok(plain.text.includes("Valid until: November 12, 2027"));
  assert.ok(plain.text.includes("On November 12, 2026, 09:40 UTC you asked us to add the credits right away and confirmed:\n\n“Add my credits right away.”"));
  const full = render(purchaseEmail({ ...base, test: true, bonusCredits: 50, taxCents: 90, invoiceWanted: true }));
  assert.equal(full.subject, "[TEST] 550 credits added to your TimeGennie balance");
  assert.ok(full.text.includes("Credits: 500 + 50 bonus") && full.text.includes("Paid: $5.00, including $0.90 VAT"));
  assert.ok(full.text.includes("Payments (https://app.timegennie.app/payments)"));
});

step("statements of reasons: what, why, the rule, what it was based on, a person decided, how to appeal", () => {
  for (const kind of ["link-off", "explore-off", "file-removed", "account-suspended"] as const) {
    const r = render(EMAILS.find((e) => e.kind === kind)!.samples[0].email());
    assert.ok(r.text.includes("Decided by: A person on our team, not an automated system"), kind);
    assert.ok(/Reply to this email within 6 months \(by \w+ \d+, \d{4}\)/.test(r.text), kind);
    assert.ok(r.text.includes("certified out-of-court dispute settlement body or go to court"), kind);
    assert.ok(r.text.includes("Content Policy (https://timegennie.app/content-policy)"), kind);
    assert.ok(/^Why: /m.test(r.text), kind);
  }
  assert.ok(render(EMAILS.find((e) => e.kind === "link-off")!.samples[0].email()).text.includes("How we found it: Someone who watched its public link reported it"));
  assert.ok(render(EMAILS.find((e) => e.kind === "file-removed")!.samples[0].email()).text.includes("How we found it: Our own review."));
});

step("dark mode and the phone layout are there, as separate style blocks", () => {
  const r = render(all[0].email);
  assert.equal((r.html.match(/<style>/g) ?? []).length, 3);
  assert.ok(r.html.includes('<meta name="color-scheme" content="light dark">'));
  assert.ok(r.html.includes("@media (prefers-color-scheme:dark)") && r.html.includes("@media screen and (max-width:600px)"));
  assert.ok(previewHtml(r, true).includes("@media all{") || previewHtml(r, true).includes("@media all"));
});

console.log("all passed");
