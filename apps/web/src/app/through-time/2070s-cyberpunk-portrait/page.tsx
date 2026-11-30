import { StopPage, stopMetadata, type StopConfig } from "@/components/StopPage";

// A stop page from the future (Marcin, 30.11.2026: "now one from the future"): the street-chrome stop, 2077
// (apps/app/src/lib/eras/future.ts). It is an imagined future, so it evokes the genre and never names a work: "cyberpunk"
// is the genre's own word; no game, city, company or character (the stop's own care note, the family rule). "Cyberpunk"
// and "2077" never stand side by side: together they make a game's title.
const C: StopConfig = {
  stop: "street-chrome",
  x: 0.6234,
  slug: "2070s-cyberpunk-portrait",
  crumb: "2077 neon street chrome",
  title: "Cyberpunk Portrait of You, from a Selfie",
  description: "Turn one selfie into a cyberpunk portrait: acid neon, chrome at the temple, a wet alley at night, decades from now. Still you. One free a day.",
  card: { f: "2070s-cyberpunk-portrait-card", alt: "A selfie turned into a cyberpunk portrait" },
  eyebrow: "Forward to 2077",
  h1: "You, in a cyberpunk portrait",
  intro: "Pick any selfie. We'll add the neon, a little chrome at the temple and a rainy street behind you. It still looks like you.",
  year: "2077",
  hero: { look: 0, before: "Mira's selfie", after: "Mira in 2077" },
  noun: "a cyberpunk portrait",
  looks: [
    { preset: "street-chrome-alley", name: "Neon alley", line: "Acid yellow on one side, cyan on the other", f: "2070s-cyberpunk-portrait-neon-alley", who: "woman", label: "Mira", age: 30 },
    { preset: "street-chrome-tower", name: "Megablock hallway", line: "Towers without end, a crowded corridor", f: "2070s-cyberpunk-portrait-megablock", who: "man2", label: "Samuel", age: 50 },
    { preset: "street-chrome-desert", name: "Badlands highway", line: "Dust, dusk and one far-off neon sign", f: "2070s-cyberpunk-portrait-badlands", who: "man2", label: "Samuel", age: 50 },
  ],
  what: {
    h2: "What is a cyberpunk portrait?",
    paras: [
      "Cyberpunk imagines a near future of neon megacities, street clinics and chrome implants: high tech and low life side by side. A cyberpunk portrait lights the face hard from two sides, acid yellow on one cheek and a cyan rim on the other, sets small polished chrome inlays at the temple and down the neck, and puts you in a wet alley with magenta glowing far behind. TimeGennie turns your own photo into a cyberpunk portrait set in the late 2070s, in three places: a neon alley, a megablock hallway and a badlands highway.",
      "The look grew out of 1980s science fiction and has filled films, comics and games ever since: rain on stained concrete, signs in every color, cropped techwear, a streak of neon dye in the hair, a heads-up display flickering over the frame. It is a future people imagined, not a forecast, which is why it hangs below the timeline with the other imagined worlds, next to the futures that never came.",
    ],
  },
  tips: {
    h2: "Tips for the best cyberpunk portrait",
    items: [
      "Use a sharp, front-on photo of your face in soft light. A selfie at arm's length is enough; the neon is added for you.",
      "Keep your face clear: no sunglasses, no hand near the face. The implants stay small and leave your jaw and face shape as they are.",
      "One person per photo. Group shots and pets confuse the picture.",
      "Pick the neon alley for the classic look, the megablock hallway for towers and crowds, and the badlands highway for dust and dusk.",
    ],
  },
  who: {
    h2: "Who it suits",
    text: "Everyone, at any age. The neon keeps your own features and skin tone; only the light, the clothes, the chrome and the street change. Set the age to show to see yourself at 20 or at 80 in 2077, or make a whole crew from your friends' selfies, each in their own corner of the city.",
  },
  how: {
    h2: "How to make a cyberpunk photo of yourself",
    steps: [
      { name: "Add your photo", text: "A clear photo of your face looking at the camera. A selfie works." },
      { name: "Pick a 2077 look", text: "Neon alley, megablock hallway or badlands highway. Set an age if you like." },
      { name: "Develop it", text: "Your cyberpunk portrait comes back in about half a minute. You see the price first." },
    ],
  },
  made: {
    h2: "How these pictures are made",
    text: "As a street clinic's implant scan or a frame from a memory replay: harsh colored key lights, a cold rim light, colors that slip a little at the edges like a glitch, and a heads-up display over the picture. The chrome is drawn as small inlays with thin glowing seams; your face itself is never reshaped.",
  },
  people: {
    h2: "How people look",
    text: "Chrome inlays at the temple and neck, cropped techwear jackets, a streak of neon dye in the hair. Faces lit by signs rather than the sun, calm in the middle of the noise.",
  },
  nearby: [
    { stop: "mars-drifter", year: "2071", name: "Jazz-age Mars drifter", line: "A smoky bar on Mars, a bounty on your head" },
    { stop: "atomic-vault", year: "2077", name: "Atomic tomorrow", line: "The sunny suburb, seconds before" },
    { stop: "red-mars-colony", year: "2084", name: "Red-sky Mars colony", line: "A domed mining town under a blood-red sky" },
    { stop: "orbit-scrapper", year: "2092", name: "Orbital scrap crew", line: "Patched suits, welding sparks, the rich ring above" },
  ],
  faq: {
    h2: "Questions about cyberpunk portraits",
    items: (edit) => [
      { q: "Will it still look like me?", a: "Yes, that is rule one. Your features and skin tone stay yours; the light, the clothes, the chrome and the street change. The implants never reshape your face." },
      { q: "What does a cyberpunk portrait cost?", a: `Every account gets free Moments every day, enough for one picture. After that a picture costs about ${edit} Moments, and you see the price before you develop.` },
      { q: "Is it from a game or a film?", a: "No. It is our own look in the cyberpunk style: no names, cities, companies or characters from any game, film or book. The year is everyone's." },
      { q: "Can I be older or younger in it?", a: "Yes. Set the age to show beside your photo, from 5 to 95, and the portrait shows you at that age in the neon city." },
    ],
  },
};

export const metadata = stopMetadata(C);

export default function Page() {
  return <StopPage c={C} />;
}
