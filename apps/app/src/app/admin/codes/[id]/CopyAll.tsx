"use client";

import { useState } from "react";

function useCopied(): [boolean, (text: string) => void] {
  const [ok, setOk] = useState(false);
  return [
    ok,
    (text) =>
      navigator.clipboard?.writeText(text).then(() => {
        setOk(true);
        setTimeout(() => setOk(false), 1400);
      }),
  ];
}

/** Every usable code, one per line — ready to paste into a message or a sheet. */
export function CopyAll({ codes }: { codes: string[] }) {
  const [ok, copy] = useCopied();
  return (
    <button type="button" onClick={() => copy(codes.join("\n"))} className="btn-ghost">
      {ok ? "Copied" : codes.length === 1 ? "Copy the code" : `Copy ${codes.length} usable codes`}
    </button>
  );
}

/** A code you can click to copy. */
export function CodeChip({ code, dim }: { code: string; dim?: boolean }) {
  const [ok, copy] = useCopied();
  return (
    <button
      type="button"
      onClick={() => copy(code)}
      title="Copy"
      className={`group inline-flex items-center gap-2 rounded-md px-2 py-1 text-[15px] font-medium tracking-[0.06em] transition hover:bg-raised ${dim ? "text-faint line-through" : ""}`}
    >
      {code}
      <span className={`text-xs tracking-normal ${ok ? "text-cyan" : "text-faint opacity-0 group-hover:opacity-100"}`}>{ok ? "Copied" : "Copy"}</span>
    </button>
  );
}
