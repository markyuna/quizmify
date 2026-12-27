import { PUBLIC_CONTACT_EMAIL } from "@/content/legal/publisher";
import { emailStrings } from "@/emails/i18n";
import PackReturnEmail from "@/emails/PackReturnEmail";
import type { Locale } from "@/i18n/locales";
import { alertPackReturn } from "@/lib/adminAlerts";
import { prisma } from "@/lib/db";
import { sendEmail } from "@/lib/email";
import { reportError } from "@/lib/errors/report";
import { formatPrice } from "@/lib/proPrice";

/**
 * Tells the buyer their withdrawal was received, with its date and time (the
 * law asks for that receipt), and tells the admins. Call it once per return,
 * inside after().
 */
export async function notifyPackReturn({
  userId,
  locale,
  requestedAt,
  sent,
  neurons,
  amountCents,
  currency,
}: {
  userId: string;
  locale: Locale;
  requestedAt: Date;
  /** Whether Stripe took the refund. */
  sent: boolean;
  neurons: number;
  amountCents: number;
  currency: string;
}): Promise<void> {
  try {
    const user = await prisma.user.findUnique({
      where: { id: userId },
      select: { email: true, name: true, timezone: true },
    });
    if (!user) return;
    const price = formatPrice({ amountCents, currency }, locale);
    alertPackReturn(user.name, neurons, price, sent);
    if (!user.email) return;

    const t = emailStrings[locale].packReturn;
    await sendEmail({
      to: user.email,
      replyTo: PUBLIC_CONTACT_EMAIL,
      subject: t.subject(neurons),
      react: (
        <PackReturnEmail
          locale={locale}
          neurons={neurons}
          price={price}
          date={new Intl.DateTimeFormat(locale, {
            dateStyle: "long",
            timeStyle: "short",
            timeZone: user.timezone ?? "Europe/Paris",
          }).format(requestedAt)}
        />
      ),
    });
  } catch (error) {
    reportError("Pack return notice", error);
  }
}
