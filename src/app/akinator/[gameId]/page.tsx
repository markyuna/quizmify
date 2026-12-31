"use client";

import { useCallback, useEffect, useState } from "react";
import { useParams, useRouter } from "next/navigation";
import Image from "next/image";
import Link from "next/link";
import { useSession } from "next-auth/react";
import { useTranslations } from "next-intl";
import { Loader2 } from "lucide-react";

import { cn } from "@/lib/utils";
import { authPath } from "@/lib/callbackUrl";
import { getBlurLevel } from "@/lib/akinator/characters";
import { useToast } from "@/components/ui/use-toast";
import { Button } from "@/components/ui/button";
import GameProgress from "@/components/games/GameProgress";
import GameResult from "@/components/games/GameResult";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";

type Verdict = "yes" | "no" | "partial";
type Turn = { question: string; verdict: Verdict; explanation: string };

type GameState = {
  status: "in_progress" | "won" | "lost";
  questionsAsked: number;
  questionLimit: number;
  imageUrl: string | null;
  turns: Turn[];
  score: number | null;
  xpEarned: number;
  characterName: string | null;
};

const VERDICT_STYLE: Record<Verdict, string> = {
  yes: "bg-emerald-100 text-emerald-700 dark:bg-emerald-500/15 dark:text-emerald-300",
  no: "bg-rose-100 text-rose-700 dark:bg-rose-500/15 dark:text-rose-300",
  partial: "bg-amber-100 text-amber-700 dark:bg-amber-500/15 dark:text-amber-300",
};

