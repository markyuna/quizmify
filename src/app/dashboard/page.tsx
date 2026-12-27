import { Suspense } from "react";
import type { Metadata } from "next";
import { notFound, redirect } from "next/navigation";
import { getTranslations } from "next-intl/server";
import { Rocket, Sparkles, TrendingUp, Users } from "lucide-react";

import CertificatesCard from "@/components/dashboard/CertificatesCard";
import CommunityCards from "@/components/dashboard/CommunityCards";
import { CardSkeleton } from "@/components/dashboard/DashboardCard";
import DashboardHeader from "@/components/dashboard/DashboardHeader";
import FreeLimitCard from "@/components/dashboard/FreeLimitCard";
import GettingStarted from "@/components/dashboard/GettingStarted";
import HotTopics from "@/components/dashboard/HotTopics";
import { loadSection } from "@/components/dashboard/loadSection";
import MyChallenges from "@/components/dashboard/MyChallenges";
import PersonalityMascotCard from "@/components/dashboard/PersonalityMascotCard";
import PlaySection from "@/components/dashboard/PlaySection";
import ProgressStats from "@/components/dashboard/ProgressStats";
import ProStatusBanner from "@/components/dashboard/ProStatusBanner";
import RecentQuizzes from "@/components/dashboard/RecentQuizzes";
import RecommendationCard from "@/components/dashboard/RecommendationCard";
import TrophyCabinetCard from "@/components/dashboard/TrophyCabinetCard";
import SectionHeading from "@/components/home/SectionHeading";
import LevelUpPaywall from "@/components/dashboard/LevelUpPaywall";
import Reveal from "@/components/Reveal";
import { getRequestLocale } from "@/i18n/get-locale";
import { getAvatarSkinById } from "@/lib/avatarSkins";
import { getRandomTopic } from "@/lib/categoryTopics";
import { getTodaysChallengeSummary } from "@/lib/dailyChallenge";
import { prisma } from "@/lib/db";
import { getNeuronsProgress } from "@/lib/neurons";
import { getAuthSession } from "@/lib/nextauth";
import { isEffectivelyPro } from "@/lib/paywall";
import { formatPublicPlayerName } from "@/lib/playerName";
import { getEffectiveLevel, isLevelFrozen } from "@/lib/pro";
import { buildQuizReplayHref } from "@/lib/quizReplay";
import { MISTAKES_TOPIC } from "@/lib/share";
import { getEffectiveStreak, getProtectionsRemaining } from "@/lib/streak";
import { FREE_XP_CAP } from "@/lib/stripe";
import { getLevelProgress } from "@/lib/xp";

export async function generateMetadata(): Promise<Metadata> {
  const t = await getTranslations("PageMeta");
  return {
    title: t("dashboard.title"),
    description: t("dashboard.description"),
  };
}

function pickRandom<T>(items: T[]): T {
  return items[Math.floor(Math.random() * items.length)];
}

