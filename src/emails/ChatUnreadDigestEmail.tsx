import * as React from "react";
import { Button, Heading, Text } from "@react-email/components";

import type { Locale } from "@/i18n/locales";
import { emailStrings } from "@/emails/i18n";
import EmailLayout, { BRAND_PURPLE } from "@/emails/components/EmailLayout";
import { chatDeepLinkPath } from "@/lib/chatLinks";

type ChatUnreadDigestEmailProps = {
  locale: Locale;
  appUrl: string;
  /** Friends with unread messages, most messages first. Never message text. */
  senders: { senderId: string; name: string | null; count: number }[];
};

/**
 * Evening digest of unread friends-chat messages (see
 * src/lib/chatNotifications.ts). Deliberately names who wrote and how many
 * messages, never what they wrote: emails get forwarded and archived.
 */
export default function ChatUnreadDigestEmail({ locale, appUrl, senders }: ChatUnreadDigestEmailProps) {
  const t = emailStrings[locale].chatUnreadDigest;
  // One friend: open that conversation. Several: open the chat list.
  const href = `${appUrl}${chatDeepLinkPath(senders.length === 1 ? senders[0].senderId : null)}`;

  return (
    <EmailLayout previewText={t.preview} locale={locale}>
      <Heading style={{ fontSize: 22, margin: "0 0 12px", color: "#0f172a" }}>{t.heading}</Heading>
      <Text style={{ fontSize: 15, lineHeight: "24px", color: "#334155" }}>{t.body}</Text>
      {senders.map((sender) => (
        <Text
          key={sender.senderId}
          style={{
            fontSize: 15,
            lineHeight: "24px",
            fontWeight: 700,
            color: BRAND_PURPLE,
            backgroundColor: "#f5f3ff",
            borderRadius: 12,
            padding: "10px 14px",
            margin: "0 0 8px",
          }}
        >
          {t.senderLine(sender.name, sender.count)}
        </Text>
      ))}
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
    </EmailLayout>
  );
}