export default function AkinatorGamePage() {
  const { gameId } = useParams<{ gameId: string }>();
  const router = useRouter();
  const { status: sessionStatus } = useSession();
  const t = useTranslations("AkinatorGame");
  const { toast } = useToast();

  const [game, setGame] = useState<GameState | null>(null);
  const [loading, setLoading] = useState(true);
  const [question, setQuestion] = useState("");
  const [asking, setAsking] = useState(false);
  const [guess, setGuess] = useState("");
  const [guessing, setGuessing] = useState(false);
  const [showGuess, setShowGuess] = useState(false);
  // Number of the turn answered on this screen, so only that one animates in.
  const [freshTurn, setFreshTurn] = useState<number | null>(null);
  // True when the game ended on this screen, false when it was reopened finished.
  const [endedHere, setEndedHere] = useState(false);

  const load = useCallback(() => {
    return fetch(`/api/akinator/${gameId}`)
      .then((r) => {
        if (!r.ok) throw new Error("not found");
        return r.json();
      })
      .then((data: GameState) => setGame(data))
      .catch(() => setGame(null));
  }, [gameId]);

  useEffect(() => {
    if (sessionStatus === "unauthenticated") {
      router.replace(authPath("/login", `/akinator/${gameId}`));
      return;
    }
    if (sessionStatus !== "authenticated") return;
    load().finally(() => setLoading(false));
  }, [sessionStatus, router, load, gameId]);

  const verdictLabel = (v: Verdict) =>
    v === "yes" ? t("verdictYes") : v === "no" ? t("verdictNo") : t("verdictPartial");

  const outOfQuestions = !!game && game.questionsAsked >= game.questionLimit;

  async function askQuestion() {
    const trimmed = question.trim();
    if (!trimmed || asking) return;
    setAsking(true);
    try {
      const res = await fetch(`/api/akinator/${gameId}/question`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ question: trimmed }),
      });
      if (res.status === 429) {
        toast({ title: t("tooManyQuestionsTitle"), description: t("tooManyQuestions"), variant: "destructive" });
        return;
      }
      if (!res.ok) throw new Error("ask failed");
      const data = (await res.json()) as { turn: Turn; questionsAsked: number };
      setGame((g) =>
        g ? { ...g, turns: [...g.turns, data.turn], questionsAsked: data.questionsAsked } : g
      );
      setFreshTurn(data.questionsAsked);
      setQuestion("");
    } catch (error) {
      console.error("Akinator question failed:", error);
      toast({ title: t("error"), description: t("failedToAsk"), variant: "destructive" });
    } finally {
      setAsking(false);
    }
  }

  async function submitGuess() {
    const trimmed = guess.trim();
    if (!trimmed || guessing) return;
    setGuessing(true);
    try {
      const res = await fetch(`/api/akinator/${gameId}/guess`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ guess: trimmed }),
      });
      if (!res.ok) throw new Error("guess failed");
      setShowGuess(false);
      setGuess("");
      setEndedHere(true);
      await load();
    } catch (error) {
      console.error("Akinator guess failed:", error);
      toast({ title: t("error"), description: t("failedToGuess"), variant: "destructive" });
    } finally {
      setGuessing(false);
    }
  }

  if (loading) {
    return (
      <div className="flex min-h-[60vh] items-center justify-center">
        <Loader2 className="h-8 w-8 animate-spin text-violet-500" />
      </div>
    );
  }

  if (!game) {
    return (
      <div className="flex min-h-[60vh] flex-col items-center justify-center gap-4">
        <p className="text-slate-600 dark:text-slate-300">{t("gameNotFound")}</p>
        <Button onClick={() => router.push("/akinator")}>{t("backToStart")}</Button>
      </div>
    );
  }

  const over = game.status !== "in_progress";
  const yesVerdicts = game.turns.filter((turn) => turn.verdict === "yes").length;
  const counter = t("questionCounter", { current: game.questionsAsked, total: game.questionLimit });

  // Newest first: the answer just given sits right under the question box.
  const history =
    game.turns.length > 0 || asking ? (
      <section aria-labelledby="akinator-history">
        <h2
          id="akinator-history"
          className="mb-2 text-xs font-bold uppercase tracking-wide text-slate-500 dark:text-slate-400"
        >
          {t("historyTitle")}
        </h2>
        <ol aria-live="polite" className="space-y-2">
          {asking && (
            <li className="rounded-2xl border border-dashed border-violet-300 bg-violet-50/70 p-3 dark:border-violet-500/40 dark:bg-violet-500/10">
              <p className="text-sm font-semibold text-slate-800 [overflow-wrap:anywhere] dark:text-slate-100">
                {question.trim()}
              </p>
              <p className="mt-1.5 flex items-center gap-2 text-xs font-medium text-violet-700 dark:text-violet-300">
                <span aria-hidden="true" className="flex items-center gap-1">
                  {[0, 150, 300].map((delay) => (
                    <span
                      key={delay}
                      className="animate-thinking-dot h-1.5 w-1.5 rounded-full bg-violet-500 motion-reduce:animate-none dark:bg-violet-300"
                      style={{ animationDelay: `${delay}ms` }}
                    />
                  ))}
                </span>
                {t("thinking")}
              </p>
            </li>
          )}
          {game.turns
            .map((turn, i) => ({ turn, number: i + 1 }))
            .reverse()
            .map(({ turn, number }) => (
              <li
                key={number}
                className={cn(
                  "flex gap-3 rounded-2xl border border-slate-200/80 bg-white/80 p-3 dark:border-white/10 dark:bg-white/5",
                  number === freshTurn && "animate-result-in"
                )}
              >
                <span
                  aria-hidden="true"
                  className="flex h-6 w-6 shrink-0 items-center justify-center rounded-full bg-slate-100 text-[11px] font-bold tabular-nums text-slate-600 dark:bg-white/10 dark:text-slate-300"
                >
                  {number}
                </span>
                <div className="min-w-0 flex-1">
                  <p className="text-sm font-semibold text-slate-800 [overflow-wrap:anywhere] dark:text-slate-100">
                    {turn.question}
                  </p>
                  <div className="mt-1.5 flex flex-wrap items-start gap-x-2 gap-y-1">
                    <span
                      className={cn(
                        "shrink-0 rounded-full px-2 py-0.5 text-xs font-bold uppercase tracking-wide",
                        VERDICT_STYLE[turn.verdict]
                      )}
                    >
                      {verdictLabel(turn.verdict)}
                    </span>
                    {turn.explanation && (
                      <span className="min-w-0 flex-1 basis-40 text-xs leading-5 text-slate-600 [overflow-wrap:anywhere] dark:text-slate-300">
                        {turn.explanation}
                      </span>
                    )}
                  </div>
                </div>
              </li>
            ))}
        </ol>
      </section>
    ) : undefined;

  return (
    <div className="mx-auto w-full max-w-lg space-y-4 sm:py-4">
      <div>
        <div className="flex items-baseline justify-between gap-3">
          <h1 className="text-2xl font-bold text-slate-900 dark:text-white">{t("title")}</h1>
          <span className="shrink-0 text-sm font-semibold tabular-nums text-slate-600 dark:text-slate-300">
            {counter}
          </span>
        </div>
        <GameProgress
          className="mt-2"
          value={game.questionsAsked}
          max={game.questionLimit}
          label={counter}
        />
      </div>

      {/* Image reveal -- sharpens as "yes" verdicts pile up; fully sharp on a win, hidden on a loss */}
      {game.imageUrl && game.status !== "lost" && (
        <div className="relative mx-auto aspect-square w-40 overflow-hidden rounded-2xl border border-slate-200/80 bg-slate-200 shadow-sm dark:border-white/10 dark:bg-slate-800 sm:w-56">
          <Image
            src={game.imageUrl}
            alt={t("imageAlt")}
            fill
            sizes="(min-width: 640px) 224px, 160px"
            className="object-cover"
            style={{
              filter: `blur(${game.status === "won" ? 0 : getBlurLevel(yesVerdicts)}px)`,
              transform: "scale(1.1)",
              transition: "filter 0.6s ease-out",
            }}
          />
        </div>
      )}

      {/* Play area */}
      {!over && (
        <div className="space-y-3">
          {outOfQuestions ? (
            <p className="rounded-2xl border border-amber-300/60 bg-amber-50 p-3 text-sm text-amber-700 dark:border-amber-500/30 dark:bg-amber-500/10 dark:text-amber-300">
              {t("outOfQuestions")}
            </p>
          ) : (
            <textarea
              value={question}
              onChange={(e) => setQuestion(e.target.value)}
              onKeyDown={(e) => {
                // Enter sends, like a chat box; Shift+Enter still breaks the line.
                if (e.key === "Enter" && !e.shiftKey && !e.nativeEvent.isComposing) {
                  e.preventDefault();
                  askQuestion();
                }
              }}
              readOnly={asking}
              aria-label={t("askButton")}
              placeholder={t("questionPlaceholder")}
              enterKeyHint="send"
              maxLength={200}
              rows={2}
              className="block w-full rounded-xl border border-slate-200 bg-white px-3 py-2 text-base text-slate-800 placeholder:text-slate-400 focus-visible:border-violet-400 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-violet-500/30 dark:border-white/10 dark:bg-white/5 dark:text-slate-100 dark:placeholder:text-slate-500 sm:text-sm"
            />
          )}

          <div className="flex gap-2">
            {!outOfQuestions && (
              <Button
                onClick={askQuestion}
                disabled={!question.trim() || asking}
                size="lg"
                className="h-12 min-w-0 flex-1 transition active:scale-[0.98] motion-reduce:transition-none"
              >
                {asking ? <Loader2 className="mr-2 h-4 w-4 animate-spin" /> : null}
                {t("askButton")}
              </Button>
            )}
            <Button
              onClick={() => setShowGuess(true)}
              variant={outOfQuestions ? "default" : "outline"}
              size="lg"
              className={cn(
                "h-12 transition active:scale-[0.98] motion-reduce:transition-none",
                outOfQuestions ? "flex-1" : "px-5"
              )}
            >
              {t("guessButton")}
            </Button>
          </div>
        </div>
      )}

      {over ? (
        <GameResult
          gameKey="akinator"
          tone={game.status === "won" ? "win" : "loss"}
          title={game.status === "won" ? t("wonTitle") : t("lostTitle")}
          detail={
            game.status === "won"
              ? t("wonDetail", { questions: game.questionsAsked, score: game.score ?? 0 })
              : t("lostSummary", { character: game.characterName ?? "?" })
          }
          xp={game.xpEarned}
          playAgainHref="/akinator"
          playAgainLabel={t("playAgain")}
          reveal={endedHere}
          review={history}
        />
      ) : (
        <>
          {history}
          <Link
            href="/"
            className="block text-center text-sm text-slate-500 hover:text-slate-900 dark:text-slate-400 dark:hover:text-white"
          >
            {t("backHome")}
          </Link>
        </>
      )}

      <Dialog open={showGuess} onOpenChange={setShowGuess}>
        <DialogContent className="sm:max-w-sm">
          <DialogHeader>
            <DialogTitle>{t("guessModalTitle")}</DialogTitle>
          </DialogHeader>
          <input
            type="text"
            value={guess}
            onChange={(e) => setGuess(e.target.value)}
            onKeyDown={(e) => {
              if (e.key === "Enter" && !e.nativeEvent.isComposing) submitGuess();
            }}
            aria-label={t("guessPlaceholder")}
            placeholder={t("guessPlaceholder")}
            enterKeyHint="done"
            maxLength={100}
            className="h-12 w-full rounded-xl border border-slate-200 bg-white px-3 text-base text-slate-800 placeholder:text-slate-400 focus-visible:border-violet-400 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-violet-500/30 dark:border-white/10 dark:bg-white/5 dark:text-slate-100 dark:placeholder:text-slate-500 sm:text-sm"
          />
          <div className="flex gap-2">
            <Button variant="outline" onClick={() => setShowGuess(false)} className="h-11 flex-1">
              {t("guessCancel")}
            </Button>
            <Button
              onClick={submitGuess}
              disabled={!guess.trim() || guessing}
              className="h-11 flex-1"
            >
              {guessing ? <Loader2 className="mr-2 h-4 w-4 animate-spin" /> : null}
              {t("guessSubmit")}
            </Button>
          </div>
        </DialogContent>
      </Dialog>
    </div>
  );
}
