// Flags and English names of countries, from their two-letter codes (ISO 3166-1): "PL" → 🇵🇱 Poland.
// Client-safe: no server code here.

/** The flag emoji: two regional indicator letters. Windows shows them as the letters, which still say the country. */
export function flagOf(code: string): string {
  if (!/^[A-Za-z]{2}$/.test(code)) return "";
  return String.fromCodePoint(...[...code.toUpperCase()].map((c) => 0x1f1e6 + c.charCodeAt(0) - 65));
}

let names: Intl.DisplayNames | null = null;

export function countryName(code: string): string {
  try {
    names ??= new Intl.DisplayNames(["en"], { type: "region" });
    return names.of(code.toUpperCase()) ?? code;
  } catch {
    return code;
  }
}
