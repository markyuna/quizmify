/**
 * How many contact messages get through, so a script can't use up the day's
 * emails (password resets and reminders share them). Kept in memory, never
 * stored: each server instance counts on its own, which is enough to stop a
 * flood. No imports, so the tests can load it.
 */
const WINDOW_MS = 10 * 60 * 1000;
export const CONTACT_MAX_PER_VISITOR = 5;
export const CONTACT_MAX_IN_TOTAL = 30;

let sent: { visitor: string; at: number }[] = [];

export function allowContactMessage(visitor: string, now = Date.now()): boolean {
  sent = sent.filter(({ at }) => now - at < WINDOW_MS);
  const own = sent.filter((entry) => entry.visitor === visitor).length;
  if (own >= CONTACT_MAX_PER_VISITOR || sent.length >= CONTACT_MAX_IN_TOTAL) return false;

  sent.push({ visitor, at: now });
  return true;
}
