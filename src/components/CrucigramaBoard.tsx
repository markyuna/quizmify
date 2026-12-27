"use client";

import * as React from "react";
import Link from "next/link";
import { useTranslations } from "next-intl";
import { motion, useReducedMotion } from "framer-motion";
import { ChevronLeft, ChevronRight, Loader2 } from "lucide-react";

import { cn } from "@/lib/utils";
import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { useToast } from "@/components/ui/use-toast";
import GameResult from "@/components/games/GameResult";
import { entryCellKeys, type ClientCrossword } from "@/lib/crucigrama/grid";
import { scrollPageBy } from "@/lib/pageScroll";

type WordResult = { number: number; direction: "across" | "down"; correct: boolean };

type Props = {
  gameId: string;
  topic: string;
  difficulty: string;
  initialStatus: "in_progress" | "completed" | "revealed";
  xpEarned: number;
  puzzle: ClientCrossword;
};

const keyOf = (r: number, c: number) => `${r},${c}`;
const entryIdOf = (n: number, d: "across" | "down") => `${n}-${d}`;
const setWithout = (s: Set<string>, id: string) => {
  const next = new Set(s);
  next.delete(id);
  return next;
};

// Per-word feedback timings.
const WRONG_CLEAR_MS = 650; // red shake/flash, then wipe the word
const SOLVED_PULSE_MS = 450; // green scale-pop, then settle

// Shared cell palettes -- reused by the live per-word feedback and by the
// green (found) / red (missed) marking of a revealed grid.
const CELL_CORRECT =
  "border-emerald-400 bg-emerald-50 text-emerald-800 dark:border-emerald-500/60 dark:bg-emerald-500/15 dark:text-emerald-100";
const CELL_WRONG =
  "border-rose-400 bg-rose-50 text-rose-800 dark:border-rose-500/60 dark:bg-rose-500/15 dark:text-rose-100";
const CELL_NEUTRAL =
  "border-slate-300 bg-slate-100 text-slate-700 dark:border-slate-600 dark:bg-slate-700/50 dark:text-slate-200";

type Direction = "across" | "down";
const otherDirection = (d: Direction): Direction => (d === "across" ? "down" : "across");

// Largest a cell gets on a wide screen; on a phone the grid shrinks to the
// screen instead of scrolling sideways.
const maxCellPx = (columns: number) => (columns > 12 ? 36 : columns > 9 ? 40 : 44);

const CLUE_ARROW =
  "flex min-h-11 w-11 shrink-0 items-center justify-center rounded-xl text-violet-700 transition duration-150 hover:bg-violet-100 active:scale-90 disabled:opacity-40 motion-reduce:transition-none dark:text-violet-200 dark:hover:bg-violet-500/20";

// Keeps the focus (and a phone's keyboard) in the grid while a button is pressed.
const keepFocus = (e: React.MouseEvent) => e.preventDefault();

