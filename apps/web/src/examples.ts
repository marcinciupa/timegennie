// Example prompts shown in the app ("Try this") and on timegennie.app.
// Videos are in /examples at the repo root and reach visitors through exampleUrl().
// Each was generated with exactly this prompt + settings through TimeGennie itself.

export interface Example {
  id: string;
  title: string;
  prompt: string;
  preset: "fast" | "premium";
  aspect: "9:16" | "16:9" | "1:1";
  seconds: 5 | 10;
}

export const EXAMPLES: Example[] = [
  {
    id: "night-market",
    title: "Night market",
    prompt: "Handheld shot of a street food vendor flipping noodles in a wok at a neon-lit night market, steam rising, crowd behind",
    preset: "fast",
    aspect: "9:16",
    seconds: 5,
  },
  {
    id: "paper-boat",
    title: "Paper boat",
    prompt: "A red paper boat drifting on a calm lake at sunrise, gentle ripples, warm golden light, slow camera push-in",
    preset: "fast",
    aspect: "9:16",
    seconds: 5,
  },
  {
    id: "astronaut-desert",
    title: "Astronaut",
    prompt: "An astronaut walking alone across orange desert dunes at dusk, wind blowing sand, wide cinematic tracking shot",
    preset: "fast",
    aspect: "16:9",
    seconds: 5,
  },
  {
    id: "coffee-pour",
    title: "Coffee pour",
    prompt: "Macro slow motion of milk pouring into black coffee, swirling latte art forming, soft window light, shallow depth of field",
    preset: "fast",
    aspect: "1:1",
    seconds: 5,
  },
  {
    id: "fox-snow",
    title: "Fox in snow",
    prompt: "A red fox leaping into fresh snow in a quiet pine forest, snowflakes falling, morning light, nature documentary style",
    preset: "premium",
    aspect: "9:16",
    seconds: 5,
  },
  {
    id: "city-rain",
    title: "Rainy Tokyo",
    prompt: "Pedestrians with transparent umbrellas crossing a Tokyo street at night in the rain, reflections on wet asphalt, slow motion",
    preset: "premium",
    aspect: "16:9",
    seconds: 5,
  },
];
