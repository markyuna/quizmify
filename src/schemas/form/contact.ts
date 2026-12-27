import { z } from "zod";

/** What a message is about. A new one needs its texts in `ContactPage.topics` and `ContactPage.hints`. */
export const CONTACT_TOPICS = ["question", "payment", "bug", "account", "idea"] as const;
export type ContactTopic = (typeof CONTACT_TOPICS)[number];

export function isContactTopic(value: unknown): value is ContactTopic {
  return typeof value === "string" && (CONTACT_TOPICS as readonly string[]).includes(value);
}

export const CONTACT_MESSAGE_MAX_LENGTH = 2000;

// Error messages are keys: of `Auth.errors` for the name and the email (the
// form shows them with AuthField), of `ContactPage.errors` for the message.
export const contactSchema = z.object({
  name: z.string().trim().min(1, "nameRequired").max(100, "nameTooLong"),
  email: z.string().trim().toLowerCase().email("emailInvalid").max(255, "emailTooLong"),
  topic: z.enum(CONTACT_TOPICS),
  message: z.string().trim().min(10, "messageTooShort").max(CONTACT_MESSAGE_MAX_LENGTH, "messageTooLong"),
});

export type ContactInput = z.infer<typeof contactSchema>;

/**
 * What the form sends: its fields plus a hidden one that only a bot fills in.
 * It isn't part of the form's own validation, because an error there would be
 * about a field nobody can see.
 */
export const contactRequestSchema = contactSchema.extend({ trap: z.string().max(1000).optional() });

/** Why a message didn't go out, as answered by /api/contact. Keys of `ContactPage.errors`. */
export type ContactError = "invalid" | "blocked" | "tooMany" | "failed";
