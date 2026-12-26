import Link from "next/link";
import { getTranslations } from "next-intl/server";
import { Flame } from "lucide-react";

import { loadSection } from "@/components/dashboard/loadSection";
import SectionHeading from "@/components/home/SectionHeading";
import { getRequestLocale } from "@/i18n/get-locale";
import { prisma } from "@/lib/db";
import { PEINTRE_CHALLENGE_SLUG } from "@/lib/peintre/config";
import { MISTAKES_TOPIC } from "@/lib/share";

const TOPICS_SHOWN = 8;

/** The most played topics in the visitor's language, most popular first. */
export default async function HotTopics() {
  const t = await getTranslations("HotTopicsCard");
  const language = await getRequestLocale();

  const rows = await loadSection("hot topics", () =>
    prisma.game.groupBy({
      by: ["topic"],
      where: {
        topic: { notIn: ["", MISTAKES_TOPIC] },
        language,
        // Painter challenges aren't a topic to generate a quiz about.
        OR: [{ categorySlug: null }, { categorySlug: { not: PEINTRE_CHALLENGE_SLUG } }],
      },
      _count: { topic: true },
      orderBy: { _count: { topic: "desc" } },
      // Spares, because the same topic can be in twice with another casing.
      take: TOPICS_SHOWN * 2,
    })
  );
  const topics = new Map<string, string>();
  for (const { topic } of rows ?? []) {
    const key = topic.trim().toLowerCase();
    if (key && !topics.has(key)) topics.set(key, topic);
  }
  if (topics.size === 0) return null;

  return (
    <section aria-labelledby="hot-topics-heading">
      <SectionHeading id="hot-topics-heading" icon={Flame} iconClassName="text-fuchsia-500 dark:text-fuchsia-400" title={t("hotTopics")} />
      <ol className="flex flex-wrap gap-2">
        {[...topics.values()].slice(0, TOPICS_SHOWN).map((topic, index) => (
          <li key={topic} className="max-w-full">
            <Link
              href={`/quiz?topic=${encodeURIComponent(topic)}`}
              className="card-lift inline-flex max-w-full items-center gap-2 rounded-2xl border border-slate-200 bg-white/80 px-3 py-2 text-sm font-semibold leading-5 text-slate-800 dark:border-white/10 dark:bg-white/5 dark:text-slate-100"
            >
              <span className="text-xs font-black tabular-nums text-fuchsia-600 dark:text-fuchsia-300">{index + 1}</span>
              <span className="min-w-0 [overflow-wrap:anywhere]">{topic}</span>
            </Link>
          </li>
        ))}
      </ol>
    </section>
  );
}
