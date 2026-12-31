import { NextResponse } from "next/server";

import { getAuthSession } from "@/lib/nextauth";
import { prisma } from "@/lib/db";
import { getRequestLocale } from "@/i18n/get-locale";
import { akinatorQuestionSchema } from "@/schemas/form/akinator";
import { answerQuestion, type AkinatorTurn } from "@/lib/akinator/ai";
import { getCharacterName } from "@/lib/akinator/characters";
import { MAX_QUESTIONS } from "@/lib/akinator/config";
import { allowAkinatorQuestion } from "@/lib/requestLimit";
import { lockUser } from "@/lib/userLock";

type Params = { params: Promise<{ gameId: string }> };

export async function POST(request: Request, { params }: Params) {
  const session = await getAuthSession();
  if (!session?.user?.id) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }
  const userId = session.user.id;

  const { gameId } = await params;

  const parsed = akinatorQuestionSchema.safeParse(await request.json().catch(() => ({})));
  if (!parsed.success) {
    return NextResponse.json({ error: "Invalid question" }, { status: 400 });
  }

  const game = await prisma.akinatorGame.findFirst({
    where: { id: gameId, userId },
  });
  if (!game) {
    return NextResponse.json({ error: "Game not found" }, { status: 404 });
  }
  if (game.status !== "in_progress") {
    return NextResponse.json({ error: "GAME_OVER" }, { status: 400 });
  }
  if (game.questionsAsked >= MAX_QUESTIONS) {
    return NextResponse.json({ error: "MAX_QUESTIONS" }, { status: 400 });
  }

  // MAX_QUESTIONS is only enforced for good when the answer is saved, after
  // the OpenAI call: this stops many questions sent at once.
  if (!allowAkinatorQuestion(userId)) {
    return NextResponse.json({ error: "TOO_MANY_QUESTIONS" }, { status: 429 });
  }

  const locale = await getRequestLocale();
  const priorTurns = JSON.parse(game.conversation) as AkinatorTurn[];

  const { verdict, explanation } = await answerQuestion({
    // Give the model the canonical English name; the transcript it sends
    // back is localised via the `locale` arg.
    characterName: getCharacterName(game.characterKey, "en"),
    priorTurns,
    question: parsed.data.question,
    locale,
  });

  const turn: AkinatorTurn = { question: parsed.data.question, verdict, explanation };

  // The answer takes a while: another question, or the guess that ends the
  // game, may have been saved meanwhile. Add this turn to what is there now
  // instead of writing back the conversation read above.
  const saved = await prisma.$transaction(async (tx) => {
    await lockUser(tx, userId);
    const current = await tx.akinatorGame.findUniqueOrThrow({
      where: { id: game.id },
      select: { status: true, conversation: true },
    });
    if (current.status !== "in_progress") return { error: "GAME_OVER" } as const;

    const turns = [...(JSON.parse(current.conversation) as AkinatorTurn[]), turn];
    if (turns.length > MAX_QUESTIONS) return { error: "MAX_QUESTIONS" } as const;

    await tx.akinatorGame.update({
      where: { id: game.id },
      data: { conversation: JSON.stringify(turns), questionsAsked: turns.length },
    });
    return { questionsAsked: turns.length };
  });
  if ("error" in saved) {
    return NextResponse.json({ error: saved.error }, { status: 400 });
  }

  return NextResponse.json({
    turn,
    questionsAsked: saved.questionsAsked,
    questionsLeft: MAX_QUESTIONS - saved.questionsAsked,
    outOfQuestions: saved.questionsAsked >= MAX_QUESTIONS,
  });
}
