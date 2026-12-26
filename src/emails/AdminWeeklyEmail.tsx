import * as React from "react";
import { Button, Column, Heading, Hr, Row, Text } from "@react-email/components";

import type { Locale } from "@/i18n/locales";
import { adminStrings } from "@/emails/adminStrings";
import EmailLayout, { BRAND_PURPLE } from "@/emails/components/EmailLayout";
import type { WeeklyMetric } from "@/lib/adminStats/weekly";

type Line = { label: string; value: number };

type AdminWeeklyEmailProps = {
  locale: Locale;
  appUrl: string;
  /** "21 dic", already localized. */
  from: string;
  to: string;
  metrics: Array<{ metric: WeeklyMetric; current: number; previous: number | null }>;
  sources: Line[];
  games: Line[];
  trafficSince: string | null;
};

const label = { fontSize: 14, color: "#334155", margin: 0 };
const value = { fontSize: 14, fontWeight: 700, color: "#0f172a", margin: 0 };
const muted = { fontSize: 13, color: "#64748b" };

function List({ title, lines, empty }: { title: string; lines: Line[]; empty: string }) {
  return (
    <>
      <Hr style={{ borderColor: "#e2e8f0", margin: "20px 0" }} />
      <Text style={{ fontSize: 13, fontWeight: 700, color: "#0f172a", margin: "0 0 10px" }}>{title}</Text>
      {lines.length === 0 ? (
        <Text style={{ ...muted, margin: 0 }}>{empty}</Text>
      ) : (
        lines.map((line) => (
          <Row key={line.label} style={{ marginBottom: 8 }}>
            <Column>
              <Text style={label}>{line.label}</Text>
            </Column>
            <Column style={{ textAlign: "right" }}>
              <Text style={value}>{line.value}</Text>
            </Column>
          </Row>
        ))
      )}
    </>
  );
}

/** Monday report to the admins (src/lib/adminWeeklyReport.tsx). */
export default function AdminWeeklyEmail({
  locale,
  appUrl,
  from,
  to,
  metrics,
  sources,
  games,
  trafficSince,
}: AdminWeeklyEmailProps) {
  const t = adminStrings[locale].weekly;

  return (
    <EmailLayout previewText={t.subject(from, to)} locale={locale}>
      <Heading style={{ fontSize: 22, margin: "0 0 4px", color: "#0f172a" }}>{t.heading}</Heading>
      <Text style={{ ...muted, margin: "0 0 20px" }}>
        {from} – {to}. {t.compared}
        {trafficSince && ` ${t.trafficSince(trafficSince)}`}
      </Text>

      {metrics.map(({ metric, current, previous }) => (
        <Row key={metric} style={{ marginBottom: 8 }}>
          <Column>
            <Text style={label}>{t[metric]}</Text>
          </Column>
          <Column style={{ textAlign: "right" }}>
            <Text style={value}>
              {current} <span style={{ ...muted, fontWeight: 400 }}>({previous ?? t.noComparison})</span>
            </Text>
          </Column>
        </Row>
      ))}

      <List title={t.sources} lines={sources} empty={t.noSources} />
      <List title={t.topGames} lines={games} empty={t.noGames} />

      <Button
        href={`${appUrl}/admin`}
        style={{
          backgroundColor: BRAND_PURPLE,
          borderRadius: 12,
          color: "#ffffff",
          fontSize: 15,
          fontWeight: 700,
          padding: "12px 24px",
          textDecoration: "none",
          marginTop: 20,
        }}
      >
        {t.cta}
      </Button>
    </EmailLayout>
  );
}
