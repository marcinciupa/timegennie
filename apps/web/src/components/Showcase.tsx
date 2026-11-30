import { HoverClip } from "./HoverClip";
import { exampleUrl } from "@/exampleUrl";

// "Bring your own pictures" — what goes in, what comes out. Real outputs made with TimeGennie (examples/showcase).

const CASES = [
  {
    title: "Your product and logo become an ad",
    body: "Upload a product photo and your logo. Describe the scene.",
    inputs: [exampleUrl("/examples/thumbs/showcase_product-cup.jpg"), exampleUrl("/examples/showcase/product-logo.png")],
    out: exampleUrl("/examples/showcase/product-ad.mp4"),
  },
  {
    title: "A photo and a sentence become a talking video",
    body: "One face photo, the words you want said, a voice.",
    inputs: [exampleUrl("/examples/thumbs/showcase_talking-face.jpg")],
    out: exampleUrl("/examples/showcase/talking.mp4"),
  },
  {
    title: "Three scenes, one short story",
    body: "Describe each scene. They play one after another.",
    inputs: [],
    out: exampleUrl("/examples/showcase/three-scenes.mp4"),
  },
  {
    title: "Two pictures, we make the move between",
    body: "A start and an end picture, here the same street by day and by night.",
    inputs: [exampleUrl("/examples/thumbs/showcase_start.jpg"), exampleUrl("/examples/thumbs/showcase_end.jpg")],
    out: exampleUrl("/examples/showcase/start-end.mp4"),
  },
];

export function Showcase() {
  return (
    <div className="mt-8 grid gap-4 md:grid-cols-2">
      {CASES.map((c) => (
        <div key={c.title} className="grid grid-cols-[1fr_150px] gap-4 rounded-3xl border border-line bg-panel p-4 sm:grid-cols-[1fr_170px]">
          <div className="flex flex-col">
            <h3 className="text-h2 leading-snug">{c.title}</h3>
            <p className="mt-1 text-sm text-muted">{c.body}</p>
            <div className="mt-auto flex items-center gap-2 pt-4">
              {c.inputs.length > 0 ? (
                c.inputs.map((src, i) => (
                  <span key={src} className="flex items-center gap-2">
                    {i > 0 && <span className="text-muted">+</span>}
                    {/* eslint-disable-next-line @next/next/no-img-element */}
                    <img src={src} alt="Input" className="h-16 w-16 rounded-lg border border-line-strong bg-white object-cover" />
                  </span>
                ))
              ) : (
                <span className="flex flex-col gap-1 text-xs text-muted">
                  <span className="rounded-lg border border-line-strong bg-raised px-2 py-1">1. Runs to catch the tram</span>
                  <span className="rounded-lg border border-line-strong bg-raised px-2 py-1">2. Jumps in as doors close</span>
                  <span className="rounded-lg border border-line-strong bg-raised px-2 py-1">3. Smiles at the city lights</span>
                </span>
              )}
            </div>
          </div>
          <span className="relative block aspect-[9/16] w-full overflow-hidden rounded-lg border border-accent/40">
            <HoverClip base={c.out.replace(/\.mp4$/, "")} alt={c.title} autoplay />
          </span>
        </div>
      ))}
    </div>
  );
}