export default async function DashboardPage() {
  const session = await getAuthSession();
  if (!session?.user?.id) {
    redirect("/login");
  }
  const userId = session.user.id;

  const [t, tQuiz, locale] = await Promise.all([
    getTranslations("Dashboard"),
    getTranslations("QuizCreation"),
    getRequestLocale(),
  ]);

  // Only what the header and the play buttons need, all quick reads of this
  // user's own rows. Everything else streams in below, block by block.
  const [user, totals, gamesCreated, lastGame, mistakesCount, neuronsProgress, daily] = await Promise.all([
    prisma.user.findUnique({
      where: { id: userId },
      select: {
        xp: true,
        name: true,
        subscriptionStatus: true,
        premiumUntil: true,
        freeTrialUsedAt: true,
        neuronsBalance: true,
        selectedSkinId: true,
        personalityAnimal: true,
        currentStreak: true,
        lastQuizDate: true,
        streakProtectionsUsed: true,
        streakProtectionMonth: true,
      },
    }),
    prisma.attempt.aggregate({
      where: { userId },
      _count: { _all: true },
      _sum: { correctAnswers: true, totalQuestions: true, timeSpent: true },
      _avg: { score: true },
      _max: { score: true },
    }),
    prisma.game.count({ where: { userId } }),
    prisma.game.findFirst({
      where: { userId, topic: { notIn: ["", MISTAKES_TOPIC] } },
      orderBy: { timeStarted: "desc" },
      select: {
        topic: true,
        categorySlug: true,
        difficulty: true,
        plannedQuestionCount: true,
        _count: { select: { questions: true } },
      },
    }),
    prisma.userQuestionProgress.count({ where: { userId, needsReview: true } }),
    getNeuronsProgress(prisma, userId),
    loadSection("daily challenge", () => getTodaysChallengeSummary(locale, userId)),
  ]);
  // A session outliving its account. Not /login, which would send it back here.
  if (!user) notFound();

  const isPro = isEffectivelyPro(user);
  // Mirrors isUserAtFreeLimit's threshold: free-tier xp is permanently
  // clamped to FREE_XP_CAP - 1 by /api/quiz/submit, so that's the real cap.
  const isAtFreeLimit = !isPro && user.xp >= FREE_XP_CAP - 1;
  // A user whose Pro lapsed keeps their real level in `xp` but displays at
  // the cap, so their progress bar is pinned to it too. ProStatusBanner is
  // what tells them the real level is still saved.
  const levelProgress = isLevelFrozen(user) ? { xpToNextLevel: 0, progressPercent: 100 } : getLevelProgress(user.xp);
  const streak = getEffectiveStreak(user);

  const attempts = totals._count._all;
  const isNewPlayer = attempts === 0;

  // Same length and difficulty as the last game, on another topic.
  const suggestion = await loadSection("random topic", () => getRandomTopic(locale, lastGame?.topic));
  const random = suggestion ?? { topic: pickRandom(tQuiz.raw("topicFallbacks") as string[]), categorySlug: null };
  const randomHref = lastGame
    ? buildQuizReplayHref({ ...lastGame, ...random }, lastGame._count.questions)
    : `/quiz?${new URLSearchParams({ topic: random.topic, ...(random.categorySlug && { category: random.categorySlug }) })}`;

  return (
    <div className="space-y-6 sm:space-y-8">
      {/* Level 3 paywall modal for Free users */}
      {!isPro && (
        <Suspense fallback={null}>
          <LevelUpPaywall userXp={user.xp} />
        </Suspense>
      )}

      <div className="space-y-3">
        <ProStatusBanner user={user} />
        <DashboardHeader
          firstName={formatPublicPlayerName(user.name)?.split(" ")[0] ?? null}
          isPro={isPro}
          // Only applied while Pro: the choice itself survives a lapse.
          skin={isPro ? getAvatarSkinById(user.selectedSkinId) : null}
          xp={user.xp}
          // Derived from xp + Pro status rather than the stored `level`, so an
          // upgrade restores the real level without waiting for the next quiz.
          level={getEffectiveLevel(user)}
          levelProgress={levelProgress}
          atFreeCap={isAtFreeLimit}
          streak={streak}
          streakProtections={isPro ? getProtectionsRemaining(user) : null}
          neurons={user.neuronsBalance}
          neuronsProgress={neuronsProgress}
        />
        <PlaySection
          daily={daily}
          randomTopic={{ topic: random.topic, href: randomHref }}
          lastTopic={
            lastGame && { topic: lastGame.topic, href: buildQuizReplayHref(lastGame, lastGame._count.questions) }
          }
          hasMistakes={mistakesCount > 0}
        />
      </div>

      {isNewPlayer && (
        <section aria-labelledby="start-heading">
          <SectionHeading id="start-heading" icon={Rocket} title={t("startTitle")} />
          <GettingStarted hasMascot={user.personalityAnimal !== null} />
        </section>
      )}

      {/* No skeleton: most players have none, and the block then hides itself. */}
      <Suspense fallback={null}>
        <MyChallenges userId={userId} />
      </Suspense>

      {/* A new player without a mascot is already sent to the test above. */}
      {(!isNewPlayer || user.personalityAnimal !== null) && (
        <section aria-labelledby="for-you-heading">
          <SectionHeading id="for-you-heading" icon={Sparkles} title={t("forYouTitle")} />
          <div className="grid items-start gap-3 lg:grid-cols-2 lg:[&>:only-child]:col-span-2">
            <Suspense fallback={<CardSkeleton className="h-36" />}>
              <PersonalityMascotCard userId={userId} animal={user.personalityAnimal} />
            </Suspense>
            {!isNewPlayer && (
              <Suspense fallback={<CardSkeleton className="h-36" />}>
                <RecommendationCard userId={userId} />
              </Suspense>
            )}
          </div>
        </section>
      )}

      {!isNewPlayer && (
        <section aria-labelledby="progress-heading">
          <SectionHeading id="progress-heading" icon={TrendingUp} title={t("progressTitle")} />
          <Reveal className="space-y-3">
            <ProgressStats
              attempts={attempts}
              gamesCreated={gamesCreated}
              correct={totals._sum.correctAnswers ?? 0}
              answered={totals._sum.totalQuestions ?? 0}
              averageScore={Math.round(totals._avg.score ?? 0)}
              bestScore={totals._max.score ?? 0}
              secondsPlayed={totals._sum.timeSpent ?? 0}
            />
            <div className="grid items-start gap-3 lg:grid-cols-2">
              <Suspense fallback={<CardSkeleton className="h-64" />}>
                <RecentQuizzes userId={userId} />
              </Suspense>
              <div className="grid min-w-0 gap-3">
                <Suspense fallback={<CardSkeleton className="h-28" />}>
                  <TrophyCabinetCard userId={userId} />
                </Suspense>
                <Suspense fallback={<CardSkeleton className="h-28" />}>
                  <CertificatesCard userId={userId} isPro={isPro} />
                </Suspense>
              </div>
            </div>
          </Reveal>
        </section>
      )}

      <section aria-labelledby="community-heading">
        <SectionHeading id="community-heading" icon={Users} title={t("communityTitle")} />
        <Suspense
          fallback={
            <div className="grid gap-2 sm:gap-3 md:grid-cols-3">
              <CardSkeleton className="h-16" />
              <CardSkeleton className="h-16" />
              <CardSkeleton className="h-16" />
            </div>
          }
        >
          <CommunityCards userId={userId} />
        </Suspense>
      </section>

      <Suspense fallback={<CardSkeleton className="h-40" />}>
        <HotTopics />
      </Suspense>

      {isAtFreeLimit && (
        <FreeLimitCard
          context={{
            quizzesPlayed: attempts,
            currentStreak: streak,
            usedFreeTrial: user.freeTrialUsedAt !== null,
            usedStreakProtection: user.streakProtectionsUsed > 0,
          }}
        />
      )}
    </div>
  );
}
