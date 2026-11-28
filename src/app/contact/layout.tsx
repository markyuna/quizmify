import type { Metadata } from "next";
import { getTranslations } from "next-intl/server";

// A separate server-component layout purely so `metadata` can be exported --
// the page itself is "use client" (react-hook-form), and a client component
// can't export metadata directly. Same pattern as src/app/games/layout.tsx.
export async function generateMetadata(): Promise<Metadata> {
  const t = await getTranslations("PageMeta");
  return {
    title: t("contact.title"),
    alternates: { canonical: "/contact" },
  };
}

export default function ContactLayout({ children }: { children: React.ReactNode }) {
  return children;
}
