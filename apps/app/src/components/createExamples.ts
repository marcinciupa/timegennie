import { exampleUrl } from "@/lib/exampleUrl";
import type { ModeId } from "@/lib/modes";
import { DEMO_MODELS, modelName } from "@/lib/modelNames";
import { IMAGE_PRESET } from "@/lib/presets";

// What each mode of the create page makes: the example beside the form (Stage) and, opened, one after another in the
// example view (ExampleViewer), at /create?example=<n>. Pictures first, then one clip per video mode. All are 9:16.

export interface CreateExample {
  mode: ModeId;
  kind: "video" | "image";
  src: string;
  poster?: string;
  caption: string; // under the example beside the form
  blurb: string; // in the example view, under the title
  words?: string; // the words that made it
  input?: string; // the picture that went in
  inputNote?: string;
  model: string; // which model made it
}

// What made each one (they went in on 13.10 and the presets have not changed since the first commit; the sizes agree:
// pictures 4:7 like Standard's 768×1344, Fast's clips 704×1280, Premium's 736×1312).
const STANDARD = modelName({ preset: "image", model: IMAGE_PRESET.model })!;
const FAST = modelName({ preset: "fast", model: DEMO_MODELS.fast })!;
const PREMIUM = modelName({ preset: "premium", model: DEMO_MODELS.premium })!;
const TALKING = modelName({ preset: "fast", model: DEMO_MODELS.fast, kind: "talking" })!;

const IMAGE_CAPTION = "Cars, people, animals, food: anything you describe. Free, 10 a day.";
const IMAGE_BLURB = "Anything you describe, as a picture. Free, 10 a day.";
const image = (name: string, words: string): CreateExample => ({ mode: "image", kind: "image", src: exampleUrl(`/examples/image-mode/${name}.jpg`), caption: IMAGE_CAPTION, blurb: IMAGE_BLURB, words, model: STANDARD });

export const CREATE_EXAMPLES: CreateExample[] = [
  image("car", "A cherry-red 1960s sports car on a rain-soaked Tokyo street at night, neon reflections"),
  image("portrait", "Photo of a young woman with a pixie haircut and hoop earrings, plain background"),
  image("fox", "A red fox in a misty autumn forest at golden hour"),
  image("burger", "A gourmet double cheeseburger, dramatic studio light on a dark background"),
  image("astronaut", "An astronaut floating above a glowing turquoise ocean planet"),
  {
    mode: "text",
    kind: "video",
    src: exampleUrl("/examples/effects/tornado.mp4"),
    poster: exampleUrl("/examples/effects/tornado.jpg"),
    caption: "“A tornado over a red barn” — the words are all that went in.",
    blurb: "The words are all that went in.",
    words: "A tornado over a red barn",
    model: FAST,
  },
  {
    mode: "animate",
    kind: "video",
    src: exampleUrl("/examples/effects/product-hero-2.mp4"),
    poster: exampleUrl("/examples/effects/product-hero-2.jpg"),
    caption: "One product photo, brought to life.",
    blurb: "One product photo, brought to life.",
    input: exampleUrl("/examples/thumbs/effects_inputs_product-hero-2.jpg"),
    inputNote: "The photo that went in. The movement is made for you.",
    model: PREMIUM,
  },
  {
    mode: "ingredients",
    kind: "video",
    src: exampleUrl("/examples/showcase/product-ad.mp4"),
    poster: exampleUrl("/examples/showcase/product-ad.jpg"),
    caption: "A product photo and a logo, placed in a brand-new scene.",
    blurb: "A product photo and a logo, placed in a brand-new scene.",
    input: exampleUrl("/examples/thumbs/showcase_product-cup.jpg"),
    inputNote: "The product photo that went in, with a logo. The scene is made for you.",
    model: PREMIUM,
  },
  {
    mode: "talking",
    kind: "video",
    src: exampleUrl("/examples/showcase/talking.mp4"),
    poster: exampleUrl("/examples/showcase/talking.jpg"),
    caption: "A face photo says your words, with captions.",
    blurb: "A face photo says your words, with captions.",
    input: exampleUrl("/examples/thumbs/showcase_talking-face.jpg"),
    inputNote: "The face that went in. The words were typed, the voice is a stock voice.",
    model: TALKING,
  },
  {
    mode: "frames",
    kind: "video",
    src: exampleUrl("/examples/showcase/start-end.mp4"),
    poster: exampleUrl("/examples/showcase/start-end.jpg"),
    caption: "A start and an end picture; the move in between is made for you.",
    blurb: "A start and an end picture. The move in between is made for you.",
    input: exampleUrl("/examples/thumbs/showcase_start.jpg"),
    inputNote: "The start picture that went in, with an end picture.",
    model: FAST,
  },
];

/** Where a mode's example sits in the list: its first one. */
export const firstExampleOf = (mode: ModeId) => Math.max(0, CREATE_EXAMPLES.findIndex((e) => e.mode === mode));
