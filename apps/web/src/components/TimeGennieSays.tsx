// TimeGennie talks: the app's mascot with a speech bubble, the voice of every hint (applamp rule). The mascot faces
// right, so it stands on the left of the content; `mirror` flips it. `big`: the whole mascot (the hero); otherwise its
// face in a circle beside a smaller bubble. Each app draws its own mascot into public/mascot (main, face, poses).
export function TimeGennieSays({
  children,
  big = false,
  side = "right",
  mirror = false,
  pose,
  className = "",
}: {
  children: React.ReactNode;
  big?: boolean;
  /** where the bubble sits next to her */
  side?: "right" | "top";
  /** facing left instead of right: for a spot where she has to stand on the right of the content */
  mirror?: boolean;
  /** one of the mascot's poses: public/mascot/<pose>.webp (each app draws its own); the main picture when left out */
  pose?: string;
  className?: string;
}) {
  if (big) {
    return (
      <div className={`relative flex flex-col items-center ${className}`}>
        <Bubble tail="bottom" className="mb-2 max-w-[300px] text-base sm:text-lg">
          {children}
        </Bubble>
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img
          src={pose ? `/mascot/${pose}.webp` : "/mascot/main.webp"}
          alt="TimeGennie"
          width={pose ? 560 : 478}
          height={pose ? 900 : 741}
          fetchPriority="high"
          className={`h-[300px] w-auto drop-shadow-[0_0_36px_rgba(255,255,255,0.35)] sm:h-[420px] ${mirror ? "-scale-x-100" : ""}`}
        />
      </div>
    );
  }
  return (
    // her face and the bubble share one axis (Marcin, 23.11.2026): side by side their middles are level and the tail
    // points at her face; above her (`top`) both stand on one vertical line and the tail points up at her
    <div className={`flex ${side === "top" ? "flex-col items-center gap-4" : "items-center gap-5"} ${className}`}>
      {/* eslint-disable-next-line @next/next/no-img-element */}
      <img src="/mascot/face.webp" alt="" width={56} height={56} className={`h-14 w-14 shrink-0 rounded-full border-2 border-white/80 object-cover ${mirror ? "-scale-x-100" : ""}`} />
      <Bubble tail={side === "top" ? "top" : "left"} className="text-[15px]">
        {children}
      </Bubble>
    </div>
  );
}

function Bubble({ children, tail, className = "" }: { children: React.ReactNode; tail: "left" | "bottom" | "top"; className?: string }) {
  // the tail and the shadow: .say-bubble / .say-tail in globals.css
  return (
    <p className={`say-bubble rounded-3xl px-4 py-3 font-medium leading-snug text-[#18181B] ${tail === "top" ? "text-center" : ""} ${className}`}>
      {children}
      <span aria-hidden="true" className={`say-tail say-tail-${tail}`} />
    </p>
  );
}
