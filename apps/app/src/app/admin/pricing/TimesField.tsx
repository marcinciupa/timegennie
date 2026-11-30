"use client";

import { useEffect, useId, useRef, useState } from "react";
import { marginPct } from "@/lib/margin";
import { input } from "../ui";

// A multiple of the cost (the markup, the floor), with the margin it gives under the box, as it is typed.
export function TimesField({ label, name, defaultValue, min }: { label: string; name: string; defaultValue: number; min: string }) {
  const ref = useRef<HTMLInputElement>(null);
  const hint = useId();
  const [value, setValue] = useState(String(defaultValue));
  useEffect(() => {
    // A saved or thrown-away draft, or the form's own reset, puts another number in the box without anyone typing.
    const el = ref.current;
    if (!el) return;
    setValue(el.value);
    const form = el.form;
    const reset = () => setTimeout(() => setValue(el.value)); // "reset" fires before the boxes change
    form?.addEventListener("reset", reset);
    return () => form?.removeEventListener("reset", reset);
  }, [defaultValue]);
  const times = Number(value);
  return (
    <label className="text-[13px] text-muted">
      {label}
      <input
        ref={ref}
        name={name}
        type="number"
        step="0.1"
        min={min}
        defaultValue={defaultValue}
        onChange={(e) => setValue(e.currentTarget.value)}
        aria-describedby={hint}
        className={`${input} mt-1.5 block w-full`}
      />
      <span id={hint} className="mt-1 block text-xs tabular-nums text-faint">
        {value.trim() !== "" && times > 0 ? `${marginPct(times)} margin` : " "}
      </span>
    </label>
  );
}
