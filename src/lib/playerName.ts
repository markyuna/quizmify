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
