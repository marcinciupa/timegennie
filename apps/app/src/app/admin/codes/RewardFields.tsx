"use client";

import { useState } from "react";
import { input } from "../ui";

// The choices that change the rest of the form: credits vs discount, many single-use codes vs one shared code.
function Choice<T extends string>({ name, value, onChange, options }: { name: string; value: T; onChange: (v: T) => void; options: { v: T; title: string; sub: string }[] }) {
  return (
    <div className="grid grid-cols-2 gap-2" role="radiogroup">
      {options.map((o) => (
        <button
          key={o.v}
          type="button"
          role="radio"
          aria-checked={value === o.v}
          onClick={() => onChange(o.v)}
          className={`rounded-lg border px-4 py-3 text-left transition ${value === o.v ? "border-accent bg-accent/[0.08]" : "border-line-strong hover:border-line-strong hover:bg-raised/50"}`}
        >
          <span className="block text-sm font-medium">{o.title}</span>
          <span className="mt-0.5 block text-xs text-muted">{o.sub}</span>
        </button>
      ))}
      <input type="hidden" name={name} value={value} />
    </div>
  );
}

export function RewardFields() {
  const [kind, setKind] = useState<"credits" | "discount">("credits");
  const [mode, setMode] = useState<"batch" | "shared">("batch");
  const [amount, setAmount] = useState("5");
  return (
    <>
      <fieldset className="space-y-3">
        <legend className="mb-2 text-[13px] text-muted">The code gives</legend>
        <Choice
          name="kind"
          value={kind}
          onChange={setKind}
          options={[
            { v: "credits", title: "Credits", sub: "Added to the balance at once" },
            { v: "discount", title: "A discount", sub: "Off a top-up, once Stripe is live" },
          ]}
        />
        {kind === "credits" ? (
          <label className="block text-[13px] text-muted">
            Amount in dollars
            <span className="mt-2 flex items-center gap-2">
              <span className="text-lg text-muted">$</span>
              <input name="usd" type="number" min="0.01" max="1000" step="0.01" value={amount} onChange={(e) => setAmount(e.target.value)} required className={`${input} w-28`} />
              <span className="text-sm text-faint">= {Math.round((Number(amount) || 0) * 100).toLocaleString("en-US")} credits</span>
            </span>
          </label>
        ) : (
          <label className="block text-[13px] text-muted">
            Discount
            <span className="mt-2 flex items-center gap-2">
              <input name="percent" type="number" min="1" max="90" step="1" defaultValue="20" required className={`${input} w-24`} />
              <span className="text-lg text-muted">%</span>
            </span>
          </label>
        )}
      </fieldset>

      <fieldset className="space-y-3">
        <legend className="mb-2 text-[13px] text-muted">Codes</legend>
        <Choice
          name="mode"
          value={mode}
          onChange={setMode}
          options={[
            { v: "batch", title: "A batch", sub: "Each code works once, e.g. 3 codes for 3 people" },
            { v: "shared", title: "One shared code", sub: "Many people type the same code" },
          ]}
        />
        {mode === "batch" ? (
          <label className="block text-[13px] text-muted">
            How many codes
            <input name="count" type="number" min="1" max="1000" step="1" defaultValue="3" required className={`${input} mt-2 block w-28`} />
          </label>
        ) : (
          <div className="grid grid-cols-2 gap-3">
            <label className="text-[13px] text-muted">
              The code, empty for a random one
              <input name="code" placeholder="TIMEGENNIE10" maxLength={32} className={`${input} mt-2 block w-full uppercase tracking-wide`} />
            </label>
            <label className="text-[13px] text-muted">
              Max uses, empty for no limit
              <input name="maxUses" type="number" min="1" step="1" placeholder="500" className={`${input} mt-2 block w-full`} />
            </label>
          </div>
        )}
      </fieldset>
    </>
  );
}
