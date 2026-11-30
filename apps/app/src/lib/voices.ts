// Voices for "Talking photo". Polish only works with Chatterbox (one voice) — see deck memory polish_tts_one_voice.
export interface VoiceOption {
  id: string;
  label: string;
  slot: "voice-en" | "voice-intl"; // the model comes from this place in the admin's Models page
  model: string;
  lang: string;
  voice: string;
}

export const VOICES: VoiceOption[] = [
  { id: "en-female", label: "English, warm female", slot: "voice-en", model: "Kokoro", lang: "en-us", voice: "af_heart" },
  { id: "en-male", label: "English, calm male", slot: "voice-en", model: "Kokoro", lang: "en-us", voice: "am_michael" },
  { id: "en-gb", label: "British, female", slot: "voice-en", model: "Kokoro", lang: "en-gb", voice: "bf_emma" },
  { id: "pl", label: "Polish", slot: "voice-intl", model: "Chatterbox", lang: "pl", voice: "default" },
  { id: "es", label: "Spanish", slot: "voice-intl", model: "Chatterbox", lang: "es", voice: "default" },
  { id: "de", label: "German", slot: "voice-intl", model: "Chatterbox", lang: "de", voice: "default" },
];

export const MAX_SCRIPT = 220; // ≈ 10 seconds of speech
