import type { Metadata } from "next";
import { getTranslations } from "next-intl/server";

import PersonalityTestCard from "@/components/games/PersonalityTestCard";
import { getAuthSession } from "@/lib/nextauth";
import { localizedAlternates } from "@/i18n/alternates";

// Page titles/descriptions live under `PageMeta` in messages/{fr,es,en}.json,
// like every other page. The root layout's "%s | Quizmify" template appends
// the suffix itself.
export async function generateMetadata(): Promise<Metadata> {
  const t = await getTranslations("PageMeta");
  return {
    title: t("quelAnimal.title"),
    alternates: await localizedAlternates("/quel-animal-es-tu"),
  };
}

export default async function QuelAnimalEsTuPage() {
  const session = await getAuthSession();
  const isAuthenticated = !!session?.user;
  const t = await getTranslations("PersonalityTests.quelAnimalEsTu");

  return (
    <div className="mx-auto w-full max-w-lg px-4 py-6 sm:py-8">
      <h1 className="mb-6 text-center text-2xl font-black text-slate-900 dark:text-white sm:text-3xl">
        {t("pageTitle")}
      </h1>

      <div className="rounded-2xl border border-slate-200/80 bg-white/80 p-6 backdrop-blur-xl dark:border-white/10 dark:bg-white/5">
        <PersonalityTestCard isAuthenticated={isAuthenticated} />
      </div>
    </div>
  );
}
