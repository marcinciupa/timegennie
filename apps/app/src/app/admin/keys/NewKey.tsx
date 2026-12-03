"use client";

import { useActionState, useState } from "react";
import { createApiKey, type KeyFormState } from "../actions";
import { GoogleConfirm } from "../GoogleConfirm";
import { input } from "../ui";

const SENSITIVE = new Set(["read:prompts", "write:credits", "publish"]);

export function NewKey({ scopes, ask, email }: { scopes: [string, string][]; ask: "code" | "google" | null; email: string }) {
  const [state, action, busy] = useActionState<KeyFormState, FormData>(createApiKey, {});
  const [copied, setCopied] = useState(false);

  return (
    <div className="space-y-4">
      {state.key && (
        <div role="status" className="rounded-[12px] border border-accent/40 bg-accent/[0.08] p-4">
          <p className="text-sm font-medium">Copy “{state.name}” now. It is shown only this once.</p>
          <code className="mt-2 block break-all rounded-lg bg-bg p-3 text-[13px]" data-testid="new-key">
            {state.key}
          </code>
          <button
            type="button"
            className="btn-ghost mt-3"
            onClick={() =>
              navigator.clipboard?.writeText(state.key!).then(() => {
                setCopied(true);
                setTimeout(() => setCopied(false), 1500);
              })
            }
          >
            {copied ? "Copied" : "Copy key"}
          </button>
        </div>
      )}
      <form action={action} className="space-y-4">
        {state.error && (
          <p role="alert" className="rounded-xl border border-danger/40 bg-danger/[0.08] px-3 py-2 text-sm">
            {state.error}
          </p>
        )}
        <label className="block text-[13px] text-muted">
          Name
          <input name="name" required maxLength={60} placeholder="Pat laptop" className={`${input} mt-2 block w-full`} />
        </label>
        <fieldset>
          <legend className="text-[13px] text-muted">What it can do</legend>
          <div className="mt-2 space-y-2">
            {scopes.map(([id, what]) => (
              <label key={id} className="flex items-start gap-2 text-sm">
                <input type="checkbox" name="scope" value={id} defaultChecked={id === "read"} className="mt-1 accent-[var(--color-cta)]" />
                <span>
                  <code className="text-[13px]">{id}</code>
                  {SENSITIVE.has(id) && <span className="ml-2 text-xs text-[#f5c16c]">sensitive</span>}
                  <span className="block text-[13px] text-muted">{what}</span>
                </span>
              </label>
            ))}
          </div>
        </fieldset>
        <label className="block text-[13px] text-muted">
          Addresses it may call from
          <textarea name="ips" required rows={2} placeholder="203.0.113.7, 2001:db8::1" className={`${input} mt-2 block w-full`} />
          <span className="mt-1 block text-xs text-faint">One address each, or a narrow range up to /24 for IPv4 and /64 for IPv6.</span>
        </label>
        <label className="block text-[13px] text-muted">
          Valid for
          <select name="days" defaultValue="90" className={`${input} mt-2 block w-full`}>
            <option value="7">7 days</option>
            <option value="30">30 days</option>
            <option value="90">90 days</option>
            <option value="365">1 year</option>
          </select>
        </label>
        {ask === "google" && <GoogleConfirm email={email} className="btn-ghost self-start" />}
        {ask === "code" && (
          <label className="block text-[13px] text-muted">
            Code from your app
            <input name="code" required inputMode="numeric" pattern="[0-9]{6}" autoComplete="one-time-code" placeholder="123456" className={`${input} mt-2 block w-32`} />
          </label>
        )}
        <button disabled={busy} className="btn-primary">
          {busy ? "Making the key…" : "Make the key"}
        </button>
      </form>
    </div>
  );
}
