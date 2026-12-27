import type { Metadata } from "next";
import { getTranslations } from "next-intl/server";
import { Mail } from "lucide-react";

import PlayerPageHeader from "@/components/PlayerPageHeader";
import ContactForm from "@/components/contact/ContactForm";
import { localizedAlternates } from "@/i18n/alternates";
import { getAuthSession } from "@/lib/nextauth";
import { isContactTopic } from "@/schemas/form/contact";

export async function generateMetadata(): Promise<Metadata> {
  const t = await getTranslations("PageMeta");
  return {
    title: t("contact.title"),
    description: t("contact.description"),
    alternates: await localizedAlternates("/contact"),
  };
}

type ContactPageProps = {
  /** `topic` picks what the message is about, for links from other pages. */
  searchParams: Promise<{ topic?: string | string[] }>;
};

export default async function ContactPage({ searchParams }: ContactPageProps) {
  const [t, session, { topic }] = await Promise.all([getTranslations("ContactPage"), getAuthSession(), searchParams]);

  return (
    <div className="mx-auto w-full max-w-2xl space-y-5">
      <PlayerPageHeader
        icon={Mail}
        iconClassName="bg-violet-100 text-violet-700 dark:bg-violet-500/15 dark:text-violet-300"
        title={t("title")}
        subtitle={t("subtitle")}
      />
      <ContactForm
        name={session?.user?.name ?? ""}
        email={session?.user?.email ?? ""}
        topic={isContactTopic(topic) ? topic : "question"}
      />
    </div>
  );
}
