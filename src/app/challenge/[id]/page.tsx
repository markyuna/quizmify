import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { after } from "next/server";
import { getLocale, getTranslations } from "next-intl/server";

import LoginButton from "@/components/LoginButton";
import ShareActions from "@/components/ShareActions";
import InviteFriends from "@/components/challenge/InviteFriends";
import PlayChallengeButton from "@/components/challenge/PlayChallengeButton";
import StopSharingButton from "@/components/challenge/StopSharingButton";
import { buttonVariants } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { getRequestLocale } from "@/i18n/get-locale";
import { getChallenge, getOwnPlay, listFinishedPlays, markResultsSeen, type Challenge } from "@/lib/challenge";
import { listInvitableFriends } from "@/lib/challengeInvites";
import { reportError } from "@/lib/errors/report";
import { getGuestIdFromCookie } from "@/lib/guestQuiz";
import { getAuthSession } from "@/lib/nextauth";
import { buildShareUrl, challengePreviewPath } from "@/lib/share";
import { SHARE_IMAGE_SIZE } from "@/lib/shareImage";
import { getSiteUrl } from "@/lib/site";
import { cn } from "@/lib/utils";

/**
 * What a link preview shows, so it's in the language of the questions: the
 * apps that fetch it send no language of their own.
 */
export async function generateMetadata({ params }: PageProps<"/challenge/[id]">): Promise<Metadata> {
  const challenge = await getChallenge((await params).id);
  if (!challenge) return { robots: { index: false } };

  const t = await getTranslations({ locale: challenge.language, namespace: "Challenge" });
  const title = challenge.creatorName ? t("title", { name: challenge.creatorName }) : t("titleNoName");
  const description = t("metaDescription", {
    topic: challenge.topic,
    correct: challenge.correct,
    total: challenge.total,
  });

  const images = [{ url: challengePreviewPath(challenge.id), ...SHARE_IMAGE_SIZE, type: "image/png", alt: "Quizmify" }];

  return {
    title,
    description,
    // Topics are free text and the page names a person: for whoever has the link.
    robots: { index: false },
    openGraph: { type: "website", siteName: "Quizmify", title, description, images },
    twitter: { card: "summary_large_image", title, description, images },
  };
}

export default async function ChallengePage({ params }: PageProps<"/challenge/[id]">) {
  const { id } = await params;
  const [challenge, session] = await Promise.all([getRequestLocale().then((locale) => getChallenge(id, locale)), getAuthSession()]);
  if (!challenge) notFound();

  const userId = session?.user?.id ?? null;
  const isCreator = userId !== null && userId === challenge.creatorId;
  const play = isCreator
    ? null
    : await getOwnPlay(id, { userId, guestId: userId ? null : await getGuestIdFromCookie() });

  return (
    <div className="mx-auto w-full max-w-lg px-4 py-8">
      <Card className="p-6 text-center sm:p-8">
        {isCreator ? (
          <CreatorView challenge={challenge} />
        ) : play?.finished ? (
          <ResultView challenge={challenge} correct={play.correct} signedIn={userId !== null} />
        ) : (
          <InviteView challenge={challenge} resumeGameId={play?.gameId ?? null} signedIn={userId !== null} />
        )}
      </Card>
    </div>
  );
}

function Topic({ challenge }: { challenge: Challenge }) {
  return (
    <p className="mt-2 break-words text-lg font-semibold text-violet-700 dark:text-violet-300">{challenge.topic}</p>
  );
}

function Score({ label, correct, total }: { label: string; correct: number; total: number }) {
  return (
    <div className="min-w-0 flex-1 rounded-2xl bg-slate-100 px-3 py-4 dark:bg-white/5">
      <p className="truncate text-xs font-medium text-slate-600 dark:text-slate-300">{label}</p>
      <p className="mt-1 text-3xl font-black tabular-nums text-slate-900 dark:text-white">
        {correct}/{total}
      </p>
    </div>
  );
}

async function InviteView({
  challenge,
  resumeGameId,
  signedIn,
}: {
  challenge: Challenge;
  resumeGameId: string | null;
  signedIn: boolean;
}) {
  const [t, locale] = await Promise.all([getTranslations("Challenge"), getLocale()]);
  const { creatorName, correct, total, isTimed, language } = challenge;
  const details = [
    t("questions", { count: total }),
    isTimed && t("timed"),
    language !== locale &&
      t("questionsIn", { language: new Intl.DisplayNames([locale], { type: "language" }).of(language) ?? language }),
  ].filter(Boolean);

  return (
    <>
      <h1 className="text-2xl font-black text-slate-900 dark:text-white sm:text-3xl">
        {creatorName ? t("title", { name: creatorName }) : t("titleNoName")}
      </h1>
      <Topic challenge={challenge} />

      <div className="mt-6 flex">
        <Score label={t("toBeat")} correct={correct} total={total} />
      </div>
      <p className="mt-3 text-sm text-slate-600 dark:text-slate-300">{details.join(" · ")}</p>

      <div className="mt-6">
        {resumeGameId ? (
          <Link href={`/play/mcq/${resumeGameId}`} className={buttonVariants({ size: "lg", className: "h-12 w-full" })}>
            {t("resume")}
          </Link>
        ) : (
          <PlayChallengeButton challengeId={challenge.id} askName={!signedIn} />
        )}
      </div>
      <p className="mt-3 text-xs text-slate-500 dark:text-slate-400">
        {t(signedIn ? "privacySignedIn" : resumeGameId ? "privacyGuestResume" : "privacyGuest")}
      </p>
    </>
  );
}

