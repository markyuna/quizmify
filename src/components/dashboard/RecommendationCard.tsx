import Link from "next/link";
import { ArrowRight, Lightbulb } from "lucide-react";
import { getTranslations } from "next-intl/server";

import DashboardCard from "@/components/dashboard/DashboardCard";
import { loadSection } from "@/components/dashboard/loadSection";
import { getRequestLocale } from "@/i18n/get-locale";
import { getOrGenerateTopicRecommendation } from "@/lib/recommendations";

/** May wait for OpenAI, so it always goes inside its own <Suspense>. */
export default async function RecommendationCard({ userId }: { userId: string }) {
  const t = await getTranslations("Recommendation");
  const locale = await getRequestLocale();
  const recommendation = await loadSection("recommendation", () => getOrGenerateTopicRecommendation(userId, locale));

  if (!recommendation) return null;

  return (
    <DashboardCard icon={Lightbulb} iconClassName="text-amber-500" title={t("badge")}>
      <p className="text-pretty text-sm leading-5 text-slate-700 [overflow-wrap:anywhere] dark:text-slate-200">
        {recommendation.message}
      </p>
      <Link
        href={`/quiz?topic=${encodeURIComponent(recommendation.topic)}`}
        className="card-lift sheen group mt-3 inline-flex max-w-full items-center gap-2 rounded-2xl bg-gradient-to-r from-amber-700 to-rose-600 px-4 py-2.5 text-sm font-bold leading-5 text-white shadow-md shadow-amber-500/20"
      >
        <span className="min-w-0 [overflow-wrap:anywhere]">{t("practiceTopic", { topic: recommendation.topic })}</span>
        <ArrowRight
          className="h-4 w-4 shrink-0 transition-transform motion-safe:group-hover:translate-x-1"
          aria-hidden="true"
        />
      </Link>
    </DashboardCard>
  );
}
