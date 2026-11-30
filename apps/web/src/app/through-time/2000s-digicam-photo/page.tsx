import { StopPage, stopMetadata, type StopConfig } from "@/components/StopPage";

// The Y2K digicam stop's page (apps/app/src/lib/eras/digital.ts; Marcin, 30.11.2026: "the next SEO landings"). The
// search phrase is the Y2K digicam / digital camera aesthetic; the address keeps the decade + phrase pattern. Examples:
// round 3 (Leo), round 22 (Ivy on the camera screen) and round 38 (Mira); the New Year one (round 29) leaves with its
// campaign, so it is not here.
const C: StopConfig = {
  stop: "y2k-digicam",
  x: 0.5148,
  slug: "2000s-digicam-photo",
  crumb: "Y2K digicam photo",
  title: "Y2K Digicam Photo of You, from a Selfie",
  description: "Turn one selfie into a 2000s digital camera photo: the hard flash, shiny skin, red-eye and a dark party behind you. The Y2K digicam look. One free a day.",
  card: { f: "y2k-digital-camera-photo-card", alt: "A selfie turned into a Y2K digicam party photo" },
  eyebrow: "Back to 2006",
  h1: "The Y2K digicam look, from your selfie",
  intro: "The flash goes off at arm's length and the room goes black. Pick any selfie and we'll take you back to the party of 2006. It still looks like you.",
  year: "2006",
  hero: { look: 0, before: "Mira's selfie", after: "Mira in 2006" },
  noun: "a 2000s compact digital camera photo",
  looks: [
    { preset: "party-flash", name: "Party flash", line: "Red-eye and a black room", f: "y2k-digital-camera-photo-party-flash-mira", who: "woman", label: "Mira", age: 30 },
    { preset: "digicam-lcd", name: "On the camera screen", line: "Battery icon and frame number", f: "y2k-digital-camera-photo-lcd", who: "woman2", label: "Ivy", age: 25 },
    { preset: "party-flash", name: "Party flash", line: "A hallway, fairy lights, a hard shadow", f: "y2k-digital-camera-photo-party-flash-leo", who: "man", label: "Leo", age: 30 },
  ],
  what: {
    h2: "What is the Y2K digicam look?",
    paras: [
      "It is the look of the small digital cameras everyone carried to parties between about 2002 and 2009: a few megapixels, a tiny sensor and a flash right next to the lens. TimeGennie turns your own photo into a 2000s digital camera photo in that style, as a Y2K digicam snapshot of you, in two looks: the party flash, and the shot as it showed on the camera's own screen.",
      "The flash did all the work. It flattened the face, made the forehead and the nose shine, burned a hard shadow onto the wall just behind, and left everything a few steps back in darkness. Colors came out cool with punchy reds, and red-eye was part of the deal. The look came back in the 2020s, when old compact cameras turned up again at parties and the digicam aesthetic filled the feeds, and it is the one you can make here from a single selfie.",
    ],
  },
  tips: {
    h2: "Tips for the best digicam photo",
    items: [
      "Use a sharp, front-on photo of your face. Any light works: the flash takes over.",
      "Keep your face clear: no sunglasses, no hand near the face. Hair across the forehead is very 2006.",
      "One person per photo. The party behind you is drawn as dark, blurred shapes, never other faces.",
      "Pick the party flash for the classic look, or the camera screen for the frame number and the battery icon.",
    ],
  },
  who: {
    h2: "Who it suits",
    text: "Everyone over 18. Make the party photo you would have posted in 2006, a set for a throwback night with friends, or set the age to show and see yourself at 20 under the flash. Photos of other people only with their permission; under 18 the usual rules for minors apply.",
  },
  how: {
    h2: "How to make a Y2K digicam photo of yourself",
    steps: [
      { name: "Add your photo", text: "A clear photo of your face looking at the camera. A selfie works." },
      { name: "Pick a 2000s look", text: "The party flash or the camera screen. Set an age if you like." },
      { name: "Develop it", text: "Your digicam snapshot comes back in about half a minute. You see the price first." },
    ],
  },
  made: {
    h2: "How these photos were made",
    text: "A pocket camera with a 3 to 8 megapixel CCD sensor, a 3x zoom and a hard flash right beside the lens, held at arm's length or passed to a friend. The sensor gave the cool, slightly crunchy color and the noise in the dark; the flash gave the shine, the red-eye and the black room.",
  },
  people: {
    h2: "How people looked",
    text: "A choppy side-swept fringe, straightened hair, a fitted top layered over another, a little glitter. Close to the lens, a half smile, eyes into the flash, the party a blur of colored lights behind.",
  },
  nearby: [
    { stop: "flip-phone", year: "2003", name: "First camera phone", line: "A flip phone, a pinhole lens, a crooked selfie" },
    { stop: "profile-angle", year: "2006", name: "Profile angle", line: "From high above, eyes up, glitter everywhere" },
    { stop: "mirror-selfie", year: "2007", name: "Slider phone mirror selfie", line: "The bathroom mirror, the flash bloom, the phone in frame" },
    { stop: "square-filter", year: "2011", name: "Square filters", line: "Square, faded, vignetted: the first filter apps" },
  ],
  faq: {
    h2: "Questions about the Y2K digicam look",
    items: (edit) => [
      { q: "Will it still look like me?", a: "Yes, that is rule one. Your features and skin tone stay yours; the flash, the camera, the clothes and the room change. Your face is never beautified, and the flash shine is part of the look." },
      { q: "What does a Y2K digicam photo cost?", a: `Every account gets free Moments every day, enough for one picture. After that a picture costs about ${edit} Moments, and you see the price before you develop.` },
      { q: "Do I need an old digital camera?", a: "No. Any selfie works: TimeGennie gives it the flash and the sensor's color. If you have an old camera, the look is a good way to see what it would make of you." },
      { q: "Why is the background so dark?", a: "That is the flash. It lights only what is close to the lens, so your face is bright and everything a few steps back falls into black, the way it did on every party photo of the time." },
    ],
  },
};

export const metadata = stopMetadata(C);

export default function Page() {
  return <StopPage c={C} />;
}