async function ResultView({
  challenge,
  correct,
  signedIn,
}: {
  challenge: Challenge;
  correct: number;
  signedIn: boolean;
}) {
  const t = await getTranslations("Challenge");
  const { id, topic, total, creatorName } = challenge;
  const name = creatorName ?? t("yourRival");
  const outcome = correct > challenge.correct ? "won" : correct < challenge.correct ? "lost" : "tied";

  return (
    <>
      <h1 className="text-2xl font-black text-slate-900 dark:text-white sm:text-3xl">{t(`outcome.${outcome}`)}</h1>
      <Topic challenge={challenge} />

      <div className="mt-6 flex gap-3">
        <Score label={t("you")} correct={correct} total={total} />
        <Score label={creatorName ?? t("rival")} correct={challenge.correct} total={total} />
      </div>

      <div className="mt-6 border-t border-slate-200 pt-6 dark:border-white/10">
        <h2 className="text-balance text-lg font-bold text-slate-900 dark:text-white">
          {signedIn ? t("returnTitle") : t(`signUp.${outcome}.title`, { name })}
        </h2>
        <p className="mb-4 mt-1 text-pretty text-sm text-slate-600 dark:text-slate-300">
          {signedIn ? t("returnBody") : t(`signUp.${outcome}.body`, { name })}
        </p>
        {signedIn ? (
          <Link href="/quiz" className={buttonVariants({ size: "lg", className: "h-12 w-full" })}>
            {t("chooseTopic")}
          </Link>
        ) : (
          <div className="space-y-3">
            <LoginButton />
            <Link href="/register" className={buttonVariants({ variant: "outline", className: "h-12 w-full" })}>
              {t("register")}
            </Link>
          </div>
        )}
      </div>

      <div className="mt-6 border-t border-slate-200 pt-6 dark:border-white/10">
        <h2 className="mb-4 font-bold text-slate-900 dark:text-white">{t("passOn")}</h2>
        <ShareActions
          url={buildShareUrl(getSiteUrl(), `/challenge/${id}`, "challenge")}
          text={t("shareText", { topic, correct, total })}
        />
      </div>
    </>
  );
}

async function CreatorView({ challenge }: { challenge: Challenge }) {
  const { id, creatorId, topic, correct, total } = challenge;
  const readAt = new Date();
  const [t, plays, friends] = await Promise.all([
    getTranslations("Challenge"),
    listFinishedPlays(id),
    creatorId ? listInvitableFriends(id, creatorId) : [],
  ]);
  after(() => markResultsSeen(id, readAt).catch((error) => reportError("Challenge results seen", error)));

  return (
    <>
      <h1 className="text-2xl font-black text-slate-900 dark:text-white sm:text-3xl">{t("yourChallenge")}</h1>
      <Topic challenge={challenge} />

      <div className="mt-6 flex">
        <Score label={t("yourScore")} correct={correct} total={total} />
      </div>

      <div className="mt-6 text-left">
        <h2 className="mb-2 font-bold text-slate-900 dark:text-white">{t("whoPlayed")}</h2>
        {plays.length === 0 ? (
          <p className="text-sm text-slate-600 dark:text-slate-300">{t("nobodyYet")}</p>
        ) : (
          <ol className="divide-y divide-slate-200 dark:divide-white/10">
            {plays.map((play) => (
              <li key={play.gameId} className="flex items-center justify-between gap-3 py-2.5 text-sm">
                <span className="min-w-0 text-slate-700 dark:text-slate-200">
                  <span className="block truncate">{play.playerName ?? t("guestPlayer")}</span>
                  {play.isGuest && play.playerName && (
                    <span className="block text-xs text-slate-500 dark:text-slate-400">{t("noAccount")}</span>
                  )}
                </span>
                <span
                  className={cn(
                    "shrink-0 font-bold tabular-nums",
                    play.correct > correct
                      ? "text-emerald-700 dark:text-emerald-300"
                      : "text-slate-900 dark:text-white"
                  )}
                >
                  {play.correct > correct && <span className="mr-2 text-xs font-medium">{t("beatYou")}</span>}
                  {play.correct}/{total}
                </span>
              </li>
            ))}
          </ol>
        )}
      </div>

      <div className="mt-6 space-y-6 border-t border-slate-200 pt-6 dark:border-white/10">
        <InviteFriends challengeId={id} friends={friends} />
        <ShareActions
          url={buildShareUrl(getSiteUrl(), `/challenge/${id}`, "challenge")}
          text={t("shareText", { topic, correct, total })}
        />
        <div>
          <StopSharingButton challengeId={id} />
        </div>
      </div>
    </>
  );
}
