"use client";

import * as React from "react";

import { DEFAULT_LOCALE, isLocale, LOCALE_COOKIE, type Locale } from "@/i18n/locales";
import { reportBrowserError } from "@/lib/errors/reportBrowser";

// This page replaces the root layout when the layout itself fails, so there
// are no message catalogs, theme or stylesheet to rely on.
const TEXT: Record<Locale, { title: string; body: string; retry: string }> = {
  fr: {
    title: "Quelque chose s'est mal passé",
    body: "Quizmify n'a pas pu s'afficher. Réessayez dans un instant.",
    retry: "Réessayer",
  },
  es: {
    title: "Algo salió mal",
    body: "No pudimos mostrar Quizmify. Probá de nuevo en un momento.",
    retry: "Reintentar",
  },
  en: {
    title: "Something went wrong",
    body: "Quizmify couldn't be displayed. Try again in a moment.",
    retry: "Try again",
  },
};

function readLocale(): Locale {
  const cookie = document.cookie.match(new RegExp(`(?:^|; )${LOCALE_COOKIE}=([^;]*)`))?.[1];
  const candidates = [cookie, navigator.language.split("-")[0]];
  return candidates.find(isLocale) ?? DEFAULT_LOCALE;
}

const noSubscription = () => () => {};

export default function GlobalError({ error, retry }: { error: Error & { digest?: string }; retry: () => void }) {
  const locale = React.useSyncExternalStore(noSubscription, readLocale, () => DEFAULT_LOCALE);
  const text = TEXT[locale];

  React.useEffect(() => reportBrowserError(error), [error]);

  return (
    <html lang={locale}>
      <body
        style={{
          margin: 0,
          minHeight: "100vh",
          display: "flex",
          alignItems: "center",
          justifyContent: "center",
          background: "#0b0b12",
          color: "#ffffff",
          fontFamily: "system-ui, sans-serif",
          textAlign: "center",
        }}
      >
        <title>{`${text.title} | Quizmify`}</title>
        <main role="alert" style={{ maxWidth: 420, padding: 24 }}>
          <h1 style={{ fontSize: 24, margin: "0 0 8px" }}>{text.title}</h1>
          <p style={{ fontSize: 15, margin: "0 0 24px", color: "#cbd5e1" }}>{text.body}</p>
          <button
            type="button"
            onClick={() => retry()}
            style={{
              border: 0,
              borderRadius: 12,
              padding: "12px 24px",
              background: "#7c3aed",
              color: "#ffffff",
              fontSize: 15,
              fontWeight: 700,
              cursor: "pointer",
            }}
          >
            {text.retry}
          </button>
        </main>
      </body>
    </html>
  );
}
