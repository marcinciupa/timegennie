"use client";

import { useEffect, useState } from "react";
import { REPORT_REASONS } from "@/lib/reportReasons";
import { COMPANY, legalUrl } from "@/lib/legal";

const field =
  "mt-2 block w-full rounded-xl border border-line-strong bg-bg px-3 py-2 text-sm text-ink placeholder:text-faint focus:border-accent focus:outline-none focus:ring-2 focus:ring-accent/20";

// Quiet link under the page; opens a short form in place. No account needed.
export function ReportForm({ token, what }: { token: string; what: "video" | "image" }) {
  const [open, setOpen] = useState(false);
  const [reason, setReason] = useState("");
  const [details, setDetails] = useState("");
  const [email, setEmail] = useState("");
  const [name, setName] = useState("");
  const [goodFaith, setGoodFaith] = useState(false);
  const [sending, setSending] = useState(false);
  const [sent, setSent] = useState(false);
  const [error, setError] = useState<string | null>(null);

  // "Report this video" in Explore's open view leads here with #report: the form is open and in view.
  useEffect(() => {
    if (window.location.hash !== "#report") return;
    setOpen(true);
    requestAnimationFrame(() => document.getElementById("report")?.scrollIntoView({ block: "center" }));
  }, []);

  if (sent)
    return (
      <p role="status" className="mt-8 text-sm text-muted">
        Thanks. We&apos;ll review this {what}.
      </p>
    );

  if (!open)
    return (
      <button id="report" type="button" onClick={() => setOpen(true)} className="mt-8 text-sm text-faint underline-offset-4 hover:text-muted hover:underline">
        Report this {what}
      </button>
    );

  async function send(e: React.FormEvent) {
    e.preventDefault();
    setSending(true);
    setError(null);
    const r = await fetch(`/api/share/${token}/report`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ reason, details, email, name, goodFaith }),
    }).catch(() => null);
    const j = r ? await r.json().catch(() => ({})) : {};
    setSending(false);
    if (r?.ok) setSent(true);
    else setError(j.error ?? "The report didn't go through. Try again in a minute.");
  }

  return (
    <form id="report" onSubmit={send} className="mt-8 rounded-xl border border-line bg-panel/80 p-4">
      <fieldset>
        <legend className="text-sm font-medium">What&apos;s wrong with this {what}?</legend>
        <div className="mt-3 space-y-2">
          {REPORT_REASONS.map((r) => (
            <label key={r.id} className="flex cursor-pointer items-center gap-2 text-sm text-muted has-[:checked]:text-ink">
              <input type="radio" name="reason" value={r.id} checked={reason === r.id} onChange={() => setReason(r.id)} className="h-4 w-4 accent-accent" />
              {r.label}
            </label>
          ))}
        </div>
      </fieldset>
      <label className="mt-4 block text-sm text-muted">
        Tell us more (optional)
        <textarea value={details} onChange={(e) => setDetails(e.target.value)} rows={3} maxLength={2000} className={field} />
      </label>
      <label className="mt-3 block text-sm text-muted">
        Your email, if you want an answer (optional)
        <input type="email" value={email} onChange={(e) => setEmail(e.target.value)} maxLength={200} className={field} />
      </label>
      <label className="mt-3 block text-sm text-muted">
        Your name (optional; leave it out for reports about child abuse)
        <input value={name} onChange={(e) => setName(e.target.value)} maxLength={120} autoComplete="name" className={field} />
      </label>
      <label className="mt-3 flex cursor-pointer items-start gap-2 text-sm text-muted">
        <input type="checkbox" checked={goodFaith} onChange={(e) => setGoodFaith(e.target.checked)} className="mt-0.5 h-4 w-4 shrink-0 accent-[var(--color-cta)]" />
        I believe in good faith that this report is accurate and complete. (optional)
      </label>
      {error && (
        <p role="alert" className="mt-3 text-sm text-danger">
          {error}
        </p>
      )}
      <div className="mt-4 flex gap-2">
        <button disabled={!reason || sending} className="btn-primary">
          {sending ? "Sending…" : "Send report"}
        </button>
        <button type="button" onClick={() => setOpen(false)} className="btn-ghost">
          Cancel
        </button>
      </div>
      {/* GDPR art. 13 notice at the point of collection + DSA art. 16 (notice and action). */}
      <p className="mt-4 text-xs leading-relaxed text-faint">
        A person at TimeGennie reviews every report. We keep a coded form of your IP address (to stop spam) until a day after we decide,
        and your report, name and email for 12 months after we decide. We don&apos;t tell the creator who reported.{" "}
        <a href={`${legalUrl("content-policy")}#reporting`} className="text-muted underline underline-offset-2 hover:text-ink">
          How we handle reports
        </a>{" "}
        and our{" "}
        <a href={legalUrl("privacy")} className="text-muted underline underline-offset-2 hover:text-ink">
          Privacy Policy
        </a>
        . Other content: {COMPANY.email}
      </p>
    </form>
  );
}
