/** Safe to import from the browser and the server. */

/** Same length as QuizChallengePlay.guestName. */
export const PLAYER_NAME_MAX_LENGTH = 30;

/**
 * A name typed by someone without an account, as it's stored: no invisible
 * characters (they can hide or reorder text around the name), single spaces.
 */
export function cleanPlayerName(value: string): string {
  const cleaned = value.replace(/\s/g, " ").replace(/\p{C}/gu, "").replace(/ +/g, " ").trim();
  return [...cleaned].slice(0, PLAYER_NAME_MAX_LENGTH).join("").trim();
}

/** We ask for a name, not for contact details: those are never stored here. */
export function isPlayerNameAllowed(value: string): boolean {
  return !value.includes("@");
}

/**
 * Shortens an account name for public display: first word plus the
 * initial of the second ("Marcos Suárez Ruiz" -> "Marcos S.", the first
 * surname in Spanish naming), never a full surname. Names that look like an email address (some credentials
 * sign-ups) are treated as unusable rather than leaking it.
 */
export function formatPublicPlayerName(name: string | null): string | null {
  const words = name?.trim().split(/\s+/).filter(Boolean) ?? [];
  if (words.length === 0 || words.some((word) => word.includes("@"))) return null;

  const first = words[0];
  if (words.length === 1) return first;
  return `${first} ${words[1].charAt(0).toUpperCase()}.`;
}
