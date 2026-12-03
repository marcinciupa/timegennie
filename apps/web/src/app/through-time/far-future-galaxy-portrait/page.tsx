import { StopPage, stopMetadata, type StopConfig } from "@/components/StopPage";

// The far future's page (Marcin, 30.11.2026: "a landing from the far future"): the mind-of-stars stop
// (apps/app/src/lib/eras/future.ts, 10^18 years), the coldest tone on the track. The look is our own, low risk; the
// old novel it nods to is named only in the app's notes (lib/eras/inspired.ts), never here. Searches: galaxy portrait,
// portrait made of stars, cosmic portrait. Examples: rounds 2 and 5 (Leo, Mira) and 39 (Samuel); Ivy's hologram in
// round 39 missed (docs/examples-lessons.md), so the second look has no example yet and is not shown.
const C: StopConfig = {
  stop: "mind-of-stars",
  x: 0.9362,
  slug: "far-future-galaxy-portrait",
  crumb: "Far future galaxy portrait",
  title: "Galaxy Portrait of You, Made of Stars, from a Selfie",
  description: "Turn one selfie into a galaxy portrait: your face drawn in thousands of tiny galaxies, linked by the glowing threads of space. Still you. One free a day.",
  card: { f: "galaxy-portrait-card", alt: "A selfie turned into a portrait made of galaxies" },
  eyebrow: "A billion billion years from now",
  h1: "Your face, made of stars",
  intro: "Go as far as the timeline goes. Pick any selfie and we'll draw your face in galaxies: gold and white points of light, violet threads between them, nothing but space around. It still looks like you.",
  year: "10¹⁸ years",
  hero: { look: 0, before: "Samuel's selfie", after: "Samuel, made of stars" },
  noun: "a galaxy portrait made of stars",
  looksH2: "Made of stars, on our sample people",
  looks: [
    { preset: "mind-of-stars-stars", name: "Made of stars", line: "The beard and the grey in galaxies", f: "galaxy-portrait-samuel", who: "man2", label: "Samuel", age: 50 },
    { preset: "mind-of-stars-stars", name: "Made of stars", line: "Violet threads along the brow", f: "galaxy-portrait-mira", who: "woman", label: "Mira", age: 30 },
    { preset: "mind-of-stars-stars", name: "Made of stars", line: "Hair dissolving into dark dust", f: "galaxy-portrait-leo", who: "man", label: "Leo", age: 30 },
  ],
  what: {
    h2: "What is a galaxy portrait?",
    paras: [
      "It is a portrait drawn only in light on the black of space, the way a deep telescope image looks: your face formed by where thousands of tiny galaxies crowd together, in gold, white and pale blue, with faint violet threads tracing the brow, the nose, the lips and the jaw. TimeGennie turns your own photo into a galaxy portrait in that style, a cosmic portrait of you made of stars, and the face stays clearly yours.",
      "On the timeline it sits about a billion billion years from now, near the very end. By then the last stars have long gone out, so this is not a forecast but an old dream of science fiction: that one day minds will be made of light, spread across the sky. The threads are real, though. Galaxies gather along long filaments called the cosmic web, and in pictures of it the web looks strikingly like the neurons of a brain. That likeness is the whole idea of this look.",
    ],
  },
  tips: {
    h2: "Tips for the best galaxy portrait",
    items: [
      "Use a sharp, front-on photo of your face. Strong features read best in points of light.",
      "Keep your face clear: no sunglasses, no hand near the face. Hair is fine: it turns into dark dust.",
      "One person per photo. Two faces in one sky blur together.",
      "A beard, freckles and lines show up beautifully: every mark becomes a little cluster of stars.",
    ],
  },
  who: {
    h2: "Who it suits",
    text: "Everyone over 18, at any age: it is made from your face alone, so clothes and setting do not matter. It works as a profile picture, a phone wallpaper or a print. Set the age to show to see yourself at 80 in the stars. Photos of other people only with their permission; under 18 the usual rules for minors apply.",
  },
  how: {
    h2: "How to make a galaxy portrait of yourself",
    steps: [
      { name: "Add your photo", text: "A clear photo of your face looking at the camera. A selfie works." },
      { name: "Go to the far future", text: "Drag the timeline to the very end and pick Made of stars. Set an age if you like." },
      { name: "Develop it", text: "Your galaxy portrait comes back in about half a minute. You see the price first." },
    ],
  },
  made: {
    h2: "How the portrait is drawn",
    text: "There is no camera here. The picture is built the way a deep-field telescope image is: a black background, thousands of points of light at different brightness, and denser light where your face is brightest. Fine violet filaments follow the lines of your face and branch out into the dark like nerves.",
  },
  people: {
    h2: "How people look",
    text: "Not like bodies at all: minds, drawn in light. No clothes, no room, no props. Only your face, your expression and the way you hold your head, in stars.",
  },
  nearby: [
    { stop: "red-sun-shore", year: "30 million years", name: "Red sun shore", line: "A huge red sun over a black, tideless sea" },
    { stop: "supercontinent-fossil", year: "250 million years", name: "Supercontinent fossil", line: "Your face in red sandstone" },
    { stop: "proton-dusk", year: "10³⁷ years", name: "Proton dusk", line: "Even matter fades, but the face stays sharp" },
    { stop: "accretion-hearth", year: "10⁴⁰ years", name: "Accretion hearth", line: "The last warmth: a black hole's golden disk" },
  ],
  faq: {
    h2: "Questions about galaxy portraits",
    items: (edit) => [
      { q: "Will it still look like me?", a: "Yes, that is rule one. Your eye shape, nose, lips and jaw are traced in light, so the portrait reads as you even with no skin and no clothes at all." },
      { q: "What does a galaxy portrait cost?", a: `Every account gets free Moments every day, enough for one picture. After that a picture costs about ${edit} Moments, and you see the price before you develop.` },
      { q: "Are those real galaxies?", a: "No, they are drawn for your portrait. The look follows real deep-field telescope images, and the violet threads follow the cosmic web, the real filaments along which galaxies gather." },
      { q: "Can I be older or younger in it?", a: "Yes. Set the age to show beside your photo, from 5 to 95, and the portrait shows you at that age, made of stars." },
    ],
  },
};

export const metadata = stopMetadata(C);

export default function Page() {
  return <StopPage c={C} />;
}
