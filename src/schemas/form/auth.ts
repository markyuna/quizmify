import { z } from "zod";

// Messages are keys of `Auth.errors` in the catalogs, translated by the form.
const email = z.string().trim().toLowerCase().email("emailInvalid");
const newPassword = z.string().min(8, "passwordTooShort").max(72, "passwordTooLong");

export const registerSchema = z.object({
  name: z.string().trim().min(1, "nameRequired").max(100, "nameTooLong"),
  email: email.max(255, "emailTooLong"),
  password: newPassword,
});

export const loginSchema = z.object({
  email,
  password: z.string().min(1, "passwordRequired"),
});

/** /forgot-password: asks for a link. */
export const passwordResetRequestSchema = z.object({ email: email.max(255, "emailTooLong") });

/** /reset-password: the form only has the password, the token comes from the link. */
export const newPasswordSchema = z.object({ password: newPassword });
export const passwordResetTokenSchema = z.object({ token: z.string().min(1).max(200) });
export const passwordResetSchema = passwordResetTokenSchema.extend(newPasswordSchema.shape);
