import { z } from "zod";

/** Messages are keys of `Auth.errors` in the catalogs, translated by the form. */
export const registerSchema = z.object({
  name: z.string().trim().min(1, "nameRequired").max(100, "nameTooLong"),
  email: z.string().trim().toLowerCase().email("emailInvalid").max(255, "emailTooLong"),
  password: z.string().min(8, "passwordTooShort").max(72, "passwordTooLong"),
});

export const loginSchema = z.object({
  email: z.string().trim().toLowerCase().email("emailInvalid"),
  password: z.string().min(1, "passwordRequired"),
});
