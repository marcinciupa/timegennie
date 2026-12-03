import { Logo } from "./Logo";
import { DotSays, type DotMood, type Tense } from "./TimeDot";

// The error pages (Marcin, 03.12.2026: "create the error pages"), TimeGennie's own: no mascot, the dot says what
// happened and what to do (it carries the hint, so the page has no paragraph of its own). The code stands like a
// year on the timeline, in the past's serif, over a stretch of the axis with its ticks. The same file in both apps
// (apps/web/src/components/ErrorScene.tsx), like TimeDot.tsx.
export function ErrorScene({ code, title, line, tense = "now", mood = "idle", home = "/", children }: {
  /** the big mark over the axis ("404"); none for a page that broke */
  code?: string;
  title: string;
  line: string;
  tense?: Tense;
  mood?: DotMood;
  /** where the logo goes (a plain link: global-error has no router to lean on) */
  home?: string;
  children: React.ReactNode;
}) {
  return (
    <>
      <header className="mx-auto flex h-16 max-w-[1400px] items-center px-4 sm:px-6">
        <a href={home} aria-label="TimeGennie home" className="inline-flex items-center pointer-coarse:min-h-11">
          <Logo height={26} />
        </a>
      </header>
      <main className="mx-auto flex min-h-[calc(100svh-160px)] max-w-xl flex-col items-center justify-center px-4 py-10 text-center">
        {code && (
          <p
            aria-hidden="true"
            className="leading-none text-ink/90"
            style={{ fontFamily: "var(--font-title-past), ui-serif, Georgia, serif", fontStyle: "italic", fontSize: "clamp(88px, 22vw, 168px)" }}
          >
            {code}
          </p>
        )}
        {/* a stretch of the timeline's axis: a hairline with its ticks, fading out at both ends */}
        <div aria-hidden="true" className="relative mt-4 h-3 w-full max-w-sm [mask-image:linear-gradient(90deg,transparent,#000_20%,#000_80%,transparent)]">
          <span className="absolute inset-x-0 top-1/2 h-px bg-line-strong" />
          {Array.from({ length: 13 }, (_, i) => (
            <span key={i} className={`absolute top-1/2 w-px -translate-y-1/2 bg-line-strong ${i % 4 === 0 ? "h-3" : "h-1.5"}`} style={{ left: `${(i / 12) * 100}%` }} />
          ))}
        </div>
        <h1 className="mt-8 text-[32px] font-normal leading-[1.15] sm:text-[40px]">{title}</h1>
        <DotSays tense={tense} mood={mood} stay={mood === "oops"} role={mood === "oops" ? "alert" : undefined} className="mx-auto mt-5 text-left">
          {line}
        </DotSays>
        <div className="mt-8 flex flex-wrap justify-center gap-3">{children}</div>
      </main>
    </>
  );
}
