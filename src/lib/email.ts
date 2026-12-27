import { Resend } from "resend";
import type { ReactElement } from "react";
import { reportError } from "@/lib/errors/report";

const FROM_ADDRESS = process.env.RESEND_FROM_EMAIL ?? "Quizmify <onboarding@resend.dev>";

let client: Resend | null = null;

function getClient(): Resend | null {
  if (!process.env.RESEND_API_KEY) return null;
  if (!client) client = new Resend(process.env.RESEND_API_KEY);
  return client;
}

/**
 * Sends a transactional email via Resend. No-ops (with a console warning)
 * when RESEND_API_KEY isn't set, so local dev and any environment that
 * hasn't configured it yet doesn't crash -- the same pattern this app
 * already uses for optional third-party keys.
 */
export async function sendEmail({
  to,
  subject,
  react,
  replyTo,
}: {
  to: string;
  subject: string;
  react: ReactElement;
  /** Who gets the answer, when it isn't the address that sends. */
  replyTo?: string;
}): Promise<{ sent: boolean; error?: string }> {
  const resend = getClient();

  if (!resend) {
    console.warn(`RESEND_API_KEY not set -- skipped email "${subject}" to ${to}`);
    return { sent: false, error: "RESEND_API_KEY not configured" };
  }

  const { error } = await resend.emails.send({
    from: FROM_ADDRESS,
    to,
    subject,
    react,
    replyTo,
  });

  if (error) {
    reportError("Email", new Error(`${error.name}: ${error.message}`), `"${subject}" to ${to}`);
    return { sent: false, error: error.message };
  }

  return { sent: true };
}
