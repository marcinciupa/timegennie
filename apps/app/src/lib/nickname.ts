// Nicknames (#T1482): what a person's shared pages show as the maker. Used by the API and by the profile form, which
// checks as you type, so this file stays free of server code.

export const NICKNAME_MIN = 2;
export const NICKNAME_MAX = 24;
export const NICKNAME_RULE = `${NICKNAME_MIN} to ${NICKNAME_MAX} characters: letters, digits, and spaces, dots, dashes, underscores or apostrophes between them.`;

// Letters of any alphabet (with their accents), digits, and space . _ ' - between them. No @ / : so no addresses or
// links, and no invisible or right-to-left control characters.
const SHAPE = /^[\p{L}\p{N}](?:[\p{L}\p{M}\p{N} ._'-]*[\p{L}\p{M}\p{N}])?$/u;
// Names that would pass for TimeGennie or its staff on a public page.
const BRANDS = ["timegennie", "coinaxe", "deapi"];
const ROLES = new Set(["admin", "administrator", "moderator", "mod", "support", "staff", "official", "team", "system", "help", "helpdesk"]);

/** The nickname as stored, null to clear it, or why it can't be one. */
export function cleanNickname(input: unknown): { ok: true; value: string | null } | { ok: false; error: string } {
  if (input === null || input === undefined) return { ok: true, value: null };
  if (typeof input !== "string") return { ok: false, error: "A nickname is text." };
  const value = input.normalize("NFC").replace(/\s+/g, " ").trim();
  if (!value) return { ok: true, value: null };
  const length = [...value].length;
  if (length < NICKNAME_MIN || length > NICKNAME_MAX || !SHAPE.test(value)) return { ok: false, error: `Use ${NICKNAME_RULE}` };
  const bare = value.toLowerCase().replace(/[^\p{L}\p{N}]/gu, "");
  if (BRANDS.some((b) => bare.includes(b)) || ROLES.has(bare)) return { ok: false, error: "That name would look like it comes from TimeGennie. Pick another." };
  return { ok: true, value };
}

/** The letter shown when there is no picture. */
export const initialOf = (name: string | null | undefined) => ([...(name ?? "").trim()][0] ?? "?").toUpperCase();
