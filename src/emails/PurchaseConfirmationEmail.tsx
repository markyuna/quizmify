import * as React from "react";
import { Button, Heading, Hr, Link, Text } from "@react-email/components";

import type { Locale } from "@/i18n/locales";
import { PUBLIC_CONTACT_EMAIL, PUBLIC_CONTACT_PHONE, PUBLISHER_IDENTITY } from "@/content/legal/publisher";
import { emailStrings } from "@/emails/i18n";
import EmailLayout, { BRAND_PURPLE } from "@/emails/components/EmailLayout";

type PurchaseConfirmationEmailProps = {
  locale: Locale;
  /** Neurons in the pack, or null for Pro. */
  neurons: number | null;
  /** Already formatted for the locale. */
  price: string;
  date: string;
  /** How long a pack can be returned. */
  refundDays: number;
  href: string;
  termsHref: string;
  /** Where a pack can be returned. Null for Pro. */
  returnHref: string | null;
};

const TEXT = { fontSize: 15, lineHeight: "24px", color: "#334155", margin: "0 0 12px" };
const SMALL = { fontSize: 13, lineHeight: "20px", color: "#475569", margin: "0 0 8px" };

/**
 * The copy of the contract the buyer keeps, which the law requires: what they
 * bought, from whom, and what they accepted about refunds. So the conditions
 * are written out here, not just linked.
 */
export default function PurchaseConfirmationEmail({
  locale,
  neurons,
  price,
  date,
  refundDays,
  href,
  termsHref,
  returnHref,
}: PurchaseConfirmationEmailProps) {
  const t = emailStrings[locale].purchase;
  const intro = neurons === null ? t.proIntro : t.packIntro;

  return (
    <EmailLayout previewText={intro} locale={locale} preferencesLink={false}>
      <Heading style={{ fontSize: 22, margin: "0 0 12px", color: "#0f172a" }}>{t.heading}</Heading>
      <Text style={TEXT}>{intro}</Text>
      <Text style={TEXT}>
        <strong>{neurons === null ? t.proName : t.packName(neurons)}</strong>
        <br />
        {t.total}: {price}
        <br />
        {t.date}: {date}
      </Text>
      <Button
        href={href}
        style={{
          backgroundColor: BRAND_PURPLE,
          borderRadius: 12,
          color: "#ffffff",
          fontSize: 15,
          fontWeight: 700,
          padding: "12px 24px",
          textDecoration: "none",
        }}
      >
        {t.cta}
      </Button>

      <Hr style={{ borderColor: "#e2e8f0", margin: "24px 0 16px" }} />
      <Text style={{ ...SMALL, fontWeight: 700, color: "#0f172a" }}>{t.refundTitle}</Text>
      <Text style={SMALL}>{neurons === null ? t.proRefund : t.packRefund(refundDays)}</Text>
      <Text style={SMALL}>{t.howToRefund(PUBLIC_CONTACT_EMAIL)}</Text>
      {returnHref && (
        <Text style={SMALL}>
          <Link href={returnHref} style={{ color: BRAND_PURPLE, textDecoration: "underline" }}>
            {t.packOnline}
          </Link>
        </Text>
      )}
      <Text style={SMALL}>
        <Link href={termsHref} style={{ color: BRAND_PURPLE, textDecoration: "underline" }}>
          {t.terms}
        </Link>
      </Text>
      <Text style={{ ...SMALL, margin: "16px 0 0" }}>
        {t.seller}: {PUBLISHER_IDENTITY}, {PUBLIC_CONTACT_PHONE}
      </Text>
    </EmailLayout>
  );
}
