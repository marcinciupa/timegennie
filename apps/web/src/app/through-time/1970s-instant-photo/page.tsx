import { StopPage, stopMetadata, type StopConfig } from "@/components/StopPage";

// The instant-square stop's page (apps/app/src/lib/eras/analog.ts; Marcin, 30.11.2026: "the next SEO landings"). Brand
// free: "instant photo" and "instant film", never a maker's name, and the frame is our own (the stop's `care`).
// Examples: round 5 (Leo), round 22 (Samuel under the flash) and round 38 (Ivy); the New Year one (round 29) leaves
// with its campaign, so it is not here.
const C: StopConfig = {
  stop: "instant-square",
  x: 0.4694,
  slug: "1970s-instant-photo",
  crumb: "1970s instant photo",
  title: "1970s Instant Photo of You, from a Selfie",
  description: "Turn one selfie into a vintage 1970s instant photo: creamy faded color, a white frame and a wood-paneled room. Still you. One free a day.",
  card: { f: "1970s-instant-photo-card", alt: "A selfie turned into a 1970s instant photo with a white frame" },
  eyebrow: "Back to 1978",
  h1: "A 1970s instant photo of you",
  intro: "The camera whirs, a white square slides out, and the picture comes up slowly in warm, creamy color. Pick any selfie and we'll make you that photo. It still looks like you.",
  year: "1978",
  hero: { look: 0, before: "Ivy's selfie", after: "Ivy in 1978" },
  noun: "a 1970s instant film photo",
  looks: [
    { preset: "instant-golden", name: "Instant square", line: "Golden, with a white frame", f: "1970s-instant-photo-golden-ivy", who: "woman2", label: "Ivy", age: 25 },
    { preset: "instant-party", name: "Instant flash party", line: "Flash face, a cooler print", f: "1970s-instant-photo-flash", who: "man2", label: "Samuel", age: 50 },
    { preset: "instant-golden", name: "Instant square", line: "Wood paneling and a patterned shirt", f: "1970s-instant-photo-golden-leo", who: "man", label: "Leo", age: 30 },
  ],
  what: {
    h2: "What is a 1970s instant photo?",
    paras: [
      "It is the self-developing snapshot of the 1970s: a square picture in a white frame with a thick strip at the bottom, out of the camera in seconds and coming up in front of you over a few minutes. TimeGennie turns your own photo into a vintage instant photo in that style, as a retro 70s snapshot of you, in two looks: the golden instant square and the cooler flash party print.",
      "The film had a color of its own. No true black, milky low contrast, cream and peach in the skin, muddy teal and brown in the shadows, and a softness the lens never quite shook off. Most pictures were taken indoors in the evening, with a small flash lighting the face and the room behind fading to brown. A marker caption on the white strip finished it off. That is the look you can make here from a single selfie.",
    ],
  },
  tips: {
    h2: "Tips for the best instant photo",
    items: [
      "Use a sharp, front-on photo of your face. A selfie at arm's length is enough.",
      "Keep your face clear: no sunglasses, no hand near the face.",
      "One person per photo. Group shots crowd the square.",
      "Pick the golden square for the warm, creamy classic, and the flash party for a cooler print with a lit-up face.",
    ],
  },
  who: {
    h2: "Who it suits",
    text: "Everyone over 18, at any age. Make the photo that would sit in your parents' album, a set for a 70s party, or set the age to show and see yourself at 70 in the same living room. Photos of other people only with their permission; under 18 the usual rules for minors apply.",
  },
  how: {
    h2: "How to make a 70s instant photo of yourself",
    steps: [
      { name: "Add your photo", text: "A clear photo of your face looking at the camera. A selfie works." },
      { name: "Pick an instant look", text: "The golden square or the flash party. Set an age if you like." },
      { name: "Develop it", text: "Your instant photo comes back in about half a minute. You see the price first." },
    ],
  },
  made: {
    h2: "How instant photos were made",
    text: "A folding reflex instant camera from 1972, and later boxy ones with a flash built in, all with a fixed lens around f/8 to f/14. Each picture was a sealed packet of chemistry under a plastic window: rollers spread the developer as it came out, and the image appeared on its own in a few minutes. Shaking it never helped.",
  },
  people: {
    h2: "How people looked",
    text: "Long center-parted hair, sideburns, a patterned blouse or a shirt with a wide collar. An evening in the living room, wood paneling and a plaid sofa behind, a relaxed half smile at a friend holding the camera.",
  },
  nearby: [
    { stop: "pocket-grain", year: "1975", name: "Pocket camera", line: "Tiny film, big grain" },
    { stop: "seventies-print", year: "1976", name: "Seventies family print", line: "Amber light, wood paneling, a sticky album" },
    { stop: "school-portrait", year: "1986", name: "School portrait", line: "Head tilted, smile, a laser backdrop" },
    { stop: "flash-date", year: "1989", name: "Flash and date stamp", line: "Red-eye and an orange date in the corner" },
  ],
  faq: {
    h2: "Questions about 1970s instant photos",
    items: (edit) => [
      { q: "Will it still look like me?", a: "Yes, that is rule one. Your features and skin tone stay yours; the film, the light, the room and the clothes change. Your face is never beautified." },
      { q: "What does a vintage instant photo cost?", a: `Every account gets free Moments every day, enough for one picture. After that a picture costs about ${edit} Moments, and you see the price before you develop.` },
      { q: "Does it come with the white frame?", a: "Yes, the look includes a plain white instant frame with the thick strip at the bottom, as on the examples here. It is our own frame, not any maker's." },
      { q: "Can I be older or younger in it?", a: "Yes. Set the age to show beside your photo, from 5 to 95, and the instant photo shows you at that age in the same 1970s room." },
    ],
  },
};

export const metadata = stopMetadata(C);

export default function Page() {
  return <StopPage c={C} />;
}
