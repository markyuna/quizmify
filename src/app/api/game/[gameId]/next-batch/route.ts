import { NextResponse } from "next/server";
import { getTranslations } from "next-intl/server";

import { prisma } from "@/lib/db";
import { getAuthSession } from "@/lib/nextauth";
import { isGeographyTopic } from "@/lib/geography";
import { getCategoryBySlug } from "@/lib/categories";
import { normalizeDifficulty, type Difficulty } from "@/lib/questionGeneration";
import { sourceQuestions, incrementUsageCount, getSeenQuestionTexts } from "@/lib/questionSourcing";
import { adjustDifficulty } from "@/lib/adaptiveDifficulty";
import type { Locale } from "@/i18n/locales";
import { reportRouteError } from "@/lib/errors/report";
import { allowNextBatch, createSharedTask } from "@/lib/requestLimit";
import { lockUser } from "@/lib/userLock";

function jsonError(message: string, status: number) {
  return NextResponse.json({ error: message }, { status });
}

type GameForBatch = {
  id: string;
  topic: string;
  difficulty: string | null;
  language: string;
  categorySlug: string | null;
};

const BATCH_QUESTION_SELECT = {
  id: true,
  question: true,
  answer: true,
  options: true,
  explanation: true,
  country: true,
  imageUrl: true,
} as const;

/** Generates and saves the questions still missing; null when none could be found. */
async function createNextBatch(
  game: GameForBatch,
  userId: string,
  existingQuestions: { id: string; question: string; isCorrect: boolean | null }[],
  remaining: number
) {
  const answered = existingQuestions.filter((q) => q.isCorrect !== null);
  const correctCount = answered.filter((q) => q.isCorrect === true).length;

  const currentDifficulty = normalizeDifficulty((game.difficulty as Difficulty) ?? "medium");
  const nextDifficulty = adjustDifficulty(currentDifficulty, correctCount, answered.length);
  const isGeography = isGeographyTopic(game.topic);

  // Same categoryName/countryScope resolution as api/game/route.ts's own
  // block -- categorySlug is already persisted on Game at creation time,
  // so this just re-derives the two values from it (never a fresh
  // lookup). Without this, this batch's AI generation was missing the
  // CRITICAL SCOPE CONSTRAINT the first batch got, e.g. a topic like "Les
  // fleuves" under "La France" drifting to rivers anywhere in the world.
  let categoryName: string | null = null;
  let countryScope: string | null = null;
  if (game.categorySlug) {
    const category = getCategoryBySlug(game.categorySlug);
    if (category) {
      const t = await getTranslations({ locale: game.language as Locale, namespace: "Categories" });
      categoryName = t(`${category.slug}.name`);
      countryScope = category.countryScope ?? null;
    }
  }

  // This game's own first batch, plus everything the player saw in earlier
  // games on this topic -- same replay exclusion as /api/game, so the
  // second half of a replayed quiz doesn't fall back to old questions.
  const seenTexts = await getSeenQuestionTexts({
    userId,
    topic: game.topic,
    language: game.language as Locale,
  });

  const { questions: sourced } = await sourceQuestions({
    topic: game.topic,
    difficulty: nextDifficulty,
    language: game.language as Locale,
    amount: remaining,
    isGeography,
    categoryName,
    countryScope,
    // Set: seenTexts already includes this game's own first batch (it's
    // the user's most recent game on the topic), keep the AI avoid-list
    // free of duplicates.
    excludeTexts: [...new Set([...existingQuestions.map((q) => q.question), ...seenTexts])],
  });

  if (sourced.length === 0) {
    return null;
  }

  const existingIds = existingQuestions.map((q) => q.id);
  const createdQuestions = await prisma.$transaction(async (tx) => {
    // Another server instance may have saved this batch meanwhile: serve that
    // one, or the quiz would end up with too many questions.
    await lockUser(tx, userId);
    const alreadyAdded = await tx.question.findMany({
      where: { gameId: game.id, id: { notIn: existingIds } },
      select: BATCH_QUESTION_SELECT,
    });
    if (alreadyAdded.length > 0) return alreadyAdded;

    return tx.question.createManyAndReturn({
      data: sourced.map((question) => ({
        question: question.question,
        answer: question.correct_answer,
        options: question.options,
        explanation: "explanation" in question && question.explanation ? question.explanation : null,
        country: question.country ?? null,
        gameId: game.id,
        questionType: "mcq",
      })),
      select: BATCH_QUESTION_SELECT,
    });
  });

  await incrementUsageCount(sourced);

  return {
    difficultyAdjusted: nextDifficulty !== currentDifficulty,
    newDifficulty: nextDifficulty,
    questions: createdQuestions,
  };
}

// A reload while the batch is being generated asks for it again: both
// requests get the same questions, for one OpenAI call.
const shareBatch = createSharedTask<Awaited<ReturnType<typeof createNextBatch>>>();

/**
 * Generates the second (adaptive-difficulty) batch of an in-progress quiz.
 * Called by the client once the user reaches the last question of the
 * first batch. Difficulty for this batch is derived from *this game's own*
 * Question.isCorrect values -- persisted by /api/checkAnswer as the user
 * plays, not from anything the client reports -- so there's nothing here a
 * client could spoof to game the difficulty (and no reason to bother: it
 * only affects upcoming question difficulty, never scoring or XP, which
 * are always computed later from the server-verified answers).
 */
export async function POST(req: Request, { params }: { params: Promise<{ gameId: string }> }) {
  try {
    const session = await getAuthSession();
    if (!session?.user?.id) {
      return jsonError("Unauthorized", 401);
    }
    const userId = session.user.id;

    const { gameId } = await params;

    const game = await prisma.game.findUnique({
      where: { id: gameId },
      select: {
        id: true,
        userId: true,
        topic: true,
        difficulty: true,
        language: true,
        plannedQuestionCount: true,
        categorySlug: true,
      },
    });

    if (!game || game.userId !== userId) {
      return jsonError("Not found", 404);
    }

    if (!game.plannedQuestionCount) {
      return jsonError("Adaptive difficulty isn't enabled for this game", 400);
    }

    const existingQuestions = await prisma.question.findMany({
      where: { gameId },
      select: { id: true, question: true, isCorrect: true },
    });

    const remaining = game.plannedQuestionCount - existingQuestions.length;
    if (remaining <= 0) {
      return jsonError("This game's questions are already fully generated", 409);
    }

    let limited = false;
    const batch = await shareBatch(game.id, async () => {
      if (!allowNextBatch(userId)) {
        limited = true;
        return null;
      }
      return createNextBatch(game, userId, existingQuestions, remaining);
    });

    if (limited) {
      return jsonError("TOO_MANY_BATCHES", 429);
    }
    if (!batch) {
      return jsonError("Could not fetch or generate questions.", 500);
    }

    return NextResponse.json({ success: true, ...batch });
  } catch (error) {
    reportRouteError("POST /api/game/[gameId]/next-batch", error);
    return jsonError("Internal server error", 500);
  }
}
