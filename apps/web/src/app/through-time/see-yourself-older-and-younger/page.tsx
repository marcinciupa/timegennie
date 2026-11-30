import { StopPage, stopMetadata, type StopConfig } from "@/components/StopPage";

// The Now stop's page (Marcin, 30.11.2026: "a landing for Now too, about younger and older"): the photo as it is, only
// the age changed (the app's agePrompt). Examples: rounds 34, 35 and 37 on our sample people (Leo, Mira, Samuel, Ivy),
// adults only. Younger reads only from Samuel (50): a face at 30 hardly de-ages (Mira at 20 failed twice, rounds 35-36). Now is neutral on the timeline, so the page takes the neutral tone and the year's mono for titles.
const C: StopConfig = {
  stop: "now",
  x: 0.57,
  slug: "see-yourself-older-and-younger",
  crumb: "Now, older or younger",
  title: "See Yourself Older or Younger, from a Selfie",
  description: "Turn one selfie into you at 20, 50 or 80: the same photo, the same light, only your age changes. Older or younger. One free a day.",
  card: { f: "older-and-younger-card", alt: "A selfie of Leo at 30 and the same photo at 70" },
  eyebrow: "Today, any age",
  h1: "See yourself older, or younger",
  intro: "Pick any selfie and choose an age, from 5 to 95. Same photo, same light, same you, just a few decades on, or a few back.",
  year: "Now",
  hero: { look: 0, before: "Leo at 30", after: "Leo at 70" },
  noun: "an older or younger version of the same photo",
  looksH2: "Older and younger, on our sample people",
  looks: [
    { preset: "as-shot", name: "Older", line: "From 30 to 70", f: "older-leo-30-to-70", who: "man", label: "Leo", age: 30, ageTo: 70, tag: "At 70" },
    { preset: "as-shot", name: "Younger", line: "From 50 to 25", f: "younger-samuel-50-to-25", who: "man2", label: "Samuel", age: 50, ageTo: 25, tag: "At 25" },
    { preset: "as-shot", name: "Older", line: "From 30 to 75", f: "older-mira-30-to-75", who: "woman", label: "Mira", age: 30, ageTo: 75, tag: "At 75" },
    { preset: "as-shot", name: "Older", line: "From 30 to 55", f: "older-leo-30-to-55", who: "man", label: "Leo", age: 30, ageTo: 55, tag: "At 55" },
    { preset: "as-shot", name: "Older", line: "From 25 to 60", f: "older-ivy-25-to-60", who: "woman2", label: "Ivy", age: 25, ageTo: 60, tag: "At 60" },
    { preset: "as-shot", name: "Older", line: "From 50 to 80", f: "older-samuel-50-to-80", who: "man2", label: "Samuel", age: 50, ageTo: 80, tag: "At 80" },
  ],
  what: {
    h2: "What will I look like when I'm older?",
    paras: [
      "TimeGennie's age changer keeps your photo exactly as it is, the camera, the light, the background, your clothes and your pose, and changes only your age. Move the age to show up and you see yourself older: grey coming in at the temples, lines around the eyes and mouth, a softer jaw. Move it down and you see yourself younger: smoother skin, fuller cheeks, darker hair. It is an aging filter and a de-aging one in the same place, made from your own face, not a cartoon.",
      "The changes follow how faces really age: what shows at 40 is not what shows at 70. The eye shape, the nose, the bone structure and the skin tone stay yours, so the picture reads as you at another age, not as a stranger. It works on any selfie, and you can take the same face to any other time on the timeline too: you at 70 as a 1930s glamour portrait, or at 25 under the neon of the future.",
    ],
  },
  tips: {
    h2: "Tips for the most believable result",
    items: [
      "Use a sharp, front-on photo of your face in soft, even light. A selfie at arm's length is enough.",
      "Tell it your real age if our guess is off: the change is measured from the age in the photo.",
      "Big steps show the most: 30 to 70 is easy to read, 30 to 35 hardly shows. Changes under five years are not made at all.",
      "One person per photo, face clear: no sunglasses, no hand near the face.",
    ],
  },
  who: {
    h2: "Who it suits",
    text: "Everyone over 18 who is curious what the years will do, or did. See yourself at 80 before a big birthday, at 20 for a laugh with old friends, or line up the whole family at the same age. Younger versions of other people only with their permission; under 18 the usual rules for minors apply.",
  },
  how: {
    h2: "How to see yourself older or younger",
    steps: [
      { name: "Add your photo", text: "A clear photo of your face looking at the camera. A selfie works." },
      { name: "Set the age to show", text: "Anywhere from 5 to 95. We guess the age in your photo; fix it if we are off." },
      { name: "Develop it", text: "The same photo at the new age, in about half a minute. You see the price first." },
    ],
  },
  made: {
    h2: "How the age is changed",
    text: "From the age in your photo to the age you pick, the picture adds or takes away only the signs of age: hair color and thinning, lines and their depth, the fullness of the face, the skin's texture. Nothing else moves, and your face is never beautified.",
  },
  people: {
    h2: "How it looks",
    text: "Like the same photo taken years apart: the same T-shirt, the same wall, the same light. That is what makes the change believable, and what makes the pair worth sharing side by side.",
  },
  nearby: [
    { stop: "front-camera", year: "2014", name: "Front-camera selfie", line: "Arm's length or a stick, wide and warm" },
    { stop: "film-presets", year: "2018", name: "Film presets", line: "Matte blacks, peachy skin, effortless" },
    { stop: "ultrawide", year: "2022", name: "Point-five selfie", line: "Ultra-wide from above: big head, tiny body" },
    { stop: "film-sim", year: "2024", name: "Film simulation", line: "A real little camera, straight out of camera" },
  ],
  faq: {
    h2: "Questions about seeing yourself older or younger",
    items: (edit) => [
      { q: "Will it still look like me?", a: "Yes, that is rule one. Your eye shape, nose, bone structure and skin tone stay yours; only the signs of age change. The photo itself stays as it is." },
      { q: "How much does it cost?", a: `Every account gets free Moments every day, enough for one picture. After that a picture costs about ${edit} Moments, and you see the price before you develop.` },
      { q: "How old or young can I go?", a: "Anywhere from 5 to 95. A change of less than five years from the age in your photo is not made, because it would hardly show." },
      { q: "Can I make someone else younger?", a: "Only with their permission, or as their parent or guardian. A picture of anyone under 18 follows our rules for minors." },
    ],
  },
};

export const metadata = stopMetadata(C);

export default function Page() {
  return <StopPage c={C} />;
}
