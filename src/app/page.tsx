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
import WhyQuizmifySection from "@/components/WhyQuizmifySection";
import FinalCtaSection from "@/components/FinalCtaSection";
import { getPopularTopics } from "@/lib/topics";
import { localizedAlternates } from "@/i18n/alternates";
import { getRequestLocale } from "@/i18n/get-locale";

export async function generateMetadata(): Promise<Metadata> {
  const t = await getTranslations("PageMeta");
  return {
    title: t("home.title"),
    alternates: await localizedAlternates("/"),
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
    // No background nor side padding here: layout.tsx's <main> provides both,
    // and repeating them drew a visible box and doubled the mobile margins.
    <div className="space-y-10 md:space-y-14">
      <HeroSection isAuthenticated={isAuthenticated} popularTopics={popularTopics} />
      {/* Streamed behind Suspense so a slow stats/friends read never holds
          back the rest of the page; the fallback reserves roughly the same
          height to avoid a layout shift when it resolves. */}
      <Suspense fallback={<CommunitySectionSkeleton />}>
        <CommunitySection userId={session?.user?.id ?? null} />
      </Suspense>
      <GameCarousel />
      <CategoriesSection />
      <TopicCarousel />
      <WhyQuizmifySection />
      <FinalCtaSection hasMascot={hasMascot} isAuthenticated={isAuthenticated} />
    </div>
  );
}

function CommunitySectionSkeleton() {
  return (
    <div className="grid gap-4 lg:grid-cols-5" aria-hidden="true">
      {["lg:col-span-2", "lg:col-span-3"].map((span) => (
        <div
          key={span}
          className={`h-44 animate-pulse rounded-3xl border border-slate-200/80 bg-white/60 dark:border-white/10 dark:bg-white/5 motion-reduce:animate-none ${span}`}
        />
      ))}
    </div>
  );
}
