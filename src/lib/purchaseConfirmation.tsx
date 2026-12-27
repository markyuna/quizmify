import type Stripe from "stripe";

import { emailStrings } from "@/emails/i18n";
import PurchaseConfirmationEmail from "@/emails/PurchaseConfirmationEmail";
import { PUBLIC_CONTACT_EMAIL } from "@/content/legal/publisher";
import { localizePath } from "@/i18n/localized-paths";
import { isLocale } from "@/i18n/locales";
import { prisma } from "@/lib/db";
import { sendEmail } from "@/lib/email";
import { reportError } from "@/lib/errors/report";
import { NEURON_PACK_REFUND_DAYS } from "@/lib/neurons/shop";
import { getUserPreferredLocale } from "@/lib/notifications";
import { formatPrice } from "@/lib/proPrice";
import { getSiteUrl } from "@/lib/site";

/**
 * Emails the buyer what they bought and the conditions they accepted.
 * `neurons` is the size of the pack, or null for Pro. Call it once per
 * payment, after the response: a failed email must not make Stripe send the
 * payment again.
 */
export async function sendPurchaseConfirmation(
  session: Stripe.Checkout.Session,
  userId: string,
  neurons: number | null
): Promise<void> {
  try {
    const user = await prisma.user.findUnique({
      where: { id: userId },
      select: { email: true, timezone: true },
    });
    if (!user?.email) return;

    // The language they were buying in.
    const chosen = session.metadata?.locale;
    const locale = isLocale(chosen) ? chosen : await getUserPreferredLocale(userId);
    const t = emailStrings[locale].purchase;
    const site = getSiteUrl();

    await sendEmail({
      to: user.email,
      replyTo: PUBLIC_CONTACT_EMAIL,
      subject: t.subject(neurons === null ? t.proName : t.packName(neurons)),
      react: (
        <PurchaseConfirmationEmail
          locale={locale}
          neurons={neurons}
          price={formatPrice(
            { amountCents: session.amount_total ?? 0, currency: (session.currency ?? "eur").toUpperCase() },
            locale
          )}
          date={new Intl.DateTimeFormat(locale, {
            dateStyle: "long",
            timeZone: user.timezone ?? "Europe/Paris",
          }).format(new Date(session.created * 1000))}
          refundDays={NEURON_PACK_REFUND_DAYS}
          href={neurons === null ? `${site}/dashboard` : `${site}/games`}
          termsHref={`${site}${localizePath("/cgu-cgv", locale)}`}
          returnHref={neurons === null ? null : `${site}/history?tab=neurons`}
        />
      ),
    });
  } catch (error) {
    reportError("Purchase confirmation email", error);
  }
}
