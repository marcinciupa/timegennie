"use client";

import { useEffect, useRef } from "react";
import { MODES, STUDIOS, type CreateView, type ModeId } from "@/lib/modes";
import { TabBar } from "./TabBar";
import { ChatCircleDots, FilmStrip, Image, Palette, Swap, TextAa } from "@phosphor-icons/react/dist/ssr";
import { TabGlyph } from "./tabIcons";

// Small line icons, 20px, currentColor — one per mode.
// Mode icons (Marcin, 13.11.2026): Phosphor, duotone, as in the header tabs.
const ICON: Record<ModeId, React.ReactNode> = {
  image: <Image size={20} weight="light" aria-hidden="true" />,
  text: <TextAa size={20} weight="light" aria-hidden="true" />,
  animate: <FilmStrip size={20} weight="light" aria-hidden="true" />,
  ingredients: <Palette size={20} weight="light" aria-hidden="true" />,
  talking: <ChatCircleDots size={20} weight="light" aria-hidden="true" />,
  frames: <Swap size={20} weight="light" aria-hidden="true" />,
};

export function ModeBar({ mode, onChange }: { mode: CreateView; onChange: (m: CreateView) => void }) {
  const active = useRef<HTMLButtonElement>(null);
  // On phones the row scrolls sideways. The mode can change from outside ("Animate this image"), so bring it into view.
  useEffect(() => {
    const tab = active.current;
    const row = tab?.closest<HTMLElement>(".fade-row");
    if (!tab || !row) return;
    const t = tab.getBoundingClientRect();
    const r = row.getBoundingClientRect();
    row.scrollLeft += t.left - r.left - (r.width - t.width) / 2;
  }, [mode]);
  return (
    <TabBar
      label="What to make"
      value={mode}
      onSelect={onChange}
      items={[
        ...MODES.map((m) => ({
          id: m.id as CreateView,
          label: m.title,
          icon: ICON[m.id],
        })),
        // The two studios, apart from the modes: they open a different page in the same frame, not a form.
        ...STUDIOS.map((s, i) => ({
          id: s.id as CreateView,
          label: s.title,
          icon: <TabGlyph name={s.id} />,
          separatorBefore: i === 0,
        })),
      ]}
    />
  );
}
