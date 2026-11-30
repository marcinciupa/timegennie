import { StopPage, stopMetadata, type StopConfig } from "@/components/StopPage";

// The first stop page (Marcin, 30.11.2026): the studio-glamour stop (apps/app/src/lib/eras/analog.ts). Its SEO audit and
// the decisions it led to: docs/seo-audit-2026-11-30-studio-glamour.md. "Old Hollywood glamour" is fine as a style term.
const C: StopConfig = {
  stop: "studio-glamour",
  x: 0.421,
  slug: "1930s-glamour-portrait",
  crumb: "1930s studio glamour",
  title: "1930s Glamour Portrait of You, from a Selfie",
  description: "Turn one selfie into an old Hollywood glamour portrait from the 1930s: the spotlight, the glow, the deep blacks. Still you. One free a day.",
  card: { f: "1930s-glamour-portrait-card", alt: "A selfie turned into a 1930s glamour portrait" },
  eyebrow: "Back to 1938",
  h1: "You, in a 1930s glamour portrait",
  intro: "Pick any selfie. We'll give it the spotlight, the soft glow and the polish of an old movie-star portrait. It still looks like you.",
  year: "1938",
  // the low-key look: the strongest step from the source
  hero: { look: 1, before: "Samuel's selfie", after: "Samuel in 1938" },
  noun: "a 1930s studio glamour portrait",
  looks: [
    { preset: "glamour-classic", name: "Studio glamour", line: "Butterfly light and a soft glow", f: "1930s-glamour-portrait-classic", who: "man", label: "Leo", age: 30 },
    { preset: "glamour-lowkey", name: "Low-key", line: "A rim of light out of black", f: "1930s-glamour-portrait-low-key", who: "man2", label: "Samuel", age: 50 },
    { preset: "glamour-selenium", name: "Selenium toned", line: "A cool purple-black print", f: "1930s-glamour-portrait-selenium", who: "woman2", label: "Ivy", age: 25 },
  ],
  what: {
    h2: "What is a 1930s glamour portrait?",
    paras: [
      "Often called old Hollywood glamour, it is the look of the big portrait studios from about 1930 to 1949, made to turn people into stars: a large-format camera, one hard spotlight high in front of the face, a rim of hair light behind it, deep velvety blacks and a retouched, porcelain finish. TimeGennie turns your own photo into a 1930s glamour portrait in that style, as a vintage black and white photo of you, in three looks: classic studio glamour, low-key and selenium toned.",
      "The look ran through the 1930s and 1940s. A sitting took most of an afternoon: the photographer moved one big lamp until the shadow under the nose fell just right, the sitter held still for a long exposure, and a retoucher worked on the glass negative with a fine pencil, smoothing skin and sharpening the eyes. Prints came out in rich silver tones, sometimes toned in selenium for cooler, purple-black shadows that last for decades. Glamour portraits were made for screen tests, fan cards and the family mantelpiece alike.",
    ],
  },
  tips: {
    h2: "Tips for the best 1930s portrait",
    items: [
      "Use a sharp, front-on photo of your face in soft daylight. A selfie at arm's length is enough.",
      "Keep your face clear: no sunglasses, no hand near the face, hair away from the eyes if you can.",
      "One person per photo. Group shots and pets confuse the portrait.",
      "Try the low-key look for drama, studio glamour for the classic star portrait, and selenium toned for a cooler, older print.",
    ],
  },
  who: {
    h2: "Who it suits",
    text: "Everyone. The studios lit men and women alike, at every age, and the portrait keeps your own features and skin tone. Set the age to show to see yourself at 25 or at 70 in the same 1930s light, or make a set for the family: the same studio, everyone in it.",
  },
  how: {
    h2: "How to make a 1930s glamour photo of yourself",
    steps: [
      { name: "Add your photo", text: "A clear photo of your face looking at the camera. A selfie works." },
      { name: "Pick a 1930s look", text: "Studio glamour, low-key or selenium toned. Set an age if you like." },
      { name: "Develop it", text: "Your vintage portrait comes back in about half a minute. You see the price first." },
    ],
  },
  made: {
    h2: "How these portraits were made",
    text: "An 8 by 10 studio camera on panchromatic film, a hard key light and a hair light, a soft lens, and heavy retouching on the negative. The result: sculpted contrast, porcelain skin and deep blacks, with a glow around the hair. TimeGennie keeps your skin's texture.",
  },
  people: {
    h2: "How people looked",
    text: "The body turned three-quarters, the face toward the light, chin lifted, eyes just past the lens. Sculpted waves or sleek pomaded hair; satin, or a dark suit and tie. Intense and composed, lips closed.",
  },
  nearby: [
    { stop: "hand-colored", year: "1925", name: "Hand-colored portrait", line: "Black and white, painted rosy by hand" },
    { stop: "box-snapshot", year: "1935", name: "Box camera snapshot", line: "The family on the porch, squinting into the sun" },
    { stop: "press-flash", year: "1945", name: "Press flash", line: "A flashbulb, a hard shadow, a front page" },
    { stop: "booth-strip", year: "1955", name: "Booth strip", line: "Four frames, four faces, one coin" },
  ],
  faq: {
    h2: "Questions about 1930s glamour portraits",
    items: (edit) => [
      { q: "Will it still look like me?", a: "Yes, that is rule one. Your features and skin tone stay yours; the light, the film, the clothes and the retouching change. The retouch keeps your skin's texture." },
      { q: "What does a 1930s studio glamour portrait cost?", a: `Every account gets free Moments every day, enough for one picture. After that a picture costs about ${edit} Moments, and you see the price before you develop.` },
      { q: "Can I be older or younger in it?", a: "Yes. Set the age to show beside your photo, from 5 to 95, and the portrait shows you at that age in the 1930s studio." },
      { q: "Which photo works best?", a: "A clear photo of your face looking at the camera, in even light. A selfie works. One face only." },
    ],
  },
};

export const metadata = stopMetadata(C);

export default function Page() {
  return <StopPage c={C} />;
}
