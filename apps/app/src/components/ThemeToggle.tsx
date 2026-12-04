"use client";
// The theme switch: the default palette, or the second one (theme.css, [data-theme="dark"]; design-system/tokens).
// The choice is kept in a first-party preference cookie that the visitor sets by pressing the switch, shared by
// timegennie.app and app.timegennie.app (and by both local ports), so the landing and the app match.
import { useEffect, useState } from "react";
import { Moon, Sparkle } from "@phosphor-icons/react/dist/ssr";

export const THEME_COOKIE = "timegennie-theme";

/** Runs in <head> before the page paints, so a dark-mode visitor never sees the default palette flash. */
export const themeBootScript = `try{if(/(?:^|; )${THEME_COOKIE}=dark/.test(document.cookie))document.documentElement.dataset.theme="dark"}catch(e){}`;

function save(dark: boolean) {
  const host = location.hostname;
  const domain = host === "timegennie.app" || host.endsWith(".timegennie.app") ? "; domain=.timegennie.app" : "";
  document.cookie = `${THEME_COOKIE}=${dark ? "dark" : "default"}; path=/; max-age=31536000; samesite=lax${domain}`;
}

export function ThemeToggle({ className = "" }: { className?: string }) {
  const [dark, setDark] = useState(false);
  useEffect(() => setDark(document.documentElement.dataset.theme === "dark"), []);
  const flip = () => {
    const next = !dark;
    setDark(next);
    if (next) document.documentElement.dataset.theme = "dark";
    else delete document.documentElement.dataset.theme;
    save(next);
  };
  return (
    <button
      type="button"
      onClick={flip}
      aria-pressed={dark}
      aria-label={dark ? "Switch to the default theme" : "Switch to dark mode"}
      title={dark ? "Default theme" : "Dark mode"}
      className={`btn-ghost btn-icon shrink-0 ${className}`}
    >
      {dark ? <Sparkle size={18} weight="light" aria-hidden="true" /> : <Moon size={18} weight="light" aria-hidden="true" />}
    </button>
  );
}
