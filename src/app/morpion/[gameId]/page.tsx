"use client";

import { useEffect, useState } from "react";
import { useParams, useRouter } from "next/navigation";
import Link from "next/link";
import { useSession } from "next-auth/react";
import { useTranslations } from "next-intl";
import { authPath } from "@/lib/callbackUrl";
import { cn } from "@/lib/utils";
import { useToast } from "@/components/ui/use-toast";
import GameResult, { type GameResultTone } from "@/components/games/GameResult";

const LINES = [
  [0, 1, 2],
  [3, 4, 5],
  [6, 7, 8],
  [0, 3, 6],
  [1, 4, 7],
  [2, 5, 8],
  [0, 4, 8],
  [2, 4, 6],
] as const;

/** The three cells that won the game, if any -- only used to highlight them. */
function findWinningLine(board: (string | null)[]): readonly number[] | null {
  for (const line of LINES) {
    const [a, b, c] = line;
    if (board[a] && board[a] === board[b] && board[a] === board[c]) return line;
  }
  return null;
}

const RESULT_TONE: Record<Exclude<GameState["status"], "in_progress">, GameResultTone> = {
  won: "win",
  lost: "loss",
  draw: "draw",
};

type GameState = {
  board: (string | null)[];
  status: "in_progress" | "won" | "lost" | "draw";
  xpEarned: number;
};

