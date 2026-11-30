"use client";

import { useEffect, useRef, useState } from "react";

// The email as a mail app shows it: its own document in a frame, no scripts. The frame is as tall as the email.
// The server renders the frame, so it may finish loading before React is here: measure on mount too, not only on load.
// A frame answers prefers-color-scheme with the colour scheme of the page around it, and the panel is dark, so the
// scheme is set on the frame: light shows what most people get, dark what Apple Mail shows in dark mode.
export function EmailFrame({ html, width, title, scheme }: { html: string; width: number; title: string; scheme: "light" | "dark" }) {
  const ref = useRef<HTMLIFrameElement>(null);
  const [height, setHeight] = useState(720);
  useEffect(() => {
    const f = ref.current;
    if (!f) return;
    const fit = () => {
      const d = f.contentDocument;
      if (d?.body?.firstElementChild) setHeight(d.documentElement.scrollHeight);
    };
    fit();
    f.addEventListener("load", fit);
    return () => f.removeEventListener("load", fit);
  }, [html, width]);
  return (
    <iframe
      ref={ref}
      title={title}
      srcDoc={html}
      sandbox="allow-same-origin"
      className={`block max-w-full rounded-[14px] border border-line/80 ${scheme === "dark" ? "bg-bg" : "bg-white"}`}
      style={{ width, height, colorScheme: scheme }}
    />
  );
}
