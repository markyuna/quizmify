import type { Metadata } from "next";
import { getTranslations } from "next-intl/server";
import { Suspense } from "react";

import { getAuthSession } from "@/lib/nextauth";
import { prisma } from "@/lib/db";
import HeroSection from "@/components/HeroSection";
import CategoriesSection from "@/components/CategoriesSection";
import CommunitySection from "@/components/home/CommunitySection";
import TopicCarousel from "@/components/games/TopicCarousel";
import GameCarousel from "@/components/games/GameCarousel";
import FeatureCards from "@/components/FeatureCards";
import WhyQuizmifySection from "@/components/WhyQuizmifySection";
import FinalCtaSection from "@/components/FinalCtaSection";
import { getPopularTopics } from "@/lib/topics";
import { getRequestLocale } from "@/i18n/get-locale";

export async function generateMetadata(): Promise<Metadata> {
  const t = await getTranslations("PageMeta");
  return {
    title: t("home.title"),
    alternates: { canonical: "/" },
  };
}

export default async function HomePage() {
  const session = await getAuthSession();
  const isAuthenticated = !!session?.user;
  const locale = await getRequestLocale();

  // Guests always read as hasMascot: false -- there's no User row to check
  // yet, and the guest->account claim (claimPersonalityTestAttempts) only
  // resolves this after they actually sign up, never before.
  let hasMascot = false;
  if (session?.user?.id) {
    const user = await prisma.user.findUnique({
      where: { id: session.user.id },
      select: { personalityAnimal: true },
    });
    hasMascot = !!user?.personalityAnimal;
  }

  // getPopularTopics() throws on a Supabase read error -- caught here so a
  // decorative Hero placeholder can never take the whole homepage down with
  // it (same defensive stance as GET /api/topics/popular).
  let popularTopics: string[] = [];
  try {
    popularTopics = (await getPopularTopics(locale)).slice(0, 3);
  } catch (error) {
    console.error("Failed to fetch popular topics for Hero placeholder:", error);
  }

  return (
    <main className="relative min-h-screen overflow-hidden bg-gradient-to-br from-slate-50 via-white to-cyan-50 dark:from-slate-950 dark:via-slate-900 dark:to-cyan-950">
      <HeroSection isAuthenticated={isAuthenticated} popularTopics={popularTopics} />
      {/* Streamed behind Suspense so a slow stats/friends read never holds
          back the rest of the page; the fallback reserves roughly the same
          height to avoid a layout shift when it resolves. */}
      <Suspense fallback={<CommunitySectionSkeleton />}>
        <CommunitySection userId={session?.user?.id ?? null} />
      </Suspense>
      <CategoriesSection />
      <TopicCarousel />
      <GameCarousel />
      <FeatureCards />
      <WhyQuizmifySection />
      <FinalCtaSection hasMascot={hasMascot} />
    </main>
  );
}

function CommunitySectionSkeleton() {
  return (
    <div className="px-4 pt-8 md:px-8" aria-hidden="true">
      <div className="mx-auto h-40 max-w-7xl animate-pulse rounded-3xl border border-slate-200/80 bg-white/60 dark:border-white/10 dark:bg-white/5 motion-reduce:animate-none" />
    </div>
  );
}
