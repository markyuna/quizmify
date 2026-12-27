import type { Metadata } from "next";
import { getTranslations } from "next-intl/server";
import QuizCreation from "@/components/QuizCreation";
import { getAuthSession } from "@/lib/nextauth";
import { isUserAtFreeLimit, isUserPro } from "@/lib/paywall";
import { getCategoryBySlug } from "@/lib/categories";
import { quizCreationSchema } from "@/schemas/form/quiz";
import { getRequestLocale } from "@/i18n/get-locale";
import { reportError } from "@/lib/errors/report";
import { getPopularTopics } from "@/lib/topics";
import { redirect } from "next/navigation";

export const dynamic = "force-dynamic";

const MAX_TOPIC_SUGGESTIONS = 6;
// Longer ones don't fit as a one-line chip on a phone.
const MAX_SUGGESTION_LENGTH = 32;

/** Never rejects: without suggestions the form shows its own defaults. */
async function getTopicSuggestions(): Promise<string[]> {
  try {
    const topics = await getPopularTopics(await getRequestLocale());
    return topics.filter((topic) => topic.length <= MAX_SUGGESTION_LENGTH).slice(0, MAX_TOPIC_SUGGESTIONS);
  } catch (error) {
    reportError("QuizPage topic suggestions", error);
    return [];
  }
}

export async function generateMetadata(): Promise<Metadata> {
  const t = await getTranslations("PageMeta");
  return {
    title: t("createQuiz.title"),
  };
}

type QuizPageProps = {
  searchParams: Promise<{
    topic?: string;
    category?: string;
    // Set by the result screen's "Rejouer" link (buildQuizReplayHref) so a
    // replay keeps the previous game's settings.
    difficulty?: string;
    amount?: string;
    // "party" when the replayed game was played in party mode.
    mode?: string;
  }>;
};

export default async function QuizPage({ searchParams }: QuizPageProps) {
  const session = await getAuthSession();

  // Only real users are subject to the free-tier level cap -- a guest's
  // single quiz is bounded separately in POST /api/game (one quiz per
  // guestId, capped question count), not by this check.
  const userId = session?.user?.id;
  const [atFreeLimit, isPro] = userId
    ? await Promise.all([isUserAtFreeLimit(userId), isUserPro(userId)])
    : [false, false];
  if (atFreeLimit) {
    redirect("/upgrade?limit=true");
  }

  const { topic, category, difficulty, amount, mode } = await searchParams;

  const topicParam =
    typeof topic === "string" && topic !== "undefined" && topic !== "null"
      ? topic
      : "";

  // Only a real category slug is trusted through -- anything else (typo'd
  // or hand-edited URL) just falls back to "unknown topic" behavior in
  // QuizCreation, same as no category param at all.
  const categoryParam =
    typeof category === "string" && getCategoryBySlug(category) ? category : "";

  // Same "only trust a valid value" stance as categoryParam: anything the
  // form schema wouldn't accept just falls back to QuizCreation's defaults.
  const parsedDifficulty = quizCreationSchema.shape.difficulty.safeParse(difficulty);
  const parsedAmount = quizCreationSchema.shape.amount.safeParse(Number(amount));

  return (
    <QuizCreation
      topicParam={topicParam}
      categoryParam={categoryParam}
      difficultyParam={parsedDifficulty.success ? parsedDifficulty.data : undefined}
      amountParam={parsedAmount.success ? parsedAmount.data : undefined}
      partyModeParam={mode === "party"}
      isGuest={!userId}
      initialIsPro={isPro}
      // Not awaited: streamed into the form, which doesn't wait for it.
      topicSuggestionsPromise={getTopicSuggestions()}
    />
  );
}
