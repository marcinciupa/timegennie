"use client";

import { useRef, useState } from "react";

export interface SlotValue {
  id: string; // upload id, or "gen:<generationId>" when it is one of the user's own images
  url: string;
}

/** Uploads one image; used by the slots and by drop/paste anywhere on the form. */
export async function uploadImage(file: File): Promise<{ ok: true; value: SlotValue } | { ok: false; error: string }> {
  if (!/^image\/(png|jpeg|webp)$/.test(file.type)) return { ok: false, error: "Use a PNG, JPG or WebP image" };
  const fd = new FormData();
  fd.append("file", file);
  const r = await fetch("/api/uploads", { method: "POST", body: fd });
  const j = await r.json().catch(() => ({}));
  if (!r.ok) return { ok: false, error: j.error ?? "Upload failed. Try another image." };
  return { ok: true, value: { id: j.id, url: j.url } };
}

// One compact image input: click, drop, or drop anywhere on the form (handled by Composer).
export function ImageSlot({
  label,
  hint,
  value,
  onChange,
  height = 104,
  onSignIn,
}: {
  label: string;
  hint?: string;
  value: SlotValue | null;
  onChange: (v: SlotValue | null) => void;
  height?: number;
  /** Set for visitors: photos are stored with an account, so choosing one asks to sign in first. */
  onSignIn?: () => void;
}) {
  const input = useRef<HTMLInputElement>(null);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [over, setOver] = useState(false);

  async function upload(file: File) {
    if (onSignIn) return onSignIn();
    setBusy(true);
    setError(null);
    const r = await uploadImage(file);
    setBusy(false);
    if (!r.ok) return setError(r.error);
    onChange(r.value);
  }

  return (
    <div>
      <button
        type="button"
        onClick={() => (onSignIn ? onSignIn() : input.current?.click())}
        onDragOver={(e) => {
          e.preventDefault();
          e.stopPropagation();
          setOver(true);
        }}
        onDragLeave={() => setOver(false)}
        onDrop={(e) => {
          e.preventDefault();
          e.stopPropagation();
          setOver(false);
          const f = e.dataTransfer.files?.[0];
          if (f) upload(f);
        }}
        style={{ height }}
        className={`group relative flex w-full items-center justify-center overflow-hidden rounded-lg border-2 border-dashed text-center transition ${
          value ? "border-transparent bg-black" : over ? "border-accent bg-accent/[0.1]" : "border-line-strong bg-bg hover:border-accent/70"
        }`}
      >
        {value ? (
          <>
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img src={value.url} alt={label} className="absolute inset-0 h-full w-full object-contain" />
            <span className="absolute inset-x-0 bottom-0 bg-black/65 py-0.5 text-[11px] text-white opacity-0 transition group-hover:opacity-100">
              Replace
            </span>
          </>
        ) : (
          <span className="px-2">
            <span className="block text-xl leading-none text-accent">{busy ? "…" : "+"}</span>
            <span className="mt-1 block text-xs font-semibold text-ink">{busy ? "Uploading" : label}</span>
            {hint && !busy && <span className="mt-0.5 block text-[11px] leading-tight text-faint">{hint}</span>}
          </span>
        )}
      </button>
      {value && (
        <button type="button" onClick={() => onChange(null)} className="mt-1 text-xs text-muted hover:text-ink">
          Remove
        </button>
      )}
      {error && <p className="mt-1 text-xs text-danger">{error}</p>}
      <input
        ref={input}
        type="file"
        accept="image/png,image/jpeg,image/webp"
        className="hidden"
        onChange={(e) => {
          const f = e.target.files?.[0];
          if (f) upload(f);
          e.target.value = "";
        }}
      />
    </div>
  );
}

/**
 * A photo kept in the browser as a data: URL (a guest's photo, waiting for sign-in) as a file. Not with fetch(): the
 * production CSP (connect-src 'self') blocks fetching data: URLs, so the upload failed silently (review 25.11.2026).
 */
export function dataUrlFile(url: string, name: string): File | null {
  const m = /^data:([^;,]+);base64,(.*)$/.exec(url);
  if (!m) return null;
  const bin = atob(m[2]);
  const bytes = new Uint8Array(bin.length);
  for (let i = 0; i < bin.length; i++) bytes[i] = bin.charCodeAt(i);
  return new File([bytes], name, { type: m[1] });
}
