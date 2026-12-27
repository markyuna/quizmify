import { createHash, randomBytes } from "node:crypto";
import bcrypt from "bcryptjs";

import PasswordResetEmail from "@/emails/PasswordResetEmail";
import { emailStrings } from "@/emails/i18n";
import type { Locale } from "@/i18n/locales";
import { prisma } from "@/lib/db";
import { sendEmail } from "@/lib/email";
import {
  PASSWORD_RESET_MAX_PER_DAY,
  PASSWORD_RESET_MAX_PER_HOUR,
  PASSWORD_RESET_RETENTION_DAYS,
  PASSWORD_RESET_TTL_MINUTES,
} from "@/lib/passwordResetConfig";
import { getSiteUrl } from "@/lib/site";

const HOUR_MS = 60 * 60 * 1000;
const DAY_MS = 24 * HOUR_MS;

function hashToken(token: string): string {
  return createHash("sha256").update(token).digest("hex");
}

/**
 * Emails a link to choose a new password, if this address has an account.
 * Run it after the response is sent: neither the answer nor the time it
 * takes may tell whether the address is registered.
 */
export async function sendPasswordReset(email: string, locale: Locale): Promise<void> {
  const user = await prisma.user.findUnique({
    where: { email },
    select: {
      id: true,
      password: true,
      accounts: { where: { provider: "google" }, select: { id: true }, take: 1 },
    },
  });
  if (!user) return;

  // Counted then written, like the chat limits: a soft cap against abuse.
  const now = Date.now();
  const recent = await prisma.passwordResetToken.findMany({
    where: { userId: user.id, createdAt: { gt: new Date(now - DAY_MS) } },
    select: { createdAt: true },
    take: PASSWORD_RESET_MAX_PER_DAY,
    orderBy: { createdAt: "desc" },
  });
  const inLastHour = recent.filter(({ createdAt }) => createdAt.getTime() > now - HOUR_MS).length;
  if (inLastHour >= PASSWORD_RESET_MAX_PER_HOUR || recent.length >= PASSWORD_RESET_MAX_PER_DAY) return;

  const googleOnly = !user.password && user.accounts.length > 0;
  const token = randomBytes(32).toString("base64url");
  const tokenHash = hashToken(token);
  await prisma.passwordResetToken.create({
    data: {
      tokenHash,
      userId: user.id,
      createdAt: new Date(now),
      expiresAt: new Date(googleOnly ? now : now + PASSWORD_RESET_TTL_MINUTES * 60 * 1000),
    },
  });

  const { sent } = await sendEmail({
    to: email,
    subject: emailStrings[locale][googleOnly ? "passwordResetGoogle" : "passwordReset"].subject,
    react: (
      <PasswordResetEmail
        locale={locale}
        // The token goes after the "#", which browsers never send: it stays
        // out of server logs, referrers and audience measurement.
        href={googleOnly ? `${getSiteUrl()}/login` : `${getSiteUrl()}/reset-password#token=${token}`}
        minutes={googleOnly ? null : PASSWORD_RESET_TTL_MINUTES}
      />
    ),
  });

  // An email that never left must not use up the player's attempts.
  if (!sent) await prisma.passwordResetToken.deleteMany({ where: { tokenHash } });
}

/** Whether a link still works. Doesn't use it up. */
export async function isPasswordResetTokenValid(token: string): Promise<boolean> {
  const row = await prisma.passwordResetToken.findUnique({
    where: { tokenHash: hashToken(token) },
    select: { expiresAt: true, usedAt: true },
  });
  return row !== null && row.usedAt === null && row.expiresAt > new Date();
}

/**
 * Sets the new password and uses up the link, along with every other one the
 * account has open. Returns the account's email, for signing in right away,
 * or null if the link doesn't work any more.
 */
export async function resetPassword(token: string, password: string): Promise<string | null> {
  // Checked first so that made-up tokens don't cost a password hash each.
  if (!(await isPasswordResetTokenValid(token))) return null;

  const tokenHash = hashToken(token);
  const passwordHash = await bcrypt.hash(password, 12);

  return prisma.$transaction(async (tx) => {
    // Raw SQL so that two requests with the same link can't both go through:
    // with relationMode = "prisma", updateMany() reads the matching ids first
    // and then updates them without checking the condition again.
    const [claimed] = await tx.$queryRaw<{ userId: string }[]>`
      UPDATE "PasswordResetToken"
      SET "usedAt" = now() AT TIME ZONE 'utc'
      WHERE "tokenHash" = ${tokenHash}
        AND "usedAt" IS NULL
        AND "expiresAt" > now() AT TIME ZONE 'utc'
      RETURNING "userId"`;
    if (!claimed) return null;

    const { userId } = claimed;
    await tx.passwordResetToken.updateMany({ where: { userId, usedAt: null }, data: { usedAt: new Date() } });
    const user = await tx.user.update({
      where: { id: userId },
      data: { password: passwordHash },
      select: { email: true },
    });
    return user.email;
  });
}

/** Deletes requests past the retention period announced to visitors. */
export async function purgeOldPasswordResets(now = new Date()): Promise<number> {
  const cutoff = new Date(now.getTime() - PASSWORD_RESET_RETENTION_DAYS * DAY_MS);
  return (await prisma.passwordResetToken.deleteMany({ where: { createdAt: { lt: cutoff } } })).count;
}
