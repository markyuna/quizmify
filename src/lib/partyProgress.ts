import { parsePartyProgress, type PartyAnswer } from "@/lib/partyMode";

/**
 * The game being played, kept in the browser so a reload (or the phone closing
 * the app) goes on where it was, and so a result that couldn't be saved can
 * still be. One game at a time: starting another one replaces it.
 */
const STORAGE_KEY = "quizmify:party-progress";

export function loadPartyProgress(gameId: string): PartyAnswer[] {
  try {
    return parsePartyProgress(localStorage.getItem(STORAGE_KEY), gameId);
  } catch {
    return [];
  }
}

export function savePartyProgress(gameId: string, answers: PartyAnswer[]): void {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify({ gameId, answers }));
  } catch {
    // Storage blocked or full: a reload starts the game over.
  }
}

export function clearPartyProgress(): void {
  try {
    localStorage.removeItem(STORAGE_KEY);
  } catch {
    // Nothing was saved either.
  }
}
