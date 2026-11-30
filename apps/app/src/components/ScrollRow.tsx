"use client";

import { useEffect, useRef, type ReactNode } from "react";

// Horizontal row that fades its edges only where there is more to scroll, so a cut-off card reads as "more this way".
export function ScrollRow({ className = "", children, ...rest }: { className?: string; children: ReactNode } & React.HTMLAttributes<HTMLDivElement>) {
  const ref = useRef<HTMLDivElement>(null);
  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    const update = () => {
      el.dataset.more = [el.scrollLeft > 4 && "left", el.scrollLeft + el.clientWidth < el.scrollWidth - 4 && "right"].filter(Boolean).join(" ");
    };
    update();
    el.addEventListener("scroll", update, { passive: true });
    const ro = new ResizeObserver(update);
    ro.observe(el);
    return () => {
      el.removeEventListener("scroll", update);
      ro.disconnect();
    };
  }, []);
  return (
    <div ref={ref} className={`fade-row ${className}`} {...rest}>
      {children}
    </div>
  );
}
