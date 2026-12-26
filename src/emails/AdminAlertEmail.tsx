import * as React from "react";
import { Button, Heading, Text } from "@react-email/components";

import type { Locale } from "@/i18n/locales";
import EmailLayout, { BRAND_PURPLE } from "@/emails/components/EmailLayout";

/** An admin alert for whoever has no device with push turned on. */
export default function AdminAlertEmail({
  locale,
  title,
  body,
  href,
  cta,
}: {
  locale: Locale;
  title: string;
  body: string;
  href: string;
  cta: string;
}) {
  return (
    <EmailLayout previewText={body} locale={locale}>
      <Heading style={{ fontSize: 22, margin: "0 0 12px", color: "#0f172a" }}>{title}</Heading>
      <Text style={{ fontSize: 14, color: "#334155", margin: "0 0 20px" }}>{body}</Text>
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
        {cta}
      </Button>
    </EmailLayout>
  );
}
