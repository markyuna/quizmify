import type { Metadata } from "next";
import { getTranslations } from "next-intl/server";
import { Gamepad2, Info, Repeat2, ShieldCheck, Sparkles, Users } from "lucide-react";

import Link from "@/components/LocaleLink";
import PlayerPageHeader from "@/components/PlayerPageHeader";
import { DASHBOARD_CARD } from "@/components/dashboard/DashboardCard";
import SectionHeading from "@/components/home/SectionHeading";
import { Button } from "@/components/ui/button";
import { localizedAlternates } from "@/i18n/alternates";
import { cn } from "@/lib/utils";

export async function generateMetadata(): Promise<Metadata> {
  const t = await getTranslations("PageMeta");
  return {
    // `absolute` skips the root layout's "%s | Quizmify" template, since this
    // title already names the brand.
    title: { absolute: t("about.title") },
    description: t("about.description"),
    alternates: await localizedAlternates("/about"),
  };
}

const FEATURES = [
  { key: "quizzes", icon: Sparkles, className: "bg-violet-100 text-violet-700 dark:bg-violet-500/15 dark:text-violet-300" },
  { key: "games", icon: Gamepad2, className: "bg-cyan-100 text-cyan-800 dark:bg-cyan-500/15 dark:text-cyan-300" },
  { key: "mistakes", icon: Repeat2, className: "bg-amber-100 text-amber-800 dark:bg-amber-500/15 dark:text-amber-300" },
  { key: "friends", icon: Users, className: "bg-emerald-100 text-emerald-700 dark:bg-emerald-500/15 dark:text-emerald-300" },
] as const;

const DATA_USES = ["questions", "progress", "suggestions", "ads"] as const;

const LINK = "font-semibold text-violet-700 underline underline-offset-2 dark:text-violet-300";

export default async function AboutPage() {
  const t = await getTranslations("About");

  return (
    <div className="mx-auto w-full max-w-3xl space-y-8">
      <div className="space-y-4">
        <PlayerPageHeader
          icon={Info}
          iconClassName="bg-violet-100 text-violet-700 dark:bg-violet-500/15 dark:text-violet-300"
          title={t("title")}
          subtitle={t("subtitle")}
        />
        <p className="text-pretty text-base leading-7 text-slate-700 dark:text-slate-200">{t("intro")}</p>
        <div className="flex flex-col gap-2 sm:flex-row">
          <Button asChild className="sheen h-auto min-h-12 whitespace-normal px-6 py-2.5 text-base font-bold">
            <Link href="/quiz">{t("createQuiz")}</Link>
          </Button>
          <Button asChild variant="outline" className="h-auto min-h-12 whitespace-normal px-6 py-2.5">
            <Link href="/games">{t("seeGames")}</Link>
          </Button>
        </div>
      </div>

      <section aria-labelledby="features">
        <SectionHeading id="features" icon={Sparkles} title={t("featuresTitle")} />
        <ul className="grid gap-3 sm:grid-cols-2">
          {FEATURES.map(({ key, icon: Icon, className }) => (
            <li key={key} className={cn("flex gap-3 p-4", DASHBOARD_CARD)}>
              <span className={cn("flex h-10 w-10 shrink-0 items-center justify-center rounded-xl", className)}>
                <Icon className="h-5 w-5" aria-hidden="true" />
              </span>
              <div className="min-w-0">
                <h3 className="text-balance text-base font-bold leading-tight text-slate-900 dark:text-white">
                  {t(`features.${key}.title`)}
                </h3>
                <p className="mt-1 text-pretty text-sm leading-5 text-slate-600 dark:text-slate-300">
                  {t(`features.${key}.text`)}
                </p>
              </div>
            </li>
          ))}
        </ul>
      </section>

      <section aria-labelledby="data">
        <SectionHeading id="data" icon={ShieldCheck} title={t("dataTitle")} />
        <div className={cn("p-4 sm:p-5", DASHBOARD_CARD)}>
          <ul className="space-y-2.5 text-[0.9375rem] leading-6 text-slate-700 dark:text-slate-200">
            {DATA_USES.map((key) => (
              <li key={key} className="flex gap-2.5">
                <span
                  className="mt-2 h-1.5 w-1.5 shrink-0 rounded-full bg-violet-500 dark:bg-violet-400"
                  aria-hidden="true"
                />
                <span className="min-w-0 text-pretty">{t(`data.${key}`)}</span>
              </li>
            ))}
          </ul>
          <p className="mt-3 text-pretty text-sm leading-6 text-slate-600 dark:text-slate-300">
            {t.rich("more", {
              privacy: (chunks) => (
                <Link href="/confidentialite" className={LINK}>
                  {chunks}
                </Link>
              ),
              legal: (chunks) => (
                <Link href="/mentions-legales" className={LINK}>
                  {chunks}
                </Link>
              ),
              contact: (chunks) => (
                <Link href="/contact" className={LINK}>
                  {chunks}
                </Link>
              ),
            })}
          </p>
        </div>
      </section>
    </div>
  );
}
