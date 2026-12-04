import { StopPage, stopMetadata, type StopConfig } from "@/components/StopPage";

// The desert-nobility stop's page (apps/app/src/lib/eras/future.ts), live 05.12.2026, ahead of the desert film premiere
// (events/calendar.json premiere-desert-2026: 16.12 abroad, 18.12 US). Moved up from 15.12 so it is indexed before the
// premiere (Marcin, 04.12.2026). The Game VI pattern (CLAUDE.md): an own name that hints without naming, the look
// (palette, light, cloth, setting) and never the work: no title, no characters, no creatures, suits, machines, great
// families or the substance they fight over (the stop's `care`). The real titles live in docs/titles.json only.
// Examples: round 18 (Ivy on the dune crest) and round 60 (Samuel in the palace hall, Leo in the rock cave).
const C: StopConfig = {
  stop: "desert-nobility",
  x: 0.8035,
  slug: "desert-planet-portrait",
  crumb: "Desert planet portrait",
  title: "Desert Planet Portrait of You, from a Selfie",
  description: "Turn one selfie into an epic desert planet portrait: a hooded linen robe, a brutal low sun and ochre dunes, tens of thousands of years from now. Still you.",
  card: { f: "desert-planet-portrait-card", alt: "A selfie turned into a desert planet portrait in a hooded robe" },
  eyebrow: "Forward to the year 26,000",
  h1: "You, on a desert planet",
  intro: "A hooded robe of heavy linen, a low sun that never lets up, and dunes to the end of the world. Pick any selfie and we'll make you a noble of a far desert world. It still looks like you.",
  year: "26,000",
  // the palace hall: the most epic of the three, and the hood frames the face best
  hero: { look: 0, before: "Samuel's selfie", after: "Samuel, year 26,000" },
  noun: "a desert planet portrait",
  looks: [
    { preset: "desert-nobility-palace", name: "Palace hall", line: "Brutalist stone, light through tall gaps", f: "desert-planet-portrait-palace-samuel", who: "man2", label: "Samuel", age: 50 },
    { preset: "desert-nobility-cave", name: "Rock cave", line: "Shade in the rock, sand in the air", f: "desert-planet-portrait-cave-leo", who: "man", label: "Leo", age: 30 },
    { preset: "desert-nobility-dune", name: "Dune crest", line: "Endless ochre dunes and a stone palace", f: "desert-planet-portrait-dune-ivy", who: "woman2", label: "Ivy", age: 25 },
  ],
  what: {
    h2: "What is a desert planet portrait?",
    paras: [
      "It is a portrait from one of science fiction's best-loved worlds: a whole planet of sand, ruled by the noble families of a feudal star empire tens of thousands of years from now, where water is worth more than gold. The idea comes from a 1965 novel that became one of the best-selling science fiction books ever, and from the films and series it inspired.",
      "We take the look, not the story. Hooded robes of sand-colored linen over high-collared tunics in deep indigo with a thin gold edge, sun-narrowed eyes, a muted palette of ochre, rust and black, enormous brutalist stone architecture, and a light so harsh the shadows are almost black. Epic and restrained at once: grandeur without decoration.",
    ],
  },
  tips: {
    h2: "Tips for the best desert planet portrait",
    items: [
      "Use a sharp, front-on photo of your face. A selfie at arm's length is enough.",
      "Keep your face clear: no sunglasses, no hand near the face. The hood frames it for you.",
      "One person per photo. A lone figure against the dunes is the whole point.",
      "Pick the palace hall for grandeur, the rock cave for something closer and warmer, the dune crest for the classic wide desert.",
      "A calm, steady face suits it best: these are people who measure every drop of water.",
    ],
  },
  who: {
    h2: "Who it suits",
    text: "Everyone over 18, at any age, and anyone counting the days to a premiere. Make a profile picture for the season, a card for a movie night with friends, or set the age to show and see yourself as an elder of the desert court. Photos of children only get the head and shoulders portrait.",
  },
  how: {
    h2: "How to make a desert planet portrait of yourself",
    steps: [
      { name: "Add your photo", text: "A clear photo of your face looking at the camera. A selfie works." },
      { name: "Pick a place", text: "The palace hall, the rock cave or the dune crest. Set an age if you like." },
      { name: "Develop it", text: "Your portrait comes back in about half a minute. You see the price first." },
    ],
  },
  made: {
    h2: "How these pictures are made",
    text: "One AI edit of your photo, guided by a long description of the look: the cloth, the colors, the light, the place, and what to keep: your face. It is told to draw no text and no logos, and no creature, costume or machine from any film. On the timeline the stop sits among the far futures fiction has imagined, with a short note on where it comes from, so a fan knows it at a glance.",
  },
  people: {
    h2: "How people look",
    text: "Hoods up against the sun and the sand, heavy plain cloth instead of ornament, a single thin line of gold at the collar for rank. Skin weathered by wind, eyes narrowed against the glare, faces composed and watchful. Nobody here wastes a movement, a word or a drop of water.",
  },
  nearby: [
    { stop: "far-shore", year: "3978", name: "Castaway on the far shore", line: "A canyon lake, a half-buried ruin" },
    { stop: "overgrown-android", year: "11,945", name: "Android of the overgrown city", line: "Moss on the skyscrapers, a seam along the jaw" },
    { stop: "capital-world", year: "22,000", name: "Capital world of a galactic empire", line: "A planet roofed in metal domes" },
    { stop: "groovy-40000", year: "40,000", name: "Groovy year 40,000", line: "The same year, as imagined in 1968" },
  ],
  faq: {
    h2: "Questions about desert planet portraits",
    items: (edit) => [
      { q: "Will it still look like me?", a: "Yes, that is rule one. Your features and skin tone stay yours; the robe, the light and the place change." },
      { q: "What does a desert planet portrait cost?", a: `Every account gets free Moments every day, enough for one picture. After that a picture costs about ${edit} Moments, and you see the price before you develop.` },
      { q: "Is this the costume from the movies?", a: "No. We make our own look in the spirit of that world: plain linen robes, a desert palette, harsh light. No costumes, characters, creatures or logos from any film or book." },
      { q: "Can I be older or younger in it?", a: "Yes. Set the age to show beside your photo, from 5 to 95, and the portrait shows you at that age on the desert planet." },
      { q: "What other far futures can I try?", a: "The whole timeline: from the year 2027 that films imagined to the last light of the universe. The stops nearby are a castaway's canyon in 3978, an overgrown city in 11,945 and a planet roofed in domes in 22,000." },
    ],
  },
};

export const metadata = stopMetadata(C);

export default function Page() {
  return <StopPage c={C} />;
}
