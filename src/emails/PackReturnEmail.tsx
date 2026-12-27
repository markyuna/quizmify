import * as React from "react";
import { Heading, Text } from "@react-email/components";

import type { Locale } from "@/i18n/locales";
import { PUBLIC_CONTACT_PHONE, PUBLISHER_IDENTITY } from "@/content/legal/publisher";
import { emailStrings } from "@/emails/i18n";
import EmailLayout from "@/emails/components/EmailLayout";

const TEXT = { fontSize: 15, lineHeight: "24px", color: "#334155", margin: "0 0 12px" };

/** The receipt of a withdrawal from a pack purchase. */
export default function PackReturnEmail({
  locale,
  neurons,
  price,
  date,
}: {
  locale: Locale;
  neurons: number;
  /** Already formatted for the locale. */
  price: string;
  /** Date and time of the request. */
  date: string;
}) {
  const t = emailStrings[locale].packReturn;
  const purchase = emailStrings[locale].purchase;

  return (
    <EmailLayout previewText={t.intro} locale={locale} preferencesLink={false}>
      <Heading style={{ fontSize: 22, margin: "0 0 12px", color: "#0f172a" }}>{t.heading}</Heading>
      <Text style={TEXT}>{t.intro}</Text>
      <Text style={TEXT}>
        <strong>{purchase.packName(neurons)}</strong>
        <br />
        {t.amount}: {price}
        <br />
        {t.received}: {date}
      </Text>
      <Text style={TEXT}>{t.body}</Text>
      <Text style={{ fontSize: 13, lineHeight: "20px", color: "#475569", margin: "16px 0 0" }}>
        {purchase.seller}: {PUBLISHER_IDENTITY}, {PUBLIC_CONTACT_PHONE}
      </Text>
    </EmailLayout>
  );
}
