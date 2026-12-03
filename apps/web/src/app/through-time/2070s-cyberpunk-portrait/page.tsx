import { StopPage, stopMetadata, type StopConfig } from "@/components/StopPage";

// A stop page from the future (Marcin, 30.11.2026: "now one from the future"): the street-chrome stop, 2077
// (apps/app/src/lib/eras/future.ts). It is an imagined future, so it evokes the genre and never names a work: "cyberpunk"
// is the genre's own word; no game, city, company or character (the stop's own care note, the family rule). "Cyberpunk"
// and "2077" never stand side by side: together they make a game's title.
const C: StopConfig = {
  stop: "street-chrome",
  x: 0.6234,
  slug: "2070s-cyberpunk-portrait",
  crumb: "2077 cyber chrome",
  title: "Cyberpunk Portrait of You, from a Selfie",
  description: "Turn one selfie into a cyberpunk portrait: chrome set into your face and a corner of the neon megacity, from a street of skull murals to a desert raider's road. Still you. One free a day.",
  card: { f: "2070s-cyberpunk-portrait-card", alt: "A selfie turned into a cyberpunk portrait" },
  eyebrow: "Forward to 2077",
  h1: "You, in a cyberpunk portrait",
  intro: "Pick any selfie and a corner of the city: a narrow barrio street of red walls and skull murals, a walled district at night, a factory full of sparks. We'll set the chrome into your face. It still looks like you.",
  year: "2077",
  hero: { look: 0, before: "Leo's selfie", after: "Leo in 2077" }, // the lowrider boulevard (round 57, Marcin picked it; Heywood as his screenshots show it): daylight says at a glance it is not only dark
  noun: "a cyberpunk portrait",
  // rounds 51 to 53 (docs/research-2026-12-02-street-chrome.md): Marcin's six corners of the city, each its own light,
  // people and face chrome (Marcin's pick of 03.12.2026: the desert nomads and the ruined resort left); the page shows
  // day and night
  looks: [
    { preset: "street-chrome-barrio", name: "Lowrider boulevard", line: "Red walls, skull murals, a gold cheek", f: "2070s-cyberpunk-portrait-lowrider-block", who: "man", label: "Leo", age: 30 },
    { preset: "street-chrome-walled", name: "Walled district", line: "Floodlights, fires, a black respirator jaw", f: "2070s-cyberpunk-portrait-walled-district", who: "woman", label: "Mira", age: 30 },
    { preset: "street-chrome-factory", name: "Factory chrome", line: "A rebuilt face, red optics, sparks", f: "2070s-cyberpunk-portrait-factory-chrome", who: "woman2", label: "Ivy", age: 25 },
  ],
  what: {
    h2: "What is a cyberpunk portrait?",
    paras: [
      "Cyberpunk imagines a near future of megacities, street clinics and chrome implants: high tech and low life side by side. It is not only dark and rainy. The city is loud and varied, and every corner has its own people and its own colors: gold and skull murals in a narrow barrio street between tall red walls at noon, floodlights and fires at a walled checkpoint, rust and sparks among dead factories, a raider's road past a crashed flying car, black towers banded in gold over the corporate plaza, a red-lit gate guarded at night. TimeGennie turns your own photo into a cyberpunk portrait in that style, with chrome set into your skin, in six corners of the city.",
      "The look grew out of 1980s science fiction and has filled films, comics and games ever since. What stays the same is the body: a polished plate along one side of the face, a chrome jaw or a mask over the mouth, glowing lines of ink, cables at the neck. What changes is who you are in that city and where you stand in it. It is a future people imagined, not a forecast, which is why it hangs below the timeline with the other imagined worlds.",
    ],
  },
  tips: {
    h2: "Tips for the best cyberpunk portrait",
    items: [
      "Use a sharp, front-on photo of your face in soft light. A selfie at arm's length is enough; the light of the place is added for you.",
      "Keep your face clear: no sunglasses, no hand near the face. The chrome sits on your face; it never changes its shape.",
      "One person per photo. Group shots and pets confuse the picture.",
      "Pick a corner for its mood: the lowrider boulevard or the raiders' road for daylight, the corporate plaza for golden hour, the walled district or the corporate gate at night, or the factory for sparks.",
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
      { name: "Pick a corner of the city", text: "Lowrider boulevard, walled district, factory chrome, desert raiders, corporate plaza or corporate guard. Set an age if you like." },
      { name: "Develop it", text: "Your cyberpunk portrait comes back in about half a minute. You see the price first." },
    ],
  },
  made: {
    h2: "How these pictures are made",
    text: "As a street clinic's implant scan or a frame from a memory replay: harsh colored key lights, a cold rim light, colors that slip a little at the edges like a glitch, and a heads-up display over the picture. The chrome takes one part of the face, the jaw and mouth or one side, and at least one eye always stays your own.",
  },
  people: {
    h2: "How people look",
    text: "Dressed for their corner: an open leather jacket and gold chains, black tactical kit with acid-lime panels, worn leather and chains, a hooded raider's coat, a sharp black suit with a high collar, heavy black armor. Chrome on every face, calm in the middle of the noise.",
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
      { q: "Can I be older or younger in it?", a: "Yes. Set the age to show beside your photo, from 5 to 95, and the portrait shows you at that age in the city of 2077." },
    ],
  },
};

export const metadata = stopMetadata(C);

export default function Page() {
  return <StopPage c={C} />;
}