export default function CrucigramaBoard({ gameId, topic, initialStatus, xpEarned, puzzle }: Props) {
  const t = useTranslations("CrucigramaPage");
  const { toast } = useToast();

  const cellSet = React.useMemo(
    () => new Set(puzzle.cells.map((c) => keyOf(c.row, c.col))),
    [puzzle.cells]
  );
  const numberAt = React.useMemo(() => {
    const m = new Map<string, number>();
    for (const c of puzzle.cells) if (c.number) m.set(keyOf(c.row, c.col), c.number);
    return m;
  }, [puzzle.cells]);

  const [values, setValues] = React.useState<Record<string, string>>({});
  const [active, setActive] = React.useState<{ row: number; col: number } | null>(null);
  const [direction, setDirection] = React.useState<"across" | "down">("across");
  const [status, setStatus] = React.useState<"in_progress" | "completed" | "revealed">(
    initialStatus
  );
  const [earnedXp, setEarnedXp] = React.useState(xpEarned);
  const [wordResults, setWordResults] = React.useState<WordResult[]>([]);
  const [checking, setChecking] = React.useState(false);
  const [showRevealConfirm, setShowRevealConfirm] = React.useState(false);
  const [revealing, setRevealing] = React.useState(false);
  // Real-time per-word validation. `solvedEntries` is permanent (its cells
  // lock read-only); `wrongEntries` / `pulseEntries` are transient anim flags.
  const [solvedEntries, setSolvedEntries] = React.useState<Set<string>>(new Set());
  const [wrongEntries, setWrongEntries] = React.useState<Set<string>>(new Set());
  const [pulseEntries, setPulseEntries] = React.useState<Set<string>>(new Set());
  const inputRefs = React.useRef<Record<string, HTMLInputElement | null>>({});
  const clueBarRef = React.useRef<HTMLDivElement>(null);
  const reduceMotion = useReducedMotion() ?? false;

  const navTimeout = React.useRef<ReturnType<typeof setTimeout> | null>(null);
  const timersRef = React.useRef<Set<ReturnType<typeof setTimeout>>>(new Set());
  const later = React.useCallback((fn: () => void, ms: number) => {
    const id = setTimeout(() => {
      timersRef.current.delete(id);
      fn();
    }, ms);
    timersRef.current.add(id);
  }, []);

  React.useEffect(
    () => () => {
      if (navTimeout.current) clearTimeout(navTimeout.current);
      for (const id of timersRef.current) clearTimeout(id);
      timersRef.current.clear();
    },
    []
  );

  // "number-direction" -> its cell keys; used both to expand solved/wrong
  // sets to cells and to detect which word(s) a filled cell just completed.
  const cellsByEntry = React.useMemo(() => {
    const m = new Map<string, string[]>();
    for (const e of puzzle.entries) m.set(entryIdOf(e.number, e.direction), entryCellKeys(e));
    return m;
  }, [puzzle.entries]);

  const expandToCells = React.useCallback(
    (ids: Set<string>) => {
      const s = new Set<string>();
      for (const id of ids) for (const k of cellsByEntry.get(id) ?? []) s.add(k);
      return s;
    },
    [cellsByEntry]
  );
  const solvedCells = React.useMemo(
    () => expandToCells(solvedEntries),
    [expandToCells, solvedEntries]
  );
  const wrongCells = React.useMemo(() => expandToCells(wrongEntries), [expandToCells, wrongEntries]);
  const pulseCells = React.useMemo(() => expandToCells(pulseEntries), [expandToCells, pulseEntries]);

  const solvedEntriesRef = React.useRef(solvedEntries);
  React.useEffect(() => {
    solvedEntriesRef.current = solvedEntries;
  }, [solvedEntries]);

  // Read by in-flight per-word checks so a response that lands *after* the
  // grid was revealed can't mutate solved/wrong sets or wipe a cell.
  const statusRef = React.useRef(status);
  React.useEffect(() => {
    statusRef.current = status;
  }, [status]);

  const across = puzzle.entries.filter((e) => e.direction === "across");
  const down = puzzle.entries.filter((e) => e.direction === "down");
  const resultFor = (n: number, d: "across" | "down") =>
    wordResults.find((w) => w.number === n && w.direction === d)?.correct;

  // Which word(s) each cell belongs to, and the order the clue arrows walk
  // them in -- the same order as the two lists under the grid.
  const entriesAt = React.useMemo(() => {
    const m = new Map<string, Partial<Record<Direction, string>>>();
    for (const [id, keys] of cellsByEntry) {
      const dir = id.endsWith("-down") ? "down" : "across";
      for (const k of keys) m.set(k, { ...m.get(k), [dir]: id });
    }
    return m;
  }, [cellsByEntry]);
  const entryById = React.useMemo(
    () => new Map(puzzle.entries.map((e) => [entryIdOf(e.number, e.direction), e])),
    [puzzle.entries]
  );
  const orderedIds = [...across, ...down].map((e) => entryIdOf(e.number, e.direction));

  const activeAt = active ? entriesAt.get(keyOf(active.row, active.col)) : undefined;
  const activeEntryId = activeAt?.[direction] ?? activeAt?.[otherDirection(direction)] ?? null;
  const activeEntry = activeEntryId ? entryById.get(activeEntryId) : undefined;
  const activeWordCells = React.useMemo(
    () => new Set(activeEntryId ? cellsByEntry.get(activeEntryId) : []),
    [activeEntryId, cellsByEntry]
  );

  const focusCell = React.useCallback((r: number, c: number) => {
    inputRefs.current[keyOf(r, c)]?.focus();
    setActive({ row: r, col: c });
  }, []);

  // The clue of the word being typed sits right above the grid. When the page
  // has scrolled it under the site header, bring it back -- but only if the
  // cell being typed in stays on screen too (a phone's keyboard takes half of it).
  const showClueBar = React.useCallback((cell: HTMLElement) => {
    const bar = clueBarRef.current;
    if (!bar) return;
    const top = (document.querySelector("header")?.getBoundingClientRect().bottom ?? 0) + 8;
    const barTop = bar.getBoundingClientRect().top;
    if (barTop >= top) return;
    const viewport = window.visualViewport?.height ?? window.innerHeight;
    if (cell.getBoundingClientRect().bottom - barTop + top > viewport) return;
    scrollPageBy(barTop - top);
  }, []);

  function handleFocus(r: number, c: number, cell: HTMLElement) {
    setActive({ row: r, col: c });
    // A cell that only belongs to a word in the other direction turns the typing direction.
    const at = entriesAt.get(keyOf(r, c));
    if (at && !at[direction]) setDirection(otherDirection(direction));
    showClueBar(cell);
    // Once more when a phone's keyboard has finished opening and the page has settled.
    later(() => {
      if (document.activeElement === cell) showClueBar(cell);
    }, 350);
  }

  /** Moves to a word: its first empty cell, or its first cell still open. */
  function goToEntry(id: string) {
    const entry = entryById.get(id);
    const keys = cellsByEntry.get(id) ?? [];
    if (!entry || keys.length === 0) return;
    const target =
      keys.find((k) => !solvedCells.has(k) && !values[k]) ??
      keys.find((k) => !solvedCells.has(k)) ??
      keys[0];
    const [r, c] = target.split(",").map(Number);
    setDirection(entry.direction);
    focusCell(r, c);
  }

  /** Previous / next word that isn't solved yet, wrapping around. */
  function moveClue(delta: 1 | -1) {
    const count = orderedIds.length;
    const from = activeEntryId ? orderedIds.indexOf(activeEntryId) : delta === 1 ? -1 : 0;
    for (let i = 1; i <= count; i++) {
      const id = orderedIds[(((from + delta * i) % count) + count) % count];
      if (!solvedEntries.has(id)) return goToEntry(id);
    }
  }

  const inFlightRef = React.useRef<Set<string>>(new Set());
  const prevCompleteRef = React.useRef<Set<string>>(new Set());

  const checkWord = React.useCallback(
    async (id: string, snapshot: Record<string, string>) => {
      const [numStr, dir] = id.split("-") as [string, "across" | "down"];
      inFlightRef.current.add(id);
      try {
        const res = await fetch(`/api/crucigrama/${gameId}/check-word`, {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ number: Number(numStr), direction: dir, cells: snapshot }),
        });
        if (!res.ok) return; // silent -- the manual "Comprobar" button is the backstop
        const data = (await res.json()) as { correct: boolean };
        if (statusRef.current !== "in_progress") return; // grid was revealed/solved mid-flight
        if (data.correct) {
          setSolvedEntries((s) => new Set(s).add(id));
          setPulseEntries((p) => new Set(p).add(id));
          later(() => setPulseEntries((p) => setWithout(p, id)), SOLVED_PULSE_MS);
        } else {
          setWrongEntries((w) => new Set(w).add(id));
          later(() => {
            setWrongEntries((w) => setWithout(w, id));
            const keys = cellsByEntry.get(id) ?? [];
            // keep any cell that also belongs to an already-solved crossing word
            const locked = new Set<string>();
            for (const sid of solvedEntriesRef.current)
              for (const k of cellsByEntry.get(sid) ?? []) locked.add(k);
            setValues((v) => {
              const next = { ...v };
              for (const k of keys) if (!locked.has(k)) delete next[k];
              return next;
            });
            const [fr, fc] = (keys[0] ?? "0,0").split(",").map(Number);
            setDirection(dir);
            focusCell(fr, fc);
          }, WRONG_CLEAR_MS);
        }
      } catch {
        // network error -- ignore, the manual check still works
      } finally {
        inFlightRef.current.delete(id);
      }
    },
    [gameId, cellsByEntry, later, focusCell]
  );

  // Fire a per-word check the moment every cell of a word is filled. A
  // crossing letter can complete two words at once -- both fire. Skips words
  // already solved or with a check in flight, and words that were already
  // complete on the previous render (so it only fires on the transition).
  React.useEffect(() => {
    if (status !== "in_progress") return;
    const complete = new Set<string>();
    for (const [id, keys] of cellsByEntry) {
      if (keys.every((k) => (values[k] ?? "") !== "")) complete.add(id);
    }
    for (const id of complete) {
      if (prevCompleteRef.current.has(id) || solvedEntries.has(id) || inFlightRef.current.has(id)) {
        continue;
      }
      void checkWord(id, values);
    }
    prevCompleteRef.current = complete;
  }, [values, cellsByEntry, status, solvedEntries, checkWord]);

  const step = (r: number, c: number, dir: "across" | "down", back = false): [number, number] => {
    const d = back ? -1 : 1;
    return dir === "across" ? [r, c + d] : [r + d, c];
  };

  // Next cell along the word that can still be typed in, skipping the locked
  // letters of words already solved; null at the end of the word.
  const nextOpenCell = (r: number, c: number, dir: Direction, back = false) => {
    let [nr, nc] = step(r, c, dir, back);
    while (cellSet.has(keyOf(nr, nc))) {
      if (!solvedCells.has(keyOf(nr, nc))) return [nr, nc] as const;
      [nr, nc] = step(nr, nc, dir, back);
    }
    return null;
  };

  function handleChange(r: number, c: number, raw: string) {
    // The input holds up to two characters so that typing over a letter
    // replaces it: drop the letter that was there and keep the new one.
    const previous = values[keyOf(r, c)] ?? "";
    const typed = raw.length > 1 && previous ? raw.toUpperCase().replace(previous, "") || raw : raw;
    const ch = typed.slice(-1).toUpperCase();
    // Accept A-Z and Ñ only; the grid never shows accents.
    if (ch && ch !== "Ñ" && !(ch.length === 1 && ch >= "A" && ch <= "Z")) return;
    setValues((v) => ({ ...v, [keyOf(r, c)]: ch }));
    if (ch) {
      const next = nextOpenCell(r, c, direction);
      if (next) focusCell(next[0], next[1]);
    }
  }

  function handleKeyDown(e: React.KeyboardEvent, r: number, c: number) {
    if (e.key === "Backspace" && !values[keyOf(r, c)]) {
      const prev = nextOpenCell(r, c, direction, true);
      if (prev) {
        setValues((v) => ({ ...v, [keyOf(prev[0], prev[1])]: "" }));
        focusCell(prev[0], prev[1]);
      }
    } else if (e.key === "ArrowRight" && cellSet.has(keyOf(r, c + 1))) {
      setDirection("across");
      focusCell(r, c + 1);
    } else if (e.key === "ArrowLeft" && cellSet.has(keyOf(r, c - 1))) {
      setDirection("across");
      focusCell(r, c - 1);
    } else if (e.key === "ArrowDown" && cellSet.has(keyOf(r + 1, c))) {
      setDirection("down");
      focusCell(r + 1, c);
    } else if (e.key === "ArrowUp" && cellSet.has(keyOf(r - 1, c))) {
      setDirection("down");
      focusCell(r - 1, c);
    } else if (e.key === " ") {
      e.preventDefault();
      toggleDirection(r, c);
    }
  }

  // Only where two words cross: elsewhere there is no other direction to type in.
  function toggleDirection(r: number, c: number) {
    const at = entriesAt.get(keyOf(r, c));
    if (at?.across && at.down) setDirection(otherDirection);
  }

  async function handleCheck() {
    setChecking(true);
    try {
      const res = await fetch(`/api/crucigrama/${gameId}/submit`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ cells: values }),
      });
      if (!res.ok) throw new Error("submit failed");
      const data = (await res.json()) as {
        completed: boolean;
        xpEarned?: number;
        wordResults: WordResult[];
      };
      setWordResults(data.wordResults);
      if (data.completed) {
        setStatus("completed");
        setEarnedXp(data.xpEarned ?? earnedXp);
      } else {
        toast({ title: t("checkTitle"), description: t("checkKeepGoing") });
      }
    } catch {
      toast({ title: t("errorTitle"), description: t("errorGeneric"), variant: "destructive" });
    } finally {
      setChecking(false);
    }
  }

  async function handleReveal() {
    setRevealing(true);
    try {
      const res = await fetch(`/api/crucigrama/${gameId}/reveal`, { method: "POST" });
      if (!res.ok) throw new Error("reveal failed");
      const data = (await res.json()) as { solution: Record<string, string> };
      // Cancel any pending per-word animation/clear timers so a scheduled
      // "wrong" wipe can't delete solution letters after the reveal.
      for (const id of timersRef.current) clearTimeout(id);
      timersRef.current.clear();
      setWrongEntries(new Set());
      setPulseEntries(new Set());
      // Fill the whole grid with the solution and lock it. `solvedEntries`
      // is kept as-is: the cells of words the player actually found stay
      // emerald, every other (now-revealed) cell turns rose -- the grid and
      // the clue list both read green = found / red = missed.
      setValues(data.solution);
      setStatus("revealed");
      setShowRevealConfirm(false);
      toast({
        title: t("revealedTitle"),
        description: t("revealedStats", {
          found: solvedEntries.size,
          total: puzzle.entries.length,
        }),
      });
    } catch {
      toast({ title: t("errorTitle"), description: t("errorGeneric"), variant: "destructive" });
    } finally {
      setRevealing(false);
    }
  }

  const done = status === "completed" || status === "revealed";
  const revealed = status === "revealed";
  const directionLabel = (d: Direction) => (d === "across" ? t("across") : t("down"));

  return (
    <div className="space-y-4">
      <h1 className="text-xl font-bold text-slate-900 [overflow-wrap:anywhere] dark:text-white sm:text-2xl">
        {topic}
      </h1>

      {/* The clue of the word being typed, with arrows to move between words. */}
      {!done && (
        <div
          ref={clueBarRef}
          className="flex items-center gap-1 rounded-2xl border border-violet-200 bg-violet-50 p-1.5 dark:border-violet-500/30 dark:bg-violet-500/10"
        >
          <button
            type="button"
            aria-label={t("prevClue")}
            onMouseDown={keepFocus}
            onClick={() => moveClue(-1)}
            className={CLUE_ARROW}
          >
            <ChevronLeft className="h-5 w-5" aria-hidden="true" />
          </button>
          <div aria-live="polite" className="min-w-0 flex-1 py-1">
            {activeEntry ? (
              <>
                <p className="text-xs font-bold uppercase tracking-wide text-violet-700 dark:text-violet-300">
                  {activeEntry.number} · {directionLabel(activeEntry.direction)}
                  <span className="font-semibold normal-case tracking-normal text-slate-500 dark:text-slate-400">
                    {" "}
                    ({activeEntry.length})
                  </span>
                </p>
                <p className="text-sm font-semibold leading-5 text-slate-900 [overflow-wrap:anywhere] dark:text-white">
                  {activeEntry.clue}
                </p>
              </>
            ) : (
              <p className="text-sm leading-5 text-slate-600 dark:text-slate-300">{t("pickClue")}</p>
            )}
          </div>
          <button
            type="button"
            aria-label={t("nextClue")}
            onMouseDown={keepFocus}
            onClick={() => moveClue(1)}
            className={CLUE_ARROW}
          >
            <ChevronRight className="h-5 w-5" aria-hidden="true" />
          </button>
        </div>
      )}

      {/* The grid takes the width it is given: cells shrink on a phone rather
          than making the page scroll sideways. Letters stay at 16px, the size
          below which iOS zooms into a focused field. */}
      <div
        className="mx-auto grid w-full"
        style={{
          gridTemplateColumns: `repeat(${puzzle.width}, minmax(0, 1fr))`,
          gridTemplateRows: `repeat(${puzzle.height}, minmax(0, 1fr))`,
          maxWidth: puzzle.width * maxCellPx(puzzle.width),
          aspectRatio: `${puzzle.width} / ${puzzle.height}`,
        }}
      >
        {Array.from({ length: puzzle.height }).flatMap((_, r) =>
          Array.from({ length: puzzle.width }).map((__, c) => {
            const k = keyOf(r, c);
            if (!cellSet.has(k)) return <div key={k} />;
            const num = numberAt.get(k);
            const isActive = active?.row === r && active?.col === c;
            const inActiveWord = !done && activeWordCells.has(k);
            const solved = solvedCells.has(k);
            const wrong = wrongCells.has(k);
            const pulse = pulseCells.has(k);
            const cellAnim = reduceMotion
              ? undefined
              : wrong
                ? { x: [0, -6, 6, -4, 4, 0] }
                : pulse
                  ? { scale: [1, 1.08, 0.98, 1.03, 1] }
                  : undefined;
            return (
              <motion.div
                key={k}
                className={cn("relative min-w-0", isActive && "z-10")}
                animate={cellAnim}
                transition={
                  cellAnim ? { duration: wrong ? 0.5 : 0.35, ease: "easeInOut" } : undefined
                }
              >
                {num != null && (
                  <span className="pointer-events-none absolute left-0.5 top-px z-10 text-[7px] leading-none text-slate-500 dark:text-slate-400 min-[420px]:text-[9px]">
                    {num}
                  </span>
                )}
                <input
                  ref={(el) => {
                    inputRefs.current[k] = el;
                  }}
                  value={values[k] ?? ""}
                  disabled={done || solved}
                  maxLength={2}
                  autoComplete="off"
                  autoCapitalize="characters"
                  autoCorrect="off"
                  spellCheck={false}
                  inputMode="text"
                  enterKeyHint="next"
                  aria-label={t("cellAriaLabel", { row: r + 1, col: c + 1 })}
                  onChange={(e) => handleChange(r, c, e.target.value)}
                  onKeyDown={(e) => handleKeyDown(e, r, c)}
                  onFocus={(e) => handleFocus(r, c, e.currentTarget)}
                  onClick={() => {
                    if (isActive) toggleDirection(r, c);
                  }}
                  className={cn(
                    // The small top padding keeps the letter clear of the clue number on narrow cells.
                    "absolute inset-0 h-full w-full min-w-0 rounded-none border p-0 pt-[5px] text-center text-base font-bold uppercase leading-none caret-transparent transition-colors duration-150 focus:outline-none motion-reduce:transition-none min-[420px]:pt-0",
                    revealed
                      ? !values[k]
                        ? CELL_NEUTRAL // empty on a reloaded revealed game
                        : solved
                          ? CELL_CORRECT // word the player found
                          : CELL_WRONG // now-revealed cell the player missed
                      : solved
                        ? CELL_CORRECT
                        : wrong
                          ? CELL_WRONG
                          : cn(
                              "text-slate-900 dark:text-white",
                              isActive
                                ? "border-violet-500 bg-violet-300 ring-2 ring-inset ring-violet-500 dark:border-violet-400 dark:bg-violet-500/50 dark:ring-violet-400"
                                : inActiveWord
                                  ? "border-violet-300 bg-violet-100 dark:border-violet-500/50 dark:bg-violet-500/20"
                                  : "border-slate-300 bg-white dark:border-slate-600 dark:bg-slate-800"
                            )
                  )}
                />
              </motion.div>
            );
          })
        )}
      </div>

      {!done && (
        <div className="space-y-1">
          <Button
            onClick={handleCheck}
            disabled={checking || revealing}
            size="lg"
            className="h-12 w-full transition active:scale-[0.98] motion-reduce:transition-none"
          >
            {checking && <Loader2 className="mr-2 h-4 w-4 animate-spin" />}
            {t("checkButton")}
          </Button>
          <Button
            onClick={() => setShowRevealConfirm(true)}
            disabled={checking || revealing}
            variant="ghost"
            className="h-11 w-full text-slate-500 dark:text-slate-400"
          >
            {t("revealButton")}
          </Button>
        </div>
      )}

      {done && (
        <GameResult
          gameKey="crucigrama"
          tone={revealed ? "neutral" : "win"}
          title={revealed ? t("revealedTitle") : t("completedTitle")}
          detail={
            revealed ? (
              <>
                <p>{t("revealedStats", { found: solvedEntries.size, total: puzzle.entries.length })}</p>
                <p className="text-xs leading-5 text-slate-500 dark:text-slate-400">{t("revealedSubtitle")}</p>
              </>
            ) : undefined
          }
          xp={revealed ? 0 : earnedXp}
          playAgainHref="/crucigrama"
          playAgainLabel={t("playAgain")}
          reveal={initialStatus === "in_progress"}
        />
      )}

      <div className="grid gap-5 sm:grid-cols-2">
        {([
          ["across", across],
          ["down", down],
        ] as const).map(([dir, list]) => (
          <div key={dir}>
            <h2 className="mb-1.5 text-sm font-bold uppercase tracking-wide text-slate-500 dark:text-slate-400">
              {directionLabel(dir)}
            </h2>
            <ul className="space-y-0.5">
              {list.map((e) => {
                const id = entryIdOf(e.number, e.direction);
                // On a revealed grid every clue resolves: green if the
                // player had solved that word, red otherwise.
                const ok = solvedEntries.has(id) ? true : revealed ? false : resultFor(e.number, e.direction);
                const tone = cn(
                  ok === true && "text-emerald-600 dark:text-emerald-400",
                  ok === false && "text-rose-500 dark:text-rose-400",
                  ok === undefined && "text-slate-700 dark:text-slate-300"
                );
                const text = (
                  <>
                    <span className="font-bold">{e.number}.</span> {e.clue}{" "}
                    <span className="text-xs text-slate-500 dark:text-slate-400">({e.length})</span>
                  </>
                );
                return (
                  <li key={id}>
                    {done ? (
                      <p className={cn("px-2 py-1.5 text-sm leading-5 [overflow-wrap:anywhere]", tone)}>
                        {text}
                      </p>
                    ) : (
                      <button
                        type="button"
                        aria-current={id === activeEntryId ? "true" : undefined}
                        onClick={() => goToEntry(id)}
                        className={cn(
                          "min-h-9 w-full rounded-lg px-2 py-1.5 text-left text-sm leading-5 transition-colors duration-150 [overflow-wrap:anywhere] hover:bg-slate-100 motion-reduce:transition-none dark:hover:bg-white/10",
                          tone,
                          id === activeEntryId &&
                            "bg-violet-100 hover:bg-violet-100 dark:bg-violet-500/20 dark:hover:bg-violet-500/20"
                        )}
                      >
                        {text}
                      </button>
                    )}
                  </li>
                );
              })}
            </ul>
          </div>
        ))}
      </div>

      {!done && (
        <Link
          href="/"
          className="block text-center text-sm text-slate-500 hover:text-slate-900 dark:hover:text-white"
        >
          {t("backHome")}
        </Link>
      )}

      <Dialog
        open={showRevealConfirm}
        onOpenChange={(o) => {
          if (!revealing) setShowRevealConfirm(o);
        }}
      >
        <DialogContent className="sm:max-w-md">
          <DialogHeader>
            <DialogTitle>{t("revealConfirmTitle")}</DialogTitle>
            <DialogDescription>{t("revealConfirmBody")}</DialogDescription>
          </DialogHeader>
          <div className="flex flex-col gap-2">
            <Button
              onClick={handleReveal}
              disabled={revealing}
              variant="destructive"
              className="w-full"
            >
              {revealing && <Loader2 className="mr-2 h-4 w-4 animate-spin" />}
              {t("revealConfirmCta")}
            </Button>
            <Button
              variant="outline"
              onClick={() => setShowRevealConfirm(false)}
              disabled={revealing}
              className="w-full"
            >
              {t("revealConfirmCancel")}
            </Button>
          </div>
        </DialogContent>
      </Dialog>
    </div>
  );
}
