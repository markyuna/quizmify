import Image from "next/image";
import Link from "next/link";
import { getTranslations } from "next-intl/server";
import { Compass } from "lucide-react";

import { getLatestTopics, getTopicCategorySlugs } from "@/lib/topics";
import { getTopicAccent } from "@/lib/topicImages";
import { getCategoryBySlug } from "@/lib/categories";
import { getRequestLocale } from "@/i18n/get-locale";
import SectionHeading from "@/components/home/SectionHeading";
import Reveal from "@/components/Reveal";

/**
 * A plain Server Component: fetches the latest-topics list directly
 * (rather than round-tripping through GET /api/topics/popular, which serves
 * a different, usage-ranked list for other callers) so the cards are
 * present in the initial HTML. This route is already dynamically rendered
 * per-request -- HomePage calls getAuthSession(), which reads cookies() and
 * opts the whole tree out of static rendering -- so a freshly created topic
 * shows up on the very next load with no extra cache-invalidation plumbing
 * needed. Renders nothing when the Supabase cache has no active topics yet
 * for this language -- there's no empty-state copy to show for a "recent
 * topics" shelf with zero topics.
 */
export default async function TopicCarousel() {
  const t = await getTranslations("TopicCarousel");
  const locale = await getRequestLocale();

  const topics = await getLatestTopics(locale);

  if (topics.length === 0) return null;

  const categorySlugByTopic = await getTopicCategorySlugs(topics, locale);

  return (
    <section aria-labelledby="topic-carousel-heading">
      <Reveal>
        <SectionHeading
          id="topic-carousel-heading"
          icon={Compass}
          iconClassName="text-cyan-600 dark:text-cyan-400"
          title={t("title")}
          subtitle={t("subtitle")}
        />
      </Reveal>

      <Reveal
        stagger
        className="no-scrollbar -mx-4 flex snap-x scroll-px-4 gap-3 overflow-x-auto px-4 pb-3 pt-1 sm:-mx-6 sm:scroll-px-6 sm:px-6 md:mx-0 md:grid md:grid-cols-2 md:overflow-visible md:p-0 lg:grid-cols-3"
      >
        {topics.map((topic) => {
          const accent = getTopicAccent(topic);
          const categorySlug = categorySlugByTopic.get(topic);
          const category = categorySlug ? getCategoryBySlug(categorySlug) : undefined;

          return (
            <div key={topic} className="w-64 max-w-[78%] shrink-0 snap-start md:w-auto md:max-w-none">
              <Link
                href={`/quiz?topic=${encodeURIComponent(topic)}`}
                className="card-lift sheen group isolate flex h-full items-center gap-3 rounded-2xl border border-slate-200/80 bg-white/80 p-3.5 shadow-sm backdrop-blur-xl dark:border-white/10 dark:bg-white/5"
              >
                <div className="absolute inset-0 -z-10">
                  {category?.heroImage ? (
                    <Image
                      src={category.heroImage}
                      alt=""
                      fill
                      className="object-cover opacity-20 dark:opacity-25"
                      sizes="(min-width: 1024px) 33vw, (min-width: 768px) 50vw, 256px"
                    />
                  ) : (
                    <div className={`absolute inset-0 bg-gradient-to-br ${accent} opacity-20 dark:opacity-25`} />
                  )}
                </div>

                <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-2xl bg-gradient-to-br from-violet-600 via-fuchsia-500 to-cyan-500 text-white shadow-lg transition-transform duration-300 motion-safe:group-hover:rotate-12 motion-safe:group-hover:scale-110">
                  <Compass className="h-5 w-5" aria-hidden="true" />
                </div>

                <div className="min-w-0 flex-1">
                  <h3 className="line-clamp-3 text-sm font-semibold leading-5 text-slate-900 [overflow-wrap:anywhere] dark:text-white md:text-base">
                    {topic}
                  </h3>
                  <p className="mt-0.5 text-xs leading-4 text-slate-600 dark:text-slate-300">{t("cardDescription")}</p>
                </div>
              </Link>
            </div>
          );
        })}
      </Reveal>
    </section>
  );
}
