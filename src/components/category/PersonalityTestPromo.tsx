import Image from "next/image";
import { getTranslations } from "next-intl/server";

import Link from "@/components/LocaleLink";
import { Button } from "@/components/ui/button";
import { ANIMAL_KEYS, QUEL_ANIMAL_ES_TU_IMAGES } from "@/lib/personalityTests/quelAnimalEsTu.config";

/** The personality category has a test instead of topics: this takes the place of its list. */
export default async function PersonalityTestPromo() {
  const t = await getTranslations("MascotDiscoveryNudge");

  return (
    <section
      aria-labelledby="personality-test"
      className="rounded-3xl border border-slate-200/80 bg-white p-5 text-center shadow-sm dark:border-white/10 dark:bg-white/5 sm:p-8"
    >
      <ul aria-hidden="true" className="mx-auto grid max-w-3xl grid-cols-3 gap-3 sm:grid-cols-6">
        {ANIMAL_KEYS.map((animal) => (
          <li key={animal} className="relative aspect-square overflow-hidden rounded-2xl bg-slate-100 dark:bg-white/10">
            <Image src={QUEL_ANIMAL_ES_TU_IMAGES[animal]} alt="" fill className="object-cover" sizes="(min-width: 640px) 120px, 30vw" />
          </li>
        ))}
      </ul>
      <h2 id="personality-test" className="mt-5 text-balance text-xl font-black text-slate-900 dark:text-white sm:text-2xl">
        {t("title")}
      </h2>
      <p className="mt-1.5 text-pretty text-sm leading-6 text-slate-600 dark:text-slate-300 sm:text-base">
        {t("description")}
      </p>
      <Button asChild size="lg" className="mt-4">
        <Link href="/quel-animal-es-tu">{t("ctaLabel")}</Link>
      </Button>
    </section>
  );
}
