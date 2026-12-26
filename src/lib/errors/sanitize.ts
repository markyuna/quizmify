import { createHash } from "node:crypto";
import { z } from "zod";

export type ErrorSummary = { name: string; message: string };

const MAX_NAME = 80;
const MAX_MESSAGE = 300;

/** Raised by a visitor leaving or a bot probing, not by a fault of the app. */
const NOISE = [
  /^(AbortError|ResponseAborted|aborted)$/i,
  /destination stream closed/i,
  /Failed to find Server Action/i,
];

function rawMessage(error: unknown): string {
  // Its message is a JSON dump of every issue.
  if (error instanceof z.ZodError) {
    return error.issues.map((issue) => `${issue.path.join(".") || "(root)"}: ${issue.message}`).join("; ");
  }
  const message =
    typeof error === "object" && error !== null && "message" in error ? String(error.message) : String(error);

  // Prisma puts the whole query, values included, between the first line and
  // the last one, which says what went wrong.
  const lines = message.split("\n").map((line) => line.trim()).filter(Boolean);
  return lines.length > 1 ? `${lines[0]} ${lines[lines.length - 1]}` : (lines[0] ?? "");
}

/**
 * Removes what could identify someone or leak a secret, keeping enough to
 * recognise the error: `relation "Game" does not exist` stays as is, while
 * `"what a player typed" is not valid JSON` doesn't.
 */
export function sanitizeMessage(message: string): string {
  return message
    .replace(/\p{Cc}+/gu, " ")
    // URLs keep their host only.
    .replace(/\b([a-z][a-z0-9+.-]*:\/\/)(?:[^\s/"'@]*@)?([^\s/"'?#]+)[^\s"']*/gi, "$1$2/…")
    .replace(/[^\s"'<>(),;:=]+@[^\s"'<>(),;:=]+/g, "[email]")
    // Postgres: "Key (email)=(someone) already exists".
    .replace(/=\([^)]*\)/g, "=(…)")
    // Keys, tokens, cuids, UUIDs, hashes: long and with digits in them.
    .replace(/\b(?=[\w-]*\d)[A-Za-z0-9][\w-]{19,}/g, "[id]")
    .replace(/\b(?:sk|pk|rk|whsec|re|sb)[-_][\w*-]{6,}/gi, "[key]")
    .replace(/\b\d{1,3}(?:\.\d{1,3}){3}\b/g, "[ip]")
    // Quoted text of several words: it may be something a player wrote.
    .replace(/(?<!\w)(["'`])(.*?)\1/g, (quoted, quote, inner) => (/\s/.test(inner) ? `${quote}…${quote}` : quoted))
    .replace(/\s+/g, " ")
    .trim()
    .slice(0, MAX_MESSAGE);
}

/** Null for errors not worth recording. */
export function summarizeError(error: unknown): ErrorSummary | null {
  const name =
    typeof error === "object" && error !== null && "name" in error ? String(error.name) : "Error";
  const raw = rawMessage(error);
  if (NOISE.some((pattern) => pattern.test(name) || pattern.test(raw))) return null;

  return {
    name: name.replace(/[^\w .:-]/g, "").slice(0, MAX_NAME) || "Error",
    message: sanitizeMessage(raw) || "(no message)",
  };
}

/** Same place, same error: numbers are ignored, so "timeout after 5012 ms" stays one error. */
export function errorFingerprint(source: string, scope: string, { name, message }: ErrorSummary): string {
  return createHash("sha256")
    .update([source, scope, name, message.replace(/\d+/g, "#")].join("|"))
    .digest("hex")
    .slice(0, 32);
}
