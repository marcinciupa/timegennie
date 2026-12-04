import { StopPage, stopMetadata, type StopConfig } from "@/components/StopPage";

// The cabinet-card stop's page (apps/app/src/lib/eras/analog.ts), the first of the publishing plan
// (docs/seo-stop-pages-plan.md, live 08.12.2026, during the Christmas campaign "Every Christmas since 1890"). The search
// phrase is "Victorian portrait"; "cabinet card" and "carte de visite" are process names and fine in the copy (Marcin,
// 04.12.2026). Examples: round 12 (Mira, made 20 years older) and round 59 (Leo in the library, Samuel in the garden).
// The mounts (cream, black and gilt, maroon) are not drawn by the app yet, so no look here promises one.
const C: StopConfig = {
  stop: "cabinet-card",
  x: 0.3652,
  slug: "victorian-portrait",
  crumb: "Victorian portrait",
  title: "Victorian Portrait of You, from a Selfie",
  description: "Turn one selfie into an 1890s Victorian studio portrait: warm sepia, a painted backdrop and a serious, steady gaze. Still you. One free a day.",
  card: { f: "victorian-portrait-card", alt: "A selfie turned into an 1890s Victorian studio portrait in sepia" },
  eyebrow: "Back to 1890",
  h1: "Your Victorian portrait, from one selfie",
  intro: "Sit for the studio photographer of 1890: a painted garden or a wall of books behind you, soft skylight on your face, and a warm sepia print. Pick any selfie. It still looks like you.",
  year: "1890",
  // the library: the strongest step from the selfie, and the one look the garden pair does not repeat
  hero: { look: 0, before: "Leo's selfie", after: "Leo in 1890" },
  noun: "an 1890s Victorian studio portrait",
  looks: [
    { preset: "cabinet-library", name: "Library portrait", line: "A painted wall of books, a high collar", f: "victorian-portrait-library-leo", who: "man", label: "Leo", age: 30 },
    { preset: "cabinet-gilt", name: "Wicker chair", line: "A painted garden and a soft vignette", f: "victorian-portrait-garden-samuel", who: "man2", label: "Samuel", age: 50 },
    { preset: "cabinet-garden", name: "Garden studio", line: "Made twenty years older, in a ruffled collar", f: "victorian-portrait-garden-mira", who: "woman", label: "Mira", age: 50, ageTo: 50 },
  ],
  what: {
    h2: "What is a Victorian portrait?",
    paras: [
      "When people say Victorian portrait, they usually mean the cabinet card: a studio photograph glued to a stiff card about four by six and a half inches, the standard family portrait from the late 1860s to the early 1900s. It followed the smaller carte de visite, and for thirty years nearly every family album was filled with them.",
      "The look is easy to spot. Warm brown or cool grey-black tones, a soft white vignette around the head and shoulders, a painted backdrop of a garden, a balcony or a library, and props from the studio's own stock: a wicker chair, a fringed table, a fur rug. Faces are calm and serious, the sitter looking straight at the lens or just past it.",
    ],
  },
  tips: {
    h2: "Tips for the best Victorian portrait",
    items: [
      "Use a sharp, front-on photo of your face in soft light. A selfie at arm's length is enough.",
      "Keep your face clear: no sunglasses, no hand near the face, hair away from the eyes if you can.",
      "One person per photo. Victorian group portraits were posed with care, and a crowded selfie is not.",
      "A calm face suits the era best, but you do not have to frown: a quiet half smile works too.",
      "Set the age to show to see yourself as the grandparent in the family album.",
    ],
  },
  who: {
    h2: "Who it suits",
    text: "Everyone over 18, at any age. Make the portrait that would hang in a great-grandparent's hallway, a card for a Victorian themed party or a wedding, or a gift for someone who loves old family albums. Photos of children only get the head and shoulders portrait, clothed, in a plain studio.",
  },
  how: {
    h2: "How to make a Victorian portrait of yourself",
    steps: [
      { name: "Add your photo", text: "A clear photo of your face looking at the camera. A selfie works." },
      { name: "Pick a studio", text: "The library or the painted garden. Set an age if you like." },
      { name: "Develop it", text: "Your portrait comes back in about half a minute. You see the price first." },
    ],
  },
  made: {
    h2: "How Victorian portraits were made",
    text: "A large wooden studio camera on a stand, under a big north-facing skylight that gave soft, even light without harsh sun. Until about 1880 the plate was wet collodion, coated and developed on the spot, and a sitting meant several seconds of keeping still, often with a hidden iron stand behind the head. Factory-made dry gelatin plates then cut the exposure to a second or less. The negative was printed in daylight on paper coated with egg white and silver, toned to a warm brown, trimmed and glued to a card with the studio's name printed at the foot.",
  },
  people: {
    h2: "How people looked",
    text: "Their best clothes, often borrowed or kept for the occasion: high starched collars, a dark three-piece suit and a watch chain, or a fitted bodice with a high ruffled neck, a brooch and hair pinned up. Faces were composed rather than smiling, partly from long habit in front of a painter and partly because a portrait was a rare and serious event.",
  },
  nearby: [
    { stop: "iron-plate", year: "1863", name: "Iron plate", line: "A fairground portrait on black iron" },
    { stop: "visiting-card", year: "1865", name: "Visiting card", line: "Full length beside a column, on a small card" },
    { stop: "round-snapshot", year: "1889", name: "Round snapshot", line: "The first candid: a circle, and the first smiles" },
    { stop: "platinum-print", year: "1897", name: "Platinum print", line: "Matte silvery greys that never fade" },
  ],
  faq: {
    h2: "Questions about Victorian portraits",
    items: (edit) => [
      { q: "Will it still look like me?", a: "Yes, that is rule one. Your features and skin tone stay yours; the studio, the clothes, the light and the print change." },
      { q: "What does a Victorian portrait cost?", a: `Every account gets free Moments every day, enough for one picture. After that a picture costs about ${edit} Moments, and you see the price before you develop.` },
      { q: "Why did Victorians not smile in photos?", a: "Not because of the exposure alone: by the 1880s a plate needed a second or less. A portrait was a rare, formal event, people copied the calm faces of painted portraits, and a broad smile was thought foolish in a picture meant to last." },
      { q: "What is the difference between a cabinet card and a carte de visite?", a: "Size and time. The carte de visite was a small card about the size of a visiting card, popular from the late 1850s; the cabinet card was the larger one that took over from the 1870s and gave room for a head and shoulders portrait." },
      { q: "Can I be older or younger in it?", a: "Yes. Set the age to show beside your photo, from 5 to 95, and the portrait shows you at that age in the 1890 studio." },
    ],
  },
};

export const metadata = stopMetadata(C);

export default function Page() {
  return <StopPage c={C} />;
}
