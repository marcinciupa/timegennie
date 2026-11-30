"use client";

import { useRef, useState } from "react";
import type { GenerationDto } from "@/lib/dto";
import type { ModeId } from "@/lib/modes";
import { isRunning } from "./useGenerations";
import { RenderProgress, Reveal, useDoneTitle } from "./RenderProgress";
import { exampleUrl } from "@/lib/exampleUrl";
import { CREATE_EXAMPLES, firstExampleOf } from "./createExamples";

// The big area next to the form. It follows the form: while something renders (or just finished) it shows that result
// large; otherwise it shows what the chosen mode makes, so the right side explains the form instead of listing history.
// The examples live in createExamples.ts; opened, they show in the example view (ExampleViewer), one after another.

// Image mode: one picture per prompt, shown one at a time (a grid read like a single edited collage).
const IMAGE_EXAMPLES = CREATE_EXAMPLES.filter((e) => e.mode === "image");

const media = (g: GenerationDto, video: boolean) =>
  video ? (
    <video src={g.url!} poster={g.poster ?? undefined} autoPlay muted loop playsInline controls className="h-full w-full object-cover" />
  ) : (
    // eslint-disable-next-line @next/next/no-img-element
    <img src={g.url!} alt={g.prompt} className="h-full w-full object-cover" />
  );

const ratio = (a: string) => (a === "16:9" ? "aspect-[16/9]" : a === "1:1" ? "aspect-square" : "aspect-[9/16]");

export function Stage({
  g,
  mode,
  onOpen,
  onUsePrompt,
  onOpenExample,
}: {
  g: GenerationDto | null;
  mode: ModeId;
  onOpen: (g: GenerationDto) => void;
  onUsePrompt: (prompt: string) => void;
  /** Opens the example view at this place in CREATE_EXAMPLES. */
  onOpenExample: (at: number) => void;
}) {
  // A result that finishes while you watch gets the reveal; one that was already done just shows.
  const seenRunning = useRef<string | null>(null);
  if (g && isRunning(g)) seenRunning.current = g.id;
  const justDone = !!g && g.status === "DONE" && seenRunning.current === g.id;
  useDoneTitle(justDone);

  if (g) {
    const busy = isRunning(g);
    const video = g.kind !== "image";
    return (
      <div className="flex h-full flex-col items-center rounded-3xl bg-panel p-4">
        <div className={`${ratio(g.aspect)} min-h-0 max-w-full flex-1 overflow-hidden rounded-lg border border-line bg-raised`}>
          {busy ? (
            <RenderProgress g={g} backdrop={g.effect ? exampleUrl(`/examples/effects/${g.effect}.jpg`) : null} />
          ) : g.status === "FAILED" ? (
            <div className="flex h-full items-center justify-center p-6 text-center text-sm text-danger">{g.error ?? "Something went wrong"}. Moments returned.</div>
          ) : g.url ? (
            justDone ? (
              <Reveal key={g.id}>{media(g, video)}</Reveal>
            ) : (
              media(g, video)
            )
          ) : null}
        </div>
        <p className="mt-4 line-clamp-1 max-w-[520px] text-center text-sm text-muted">{g.prompt}</p>
        {!busy && g.status === "DONE" && (
          <button onClick={() => onOpen(g)} className="btn-ghost mt-2">
            {video ? "Open, download or upscale" : "Open, download or animate"}
          </button>
        )}
      </div>
    );
  }

  return <Example mode={mode} onUsePrompt={onUsePrompt} onOpenExample={onOpenExample} />;
}

// Beside the form: the example big, the words under it as "Use this prompt"; a click opens the example view.
function Example({ mode, onUsePrompt, onOpenExample }: { mode: ModeId; onUsePrompt: (prompt: string) => void; onOpenExample: (at: number) => void }) {
  const [pick, setPick] = useState(0);
  // Pictures are the first entries of CREATE_EXAMPLES, so a picture's place in the list is its index here.
  const ex = mode === "image" ? IMAGE_EXAMPLES[pick] : CREATE_EXAMPLES[firstExampleOf(mode)];
  const at = mode === "image" ? pick : firstExampleOf(mode);
  return (
    <div className="flex h-full flex-col items-center rounded-3xl bg-panel p-4">
      <button type="button" onClick={() => onOpenExample(at)} aria-label="Open example" className="tile group aspect-[9/16] min-h-0 max-w-full flex-1">
        {ex.kind === "video" ? (
          <video key={ex.src} src={ex.src} poster={ex.poster} autoPlay muted loop playsInline className="h-full w-full object-cover" />
        ) : (
          // eslint-disable-next-line @next/next/no-img-element
          <img key={ex.src} src={ex.src} alt={ex.words ?? ""} className="h-full w-full bg-white object-cover" />
        )}
        {ex.input && (
          // eslint-disable-next-line @next/next/no-img-element
          <img src={ex.input} alt="What went in" className="absolute bottom-3 left-3 h-20 w-16 rounded-lg border-2 border-white/80 bg-white object-cover shadow-lg" />
        )}
        <span className="absolute inset-0 flex items-center justify-center bg-black/0 opacity-0 transition group-hover:bg-black/30 group-hover:opacity-100">
          <span className="rounded-md bg-white/90 px-3 py-1 text-sm font-semibold text-black">{mode === "image" ? "View" : "Watch"}</span>
        </span>
      </button>
      {mode === "image" ? (
        <>
          <div className="mt-4 flex items-center gap-3">
            <button type="button" onClick={() => onUsePrompt(ex.words!)} className="btn-ghost">
              Use this prompt
            </button>
          <div className="flex gap-2" role="tablist" aria-label="Examples">
            {IMAGE_EXAMPLES.map((x, i) => (
              <button
                key={x.src}
                role="tab"
                aria-selected={i === pick}
                onClick={() => {
                  setPick(i);
                  onOpenExample(i);
                }}
                className={`h-11 w-8 overflow-hidden rounded-md border-2 transition ${i === pick ? "border-accent" : "border-transparent opacity-60 hover:opacity-100"}`}
              >
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img src={x.src} alt="" className="h-full w-full bg-white object-cover" />
              </button>
            ))}
          </div>
          </div>
        </>
      ) : (
        <>
          {ex.words && (
            <button type="button" onClick={() => onUsePrompt(ex.words!)} className="btn-ghost mt-4">
              Use this prompt
            </button>
          )}
        </>
      )}
    </div>
  );
}
