import * as React from "react";
import { Button, Heading, Text } from "@react-email/components";

import type { Locale } from "@/i18n/locales";
import { emailStrings } from "@/emails/i18n";
import EmailLayout, { BRAND_PURPLE } from "@/emails/components/EmailLayout";

type PasswordResetEmailProps = {
  locale: Locale;
  /** The reset link, or the login page for an account that only uses Google. */
  href: string;
  /** How long the link works. Null for a Google account: no link to expire. */
  minutes: number | null;
};

export default function PasswordResetEmail({ locale, href, minutes }: PasswordResetEmailProps) {
  const t = minutes === null ? emailStrings[locale].passwordResetGoogle : emailStrings[locale].passwordReset;
  const body = typeof t.body === "string" ? t.body : t.body(minutes ?? 0);

  return (
    <EmailLayout previewText={body} locale={locale} preferencesLink={false}>
      <Heading style={{ fontSize: 22, margin: "0 0 12px", color: "#0f172a" }}>{t.heading}</Heading>
      <Text style={{ fontSize: 15, lineHeight: "24px", color: "#334155" }}>{body}</Text>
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
          marginTop: 8,
        }}
      >
        {t.cta}
      </Button>
      <Text style={{ fontSize: 13, lineHeight: "20px", color: "#64748b", margin: "20px 0 0" }}>{t.ignore}</Text>
    </EmailLayout>
  );
}
