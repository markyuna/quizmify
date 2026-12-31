/**
 * Brakes on the routes that call OpenAI, so a script can't run up the bill.
 * Kept in memory, never stored: each server instance counts on its own, which
 * stops a flood but isn't an exact quota. No imports, so the tests can load it.
 */
export function createRequestLimit({ max, windowMs }: { max: number; windowMs: number }) {
  let allowed: { key: string; at: number }[] = [];

  /** Counts the request and says if it may go on. A refused one isn't counted. */
  return function allow(key: string, now = Date.now()): boolean {
    allowed = allowed.filter(({ at }) => now - at < windowMs);
    if (allowed.filter((entry) => entry.key === key).length >= max) return false;

    allowed.push({ key, at: now });
    return true;
  };
}

/** Runs `task` once per key at a time: a request that arrives meanwhile gets the same result. */
export function createSharedTask<T>() {
  const running = new Map<string, Promise<T>>();

  return function run(key: string, task: () => Promise<T>): Promise<T> {
    const current = running.get(key);
    if (current) return current;

    const started = task().finally(() => running.delete(key));
    running.set(key, started);
    return started;
  };
}

const MINUTE_MS = 60_000;
export const HOUR_MS = 60 * MINUTE_MS;

export const QUIZZES_PER_HOUR = 20;
/** By IP address, which a whole classroom can share: each guest gets one quiz anyway. */
export const GUEST_QUIZZES_PER_HOUR_AND_IP = 40;
/** Above QUIZZES_PER_HOUR, to leave room for retries: a refusal here cuts a quiz short. */
export const NEXT_BATCHES_PER_HOUR = 30;
export const AKINATOR_QUESTIONS_PER_MINUTE = 10;

export const allowQuiz = createRequestLimit({ max: QUIZZES_PER_HOUR, windowMs: HOUR_MS });
export const allowGuestQuiz = createRequestLimit({ max: GUEST_QUIZZES_PER_HOUR_AND_IP, windowMs: HOUR_MS });
export const allowNextBatch = createRequestLimit({ max: NEXT_BATCHES_PER_HOUR, windowMs: HOUR_MS });
export const allowAkinatorQuestion = createRequestLimit({ max: AKINATOR_QUESTIONS_PER_MINUTE, windowMs: MINUTE_MS });
