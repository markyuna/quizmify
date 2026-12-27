import { getTranslations } from "next-intl/server";

import AlertEmail from "@/emails/AlertEmail";
import { authPath } from "@/lib/callbackUrl";
import { getChallenge, listFinishedPlays } from "@/lib/challenge";
import { prisma } from "@/lib/db";
import { sendEmail } from "@/lib/email";
import { reportError } from "@/lib/errors/report";
import { getUserPreferredLocale } from "@/lib/notifications";
import { sendPushToUser } from "@/lib/push";
import { getSiteUrl } from "@/lib/site";

/** "win-money.com": mail apps turn it into a link, and a stranger typed it. */
const LOOKS_LIKE_LINK = /\S[./:]\S/;

/**
 * Call it whenever a quiz ends, from after(): does nothing unless the quiz was
 * someone's go at a challenge. Never throws, the quiz is already saved.
 */
export async function recordChallengeFinish(gameId: string): Promise<void> {
  try {
    const finishedAt = new Date();
    // Only the first call for a game goes on: a guest's quiz ends once when
    // they answer the last question and again when they sign up.
    // One statement, because updateMany() would let two calls in (see userLock.ts).
    const count = await prisma.$executeRaw`
      UPDATE "QuizChallengePlay" SET "finishedAt" = ${finishedAt}
      WHERE "gameId" = ${gameId} AND "finishedAt" IS NULL`;
    if (count > 0) await notifyCreator(gameId, finishedAt);
  } catch (error) {
    reportError("Challenge result", error);
  }
}

/** Web Push to whoever created the challenge, or an email when they have none. */
async function notifyCreator(gameId: string, finishedAt: Date): Promise<void> {
  const play = await prisma.quizChallengePlay.findUnique({
    where: { gameId },
    select: { challengeId: true, game: { select: { userId: true } }, challenge: { select: { resultsSeenAt: true } } },
  });
  if (!play) return;
  const { challengeId } = play;

  const creatorId = (await getChallenge(challengeId))?.creatorId;
  // Their own go, played signed out and claimed by signing in.
  if (!creatorId || creatorId === play.game.userId) return;

  // One notice per challenge until they look at it, however many people play.
  const { resultsSeenAt } = play.challenge;
  const alreadyWaiting = await prisma.quizChallengePlay.count({
    where: { challengeId, finishedAt: { lt: finishedAt, ...(resultsSeenAt && { gt: resultsSeenAt }) } },
  });
  if (alreadyWaiting > 0) return;

  const [creator, locale, plays] = await Promise.all([
    prisma.user.findUnique({
      where: { id: creatorId },
      select: { email: true, notificationPreference: { select: { challengeResultNotifications: true } } },
    }),
    getUserPreferredLocale(creatorId),
    listFinishedPlays(challengeId),
  ]);
  if (!creator || creator.notificationPreference?.challengeResultNotifications === false) return;

  const [challenge, t] = await Promise.all([
    getChallenge(challengeId, locale),
    getTranslations({ locale, namespace: "Challenge.notice" }),
  ]);
  const result = plays.find((finished) => finished.gameId === gameId);
  if (!challenge || !result) return;

  const name = result.isGuest && LOOKS_LIKE_LINK.test(result.playerName ?? "") ? null : result.playerName;
  const outcome =
    result.correct < challenge.correct ? "won" : result.correct > challenge.correct ? "lost" : "tied";
  const title = name ? t("title", { name }) : t("titleNoName");
  const body = t(outcome, {
    theirs: result.correct,
    yours: challenge.correct,
    total: challenge.total,
    topic: challenge.topic,
  });
  // Through the login page, which goes straight on when they're signed in:
  // signed out, the challenge page would invite them to play their own.
  const path = authPath("/login", `/challenge/${challengeId}`);

  const delivered = await sendPushToUser(creatorId, { title, body, url: path, tag: `challenge-${challengeId}` });
  if (delivered > 0 || !creator.email) return;
  await sendEmail({
    to: creator.email,
    subject: title,
    react: <AlertEmail locale={locale} title={title} body={body} href={`${getSiteUrl()}${path}`} cta={t("cta")} />,
  });
}
