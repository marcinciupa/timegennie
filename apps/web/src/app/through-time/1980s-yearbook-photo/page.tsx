import { StopPage, stopMetadata, type StopConfig } from "@/components/StopPage";

// The school-portrait stop's page (apps/app/src/lib/eras/analog.ts; Marcin, 30.11.2026: "the next SEO landings"). The
// search phrase is the yearbook photo (the AI yearbook trend); picture day and the laser backdrop are the human hook.
// Examples: rounds 5 and 22 (Mira on lasers, Samuel on mottled blue and brown canvas).
const C: StopConfig = {
  stop: "school-portrait",
  x: 0.4791,
  slug: "1980s-yearbook-photo",
  crumb: "1980s yearbook photo",
  title: "1980s Yearbook Photo of You, from a Selfie",
  description: "Turn one selfie into an 80s yearbook photo: picture day, the laser backdrop, the head tilt and the soft film glow. Still you. One free a day.",
  card: { f: "1980s-yearbook-photo-card", alt: "A selfie turned into a 1980s yearbook photo on a laser backdrop" },
  eyebrow: "Back to 1986",
  h1: "Your 1980s yearbook photo",
  intro: "Remember picture day? Pick any selfie and we'll sit you in front of the lasers: head tilted, shoulders turned, a soft glow on the hair. It still looks like you.",
  year: "1986",
  hero: { look: 0, before: "Mira's selfie", after: "Mira in 1986" },
  noun: "a 1980s school yearbook portrait",
  looks: [
    { preset: "school-laser", name: "Laser portrait", line: "Neon beams, a polite smile", f: "1980s-yearbook-photo-laser", who: "woman", label: "Mira", age: 30 },
    { preset: "school-yearbook", name: "Yearbook blue", line: "The mottled blue of the yearbook page", f: "1980s-yearbook-photo-blue", who: "man2", label: "Samuel", age: 50 },
    { preset: "school-folder", name: "In the folder", line: "Brown canvas, an oval window", f: "1980s-yearbook-photo-folder", who: "man2", label: "Samuel", age: 50 },
  ],
  what: {
    h2: "What is an 80s yearbook photo?",
    paras: [
      "It is the school portrait almost everyone who went to school in the 1980s still has somewhere: taken on picture day by a traveling photographer, printed in the yearbook and sold to parents in a cardboard folder. TimeGennie turns your own photo into a 1980s yearbook photo in that style, as a retro school portrait of you, in three looks: the laser backdrop, the mottled yearbook blue and the brown canvas in a folder.",
      "The backdrop is what dates a school photo. Brown canvas ran through the 1970s, the glowing laser beams arrived in the 1980s, and mottled blue took over in the 1990s. The pose barely changed: the body turned, the shoulders angled, the head tilted toward the light, and a smile on the count of three. That is the look the AI yearbook trend brought back, and the one you can make here from a single selfie.",
    ],
  },
  tips: {
    h2: "Tips for the best yearbook photo",
    items: [
      "Use a sharp, front-on photo of your face in soft daylight. A selfie at arm's length is enough.",
      "Smile, if you can: picture day was all smiles, and a smile in your photo carries into the portrait.",
      "Keep your face clear: no sunglasses, no hand near the face, hair away from the eyes.",
      "Pick lasers for the classic 80s look, yearbook blue for the 90s page, and the brown folder for the oldest school photo in the box.",
    ],
  },
  who: {
    h2: "Who it suits",
    text: "Everyone over 18, at any age. Make the school photo you wish you had, line up a whole group of friends as one yearbook page, or set the age to show and see yourself at 16 on picture day. Photos of children only with a parent's permission; under 18 the usual rules for minors apply.",
  },
  how: {
    h2: "How to make an 80s yearbook photo of yourself",
    steps: [
      { name: "Add your photo", text: "A clear photo of your face looking at the camera. A selfie works." },
      { name: "Pick a backdrop", text: "Lasers, yearbook blue or the brown folder. Set an age if you like." },
      { name: "Develop it", text: "Your school portrait comes back in about half a minute. You see the price first." },
    ],
  },
  made: {
    h2: "How school photos were made",
    text: "A portable studio set up in the gym or the library: a medium-format camera on a stand, an umbrella light from one side, a hair light behind, and a painted or projected backdrop. Each student had a minute or two. The film gave warm, saturated skin and a gentle softness, and the lab printed sheets of wallet sizes for every family.",
  },
  people: {
    h2: "How people looked",
    text: "Feathered or permed hair, a sweater with a collar showing, sometimes a tie for the boys. The head tipped toward the light, the shoulders turned away from it, a toothy smile. Earnest, a little shy, and very 1986.",
  },
  nearby: [
    { stop: "instant-square", year: "1978", name: "Instant square", line: "A white frame, a marker caption, developing as you watch" },
    { stop: "flash-date", year: "1989", name: "Flash and date stamp", line: "Red-eye and an orange date in the corner" },
    { stop: "disposable", year: "1996", name: "Disposable camera", line: "Flash, falloff and a light leak: the photo dump" },
    { stop: "studio-glamour", year: "1938", name: "Studio glamour", line: "One spotlight, a soft glow, deep blacks" },
  ],
  faq: {
    h2: "Questions about 80s yearbook photos",
    items: (edit) => [
      { q: "Will it still look like me?", a: "Yes, that is rule one. Your features and skin tone stay yours; the backdrop, the light, the film, the pose and the clothes change. Your face is never beautified." },
      { q: "What does an AI yearbook photo cost?", a: `Every account gets free Moments every day, enough for one picture. After that a picture costs about ${edit} Moments, and you see the price before you develop.` },
      { q: "Can I look like I did at school?", a: "Yes. Set the age to show beside your photo, down to 5, and the portrait shows you at that age on picture day. The change is made from the age in your photo." },
      { q: "Which backdrop is the most 80s?", a: "The lasers: thin glowing beams crossing over a dark blue. Brown canvas reads as the 1970s, and mottled blue as the 1990s." },
    ],
  },
};

export const metadata = stopMetadata(C);

export default function Page() {
  return <StopPage c={C} />;
}