export default function MorpionGamePage() {
  // useParams(), not a `params` prop -- in this Next.js version a page's
  // `params` prop is a Promise even for client components, so a client
  // component reads the route param through this hook instead (see
  // AGENTS.md: this Next.js has breaking changes from training data).
  const { gameId } = useParams<{ gameId: string }>();
  const router = useRouter();
  const { data: session, status: sessionStatus } = useSession();
  const userId = session?.user?.id;
  const t = useTranslations("MorpionGame");
  const tStart = useTranslations("GameStart");
  const { toast } = useToast();

  const [board, setBoard] = useState<(string | null)[]>(Array(9).fill(null));
  const [gameStatus, setGameStatus] = useState<GameState["status"]>("in_progress");
  const [xpEarned, setXpEarned] = useState(0);
  const [loading, setLoading] = useState(true);
  const [playing, setPlaying] = useState(false);
  const [hitFreeLimit, setHitFreeLimit] = useState(false);
  // True when the game ended on this screen, false when it was reopened finished.
  const [endedHere, setEndedHere] = useState(false);

  // Only once the session has resolved: status starts as "loading" on every
  // full page load, for signed-in users too.
  useEffect(() => {
    if (sessionStatus === "unauthenticated") router.replace(authPath("/login", `/morpion/${gameId}`));
  }, [sessionStatus, router, gameId]);

  // Keyed on the user id, not on status: the idle-timeout hook's update()
  // calls flip status back to "loading" now and then, and a refetch each time
  // could overwrite the board while a move is in flight.
  useEffect(() => {
    if (!userId) return;

    const fetchGame = async () => {
      try {
        const res = await fetch(`/api/morpion/${gameId}`);
        if (!res.ok) throw new Error("Failed to fetch game");

        const data = await res.json();
        setBoard(data.board);
        setGameStatus(data.status);
        setXpEarned(data.xpEarned);
      } catch (error) {
        console.error("Error fetching game:", error);
        toast({
          title: tStart("errorTitle"),
          description: t("error"),
          variant: "destructive",
        });
        router.push("/morpion");
      } finally {
        setLoading(false);
      }
    };

    fetchGame();
  }, [userId, gameId, router, t, tStart, toast]);

  const handleMove = async (position: number) => {
    if (gameStatus !== "in_progress" || board[position] !== null || playing) return;

    setPlaying(true);
    // Show the player's mark at once; the server's board replaces it with the
    // AI's reply, or the move is taken back if the request fails.
    const previousBoard = board;
    setBoard(board.map((cell, index) => (index === position ? "X" : cell)));

    try {
      const res = await fetch(`/api/morpion/${gameId}/move`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ position }),
      });

      if (!res.ok) throw new Error("Failed to make move");

      const data = await res.json();
      setBoard(data.board);
      setGameStatus(data.status);
      setXpEarned(data.xpEarned);
      setHitFreeLimit(data.hitFreeLimit);
      if (data.status !== "in_progress") setEndedHere(true);
    } catch (error) {
      console.error("Error making move:", error);
      setBoard(previousBoard);
      toast({
        title: tStart("errorTitle"),
        description: t("error"),
        variant: "destructive",
      });
    } finally {
      setPlaying(false);
    }
  };

  if (loading) {
    return (
      <div role="status" className="mx-auto w-full max-w-md sm:py-4">
        <span className="sr-only">{tStart("loading")}</span>
        <div className="mb-6 h-9 w-40 animate-pulse rounded-xl bg-slate-200/80 motion-reduce:animate-none dark:bg-white/10" />
        <div className="mx-auto mb-4 h-7 w-32 animate-pulse rounded-xl bg-slate-200/80 motion-reduce:animate-none dark:bg-white/10" />
        <div className="grid grid-cols-3 gap-2 rounded-2xl border border-slate-200/80 p-4 dark:border-white/10">
          {Array.from({ length: 9 }, (_, index) => (
            <div
              key={index}
              className="aspect-square animate-pulse rounded-xl bg-slate-200/80 motion-reduce:animate-none dark:bg-white/10"
            />
          ))}
        </div>
      </div>
    );
  }

  // Live scoreboard -- marks on the current board, resets with each new game.
  const playerScore = board.filter((c) => c === "X").length;
  const aiScore = board.filter((c) => c === "O").length;
  const over = gameStatus !== "in_progress";
  const winningLine = over ? findWinningLine(board) : null;

  return (
    <div className="mx-auto w-full max-w-md sm:py-4">
      <h1 className="mb-4 text-3xl font-bold text-slate-900 dark:text-white">{t("title")}</h1>

      <div className="mb-3 flex items-center justify-center gap-4 text-sm font-semibold text-slate-600 dark:text-slate-300">
        <span className="text-red-500">
          {t("scoreYou")} <span className="text-lg">{playerScore}</span>
        </span>
        <span className="text-slate-300 dark:text-white/20">·</span>
        <span className="text-blue-500">
          <span className="text-lg">{aiScore}</span> {t("scoreAi")}
        </span>
      </div>

      {!over && (
        <p
          aria-live="polite"
          className="mb-3 text-center text-sm font-medium text-slate-600 dark:text-slate-300"
        >
          {playing ? t("aiThinking") : t("yourTurn")}
        </p>
      )}

      <div className="mb-6 grid grid-cols-3 gap-2 rounded-2xl border border-slate-200/80 bg-white/80 p-3 backdrop-blur-xl dark:border-white/10 dark:bg-white/5 sm:p-4">
        {board.map((cell, idx) => {
          const inWinningLine = winningLine?.includes(idx) ?? false;
          return (
            <button
              key={idx}
              type="button"
              onClick={() => handleMove(idx)}
              disabled={over || playing || cell !== null}
              aria-label={cell ?? t("cellLabel", { position: idx + 1 })}
              className={cn(
                "flex aspect-square items-center justify-center rounded-xl border text-5xl font-black leading-none transition duration-150 motion-reduce:transition-none sm:text-6xl",
                inWinningLine
                  ? cell === "X"
                    ? "animate-win-pulse border-emerald-400 bg-emerald-50 ring-2 ring-emerald-400/60 dark:border-emerald-400/70 dark:bg-emerald-500/15"
                    : "animate-win-pulse border-rose-400 bg-rose-50 ring-2 ring-rose-400/60 dark:border-rose-400/70 dark:bg-rose-500/15"
                  : "border-slate-200 bg-white dark:border-white/10 dark:bg-white/10",
                cell === null &&
                  !over &&
                  "enabled:cursor-pointer enabled:hover:border-violet-300 enabled:hover:bg-violet-50 enabled:active:scale-95 disabled:cursor-wait dark:enabled:hover:border-violet-400/50 dark:enabled:hover:bg-white/15",
                over && winningLine && !inWinningLine && "opacity-50"
              )}
            >
              {cell && (
                <span
                  aria-hidden="true"
                  className={cn(
                    "animate-mark-in inline-block",
                    cell === "X" ? "text-red-500" : "text-blue-500"
                  )}
                >
                  {cell}
                </span>
              )}
            </button>
          );
        })}
      </div>

      {gameStatus === "in_progress" ? (
        <Link
          href="/"
          className="block text-center text-sm text-slate-500 hover:text-slate-900 dark:text-slate-400 dark:hover:text-white"
        >
          {t("backHome")}
        </Link>
      ) : (
        <GameResult
          gameKey="morpion"
          tone={RESULT_TONE[gameStatus]}
          title={t(gameStatus)}
          xp={xpEarned}
          notes={hitFreeLimit ? <p>{t("hitFreeLimit")}</p> : undefined}
          playAgainHref="/morpion"
          playAgainLabel={t("playAgain")}
          reveal={endedHere}
        />
      )}
    </div>
  );
}
