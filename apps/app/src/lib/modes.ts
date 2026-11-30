// "What do you want to make?" — each mode has its own small form in Composer.
export type ModeId = "image" | "text" | "animate" | "frames" | "ingredients" | "talking";

export interface ModeDef {
  id: ModeId;
  title: string;
  blurb: string;
  kind: "image" | "text-to-video" | "image-to-video" | "reference-to-video" | "talking";
  free?: boolean;
}

// Create's bar holds the modes and, after a separator, the Characters studio (saved characters and places).
// The address keeps it: /create?view=characters. Effects is its own tab in the header again (09.11.2026).
export type StudioId = "characters";
export type CreateView = ModeId | StudioId;
export const STUDIOS: { id: StudioId; title: string }[] = [{ id: "characters", title: "Character" }];
export const isStudio = (v: string | undefined): v is StudioId => STUDIOS.some((s) => s.id === v);

export const MODES: ModeDef[] = [
  { id: "image", title: "Image", blurb: "A picture from your words", kind: "image", free: true },
  { id: "text", title: "Video", blurb: "A video from your words", kind: "text-to-video" },
  { id: "animate", title: "Animate", blurb: "Your photo starts to move", kind: "image-to-video" },
  { id: "ingredients", title: "Ingredients", blurb: "Your photos in a new scene", kind: "reference-to-video" },
  { id: "talking", title: "Talk", blurb: "A face says your words", kind: "talking" },
  { id: "frames", title: "Transition", blurb: "One picture turns into another", kind: "image-to-video" },
];
