import { getTranslations } from "next-intl/server";
import { AlertCircle, ArrowRight, CheckCircle2, Flame, Plus, RotateCcw, Shuffle } from "lucide-react";

import Link from "@/components/LocaleLink";
import { cn } from "@/lib/utils";

type PlaySectionProps = {
  /** Null while today's challenge doesn't exist yet: playing it creates it. */
  daily: { topic: string; participantCount: number; score: number | null } | null;
  randomTopic: { topic: string; href: string };
  lastTopic: { topic: string; href: string } | null;
  hasMistakes: boolean;
};

const HERO_CARD = "card-lift sheen group flex min-w-0 items-center gap-3 rounded-3xl p-4 shadow-lg sm:p-5";
const GO =
  "flex h-11 w-11 shrink-0 items-center justify-center rounded-full bg-white/20 transition-transform motion-safe:group-hover:translate-x-1";

/** Every way to start playing, right below the header. */
export default async function PlaySection({ daily, randomTopic, lastTopic, hasMistakes }: PlaySectionProps) {
  const [t, tDaily] = await Promise.all([getTranslations("Dashboard"), getTranslations("DailyChallenge")]);

  const played = daily !== null && daily.score !== null;
  const quickActions = [
    { key: "random", icon: Shuffle, label: t("randomTopic"), topic: randomTopic.topic, href: randomTopic.href },
    lastTopic && {
      key: "last",
      icon: RotateCcw,
      label: t("repeatLastTopic"),
      topic: lastTopic.topic,
      href: lastTopic.href,
    },
    hasMistakes && {
      key: "mistakes",
      icon: AlertCircle,
      label: t("practiceMistakes"),
      topic: null,
      href: "/quiz/mistakes",
    },
  ].filter((action) => !!action);

  return (
    <section aria-labelledby="play-heading">
      <h2 id="play-heading" className="sr-only">
        {t("playTitle")}
      </h2>

      <div className="grid gap-3 lg:grid-cols-2">
        <Link
          href="/daily-challenge"
          className={cn(HERO_CARD, "bg-gradient-to-br from-amber-700 to-rose-600 text-white shadow-amber-500/20")}
        >
          <span className="min-w-0 flex-1">
            <span className="flex items-center gap-1.5 text-xs font-bold uppercase tracking-wide">
              <Flame className="h-4 w-4 shrink-0" aria-hidden="true" />
              {tDaily("badge")}
            </span>
            <span className="mt-1 block text-lg font-black leading-6 [overflow-wrap:anywhere]">
              {daily?.topic ?? tDaily("playNow")}
            </span>
            {daily && (
              <span className="mt-1 block text-sm leading-5">
                {daily.score !== null
                  ? tDaily("viewResult", { score: daily.score })
                  : tDaily("participantCount", { count: daily.participantCount })}
              </span>
            )}
          </span>
          <span className={GO} aria-hidden="true">
            {played ? <CheckCircle2 className="h-5 w-5" /> : <ArrowRight className="h-5 w-5" />}
          </span>
        </Link>

        <Link
          href="/quiz"
          className={cn(HERO_CARD, "bg-gradient-to-br from-violet-600 to-fuchsia-600 text-white shadow-violet-500/20")}
        >
          <span className="min-w-0 flex-1">
            <span className="block text-lg font-black leading-6">{t("newQuiz")}</span>
            <span className="mt-1 block text-pretty text-sm leading-5">{t("newQuizDesc")}</span>
          </span>
          <span className={GO} aria-hidden="true">
            <Plus className="h-5 w-5" />
          </span>
        </Link>
      </div>

      <ul className="mt-3 grid auto-cols-fr grid-flow-col gap-2 sm:gap-3">
        {quickActions.map(({ key, icon: Icon, label, topic, href }) => (
          <li key={key} className="min-w-0">
            <Link
              href={href}
              // Opening /quiz/mistakes creates a game, so it must never be prefetched.
              prefetch={key === "mistakes" ? false : undefined}
              className="card-lift group flex h-full flex-col items-center gap-1.5 rounded-2xl border border-slate-200/80 bg-white/80 p-3 text-center shadow-sm dark:border-white/10 dark:bg-white/5 sm:flex-row sm:gap-3 sm:text-left"
            >
              <Icon
                className="h-5 w-5 shrink-0 text-violet-600 transition-transform motion-safe:group-hover:scale-110 dark:text-violet-300"
                aria-hidden="true"
              />
              <span className="min-w-0">
                <span className="block text-balance text-xs font-bold leading-4 text-slate-900 dark:text-white sm:text-sm">
                  {label}
                </span>
                {/* No room for it in a third of a phone: the next screen shows it. */}
                {topic && (
                  <span className="mt-0.5 hidden text-xs leading-4 text-slate-600 [overflow-wrap:anywhere] dark:text-slate-300 sm:block">
                    {topic}
                  </span>
                )}
              </span>
            </Link>
          </li>
        ))}
      </ul>
    </section>
  );
}
