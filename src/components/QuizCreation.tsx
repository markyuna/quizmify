"use client";

import * as React from "react";
import axios from "axios";
import { useRouter } from "next/navigation";
import { useMutation } from "@tanstack/react-query";
import { useForm, useWatch } from "react-hook-form";
import { z } from "zod";
import { zodResolver } from "@hookform/resolvers/zod";
import { Loader2, Lock, Minus, PartyPopper, Plus, Puzzle, Sparkles, Zap, type LucideIcon } from "lucide-react";
import { useLocale, useTranslations } from "next-intl";

import { quizCreationSchema } from "@/schemas/form/quiz";
import { useToast } from "./ui/use-toast";
import { Button } from "./ui/button";
import { Input } from "./ui/input";
import LoadingQuestions from "./LoadingQuestions";
import TopicSuggestions from "./TopicSuggestions";
import {
  Form,
  FormControl,
  FormField,
  FormItem,
  FormLabel,
  FormMessage,
} from "./ui/form";
import { cn } from "@/lib/utils";
import { useGuestId } from "@/hooks/useGuestRound";
import { CATEGORIES, getCategoryBySlug } from "@/lib/categories";
import type { CategoryTopicLookupResponse } from "@/app/api/category-topics/lookup/route";
import type { CategoryTopicSuggestResponse } from "@/app/api/category-topics/suggest/route";

type QuizCreationProps = {
  topicParam: string;
  // A real category slug, only when the user arrived here via a category
  // catalog card (see /quiz/categoria/[slug]) -- see the categoryKnown
  // derivation below for why that hides the selector entirely.
  categoryParam?: string;
  // Prefilled by a "Rejouer" link (see buildQuizReplayHref) -- already
  // validated against quizCreationSchema by /quiz/page.tsx.
  difficultyParam?: QuizCreationInput["difficulty"];
  amountParam?: number;
  partyModeParam?: boolean;
  isGuest: boolean;
  // As known when the page was rendered; re-checked on mount below.
  initialIsPro: boolean;
  topicSuggestionsPromise: Promise<string[]>;
};

const GUEST_MAX_QUESTIONS = 5;

type QuizCreationInput = z.output<typeof quizCreationSchema>;

type CreateGameResponse = {
  gameId?: string;
};

type GameMode = {
  key: string;
  icon: LucideIcon;
  // Short enough for a third of a 320px-wide phone.
  label: string;
  name: string;
  description: string;
  active: boolean;
  activeClassName: string;
  locked?: boolean;
  onToggle: () => void;
};

const LABEL_CLASS = "text-sm font-semibold text-slate-700 dark:text-slate-200";
const TILE_CLASS =
  "flex min-w-0 flex-col items-center justify-center gap-0.5 rounded-2xl border px-1.5 py-2.5 text-center transition-all duration-200 motion-safe:active:scale-[0.97]";
const SELECTED_TILE_CLASS =
  "border-violet-400 bg-violet-50 text-violet-700 shadow-sm shadow-violet-200 dark:border-violet-500/50 dark:bg-violet-500/15 dark:text-violet-300 dark:shadow-none";
const IDLE_TILE_CLASS =
  "border-slate-200 bg-white/60 text-slate-700 hover:border-violet-300 hover:bg-white dark:border-white/10 dark:bg-white/5 dark:text-slate-200 dark:hover:border-violet-500/40 dark:hover:bg-white/10";
const STEPPER_CLASS =
  "flex h-10 w-10 items-center justify-center rounded-xl bg-slate-100 text-slate-600 transition hover:bg-slate-200 disabled:opacity-30 motion-safe:active:scale-95 dark:bg-white/10 dark:text-white dark:hover:bg-white/20";

export default function QuizCreation({
  topicParam,
  categoryParam = "",
  difficultyParam,
  amountParam,
  partyModeParam = false,
  isGuest,
  initialIsPro,
  topicSuggestionsPromise,
}: QuizCreationProps) {
  const router = useRouter();
  const { toast } = useToast();
  const t = useTranslations("QuizCreation");
  const tCategories = useTranslations("Categories");
  const locale = useLocale();
  // Mints/reads the quizmify_guest cookie so it exists before the first
  // POST /api/game -- the server reads it directly from the cookie, this
  // call is only here to guarantee it's set in time.
  useGuestId();

  const DIFFICULTIES = [
    { value: "easy" as const, label: t("difficultyEasy"), emoji: "🟢", desc: t("difficultyEasyDesc") },
    { value: "medium" as const, label: t("difficultyMedium"), emoji: "🟡", desc: t("difficultyMediumDesc") },
    { value: "hard" as const, label: t("difficultyHard"), emoji: "🔴", desc: t("difficultyHardDesc") },
  ];

  const [showLoader, setShowLoader] = React.useState(false);
  const [finished, setFinished] = React.useState(false);
  const [isPro, setIsPro] = React.useState(initialIsPro);
  // Purely a client-side routing choice (which play screen to land on after
  // creation) -- not part of quizCreationSchema, so it isn't sent to the
  // backend and doesn't affect how the game/questions are generated.
  // Mutually exclusive with puzzleMode: party mode always lands on the
  // party screen, which doesn't render the puzzle reveal.
  const [partyMode, setPartyMode] = React.useState(partyModeParam && !isGuest);
  const [selectedCategorySlug, setSelectedCategorySlug] = React.useState("");
  // True only while selectedCategorySlug came from the similarity fallback
  // below, not a real catalog match or a manual pick -- drives the
  // "suggested" hint, and clears the instant the player touches the select.
  const [isSuggestedCategory, setIsSuggestedCategory] = React.useState(false);
  const [categoryLookup, setCategoryLookup] = React.useState<{
    exists: boolean;
    categoryName: string | null;
  } | null>(null);
  const navigationTimeoutRef = React.useRef<ReturnType<typeof setTimeout> | null>(null);

  React.useEffect(() => {
    return () => {
      if (navigationTimeoutRef.current) clearTimeout(navigationTimeoutRef.current);
    };
  }, []);

  // Defense-in-depth: a stale (bfcache/back-forward) client render of this
  // form must not be trusted. Re-check the real cap against the server on
  // every mount — in the background, since /quiz/page.tsx already checked it
  // before rendering and POST /api/game enforces it anyway. Guests skip it:
  // that route requires a session.
  React.useEffect(() => {
    if (isGuest) return;

    let cancelled = false;

    axios
      .get<{ eligible: boolean; isPro: boolean }>("/api/game/eligibility")
      .then((res) => {
        if (cancelled) return;
        if (!res.data.eligible) {
          router.replace("/upgrade?limit=true");
          return;
        }
        setIsPro(res.data.isPro);
      })
      .catch(() => {
        // Keep what the server rendered with.
      });

    return () => {
      cancelled = true;
    };
  }, [router, isGuest]);

  const normalizedTopic =
    topicParam && topicParam !== "undefined" && topicParam !== "null"
      ? topicParam
      : "";

  const form = useForm<QuizCreationInput>({
    resolver: zodResolver(quizCreationSchema),
    defaultValues: {
      topic: normalizedTopic,
      // Clamped like the +/- stepper below, so a guest can't arrive with
      // more than the guest cap prefilled.
      amount: Math.min(amountParam ?? 5, isGuest ? GUEST_MAX_QUESTIONS : 20),
      difficulty: difficultyParam ?? "easy",
      type: "mcq",
      isTimed: false,
      puzzleMode: false,
      categorySlug: "",
    },
  });

  const amount = useWatch({ control: form.control, name: "amount" });
  const puzzleMode = useWatch({ control: form.control, name: "puzzleMode" });
  const isTimed = useWatch({ control: form.control, name: "isTimed" }) ?? false;
  const topicValue = useWatch({ control: form.control, name: "topic" }) ?? "";

  // True whenever the player arrived via a category context (a real
  // categoryParam) -- we already know its category, so the selector below
  // stays hidden and the category is associated automatically. Two arrival
  // shapes share this flag:
  //  - CategoryQuizCard prefills both topic and category (an existing
  //    catalog topic): editing the prefilled topic away makes it a
  //    genuinely different quiz, so it falls back to the normal
  //    lookup/selector flow.
  //  - CategoryQuizList's "create a custom quiz about this topic" CTA
  //    prefills only category, no topic -- the player is meant to type a
  //    brand new topic within that category, so typing must not undo
  //    categoryKnown.
  const hasPrefilledTopic = normalizedTopic !== "";
  const categoryKnown =
    categoryParam !== "" && (!hasPrefilledTopic || topicValue === normalizedTopic);

  // Debounced "is this topic already in the catalog?" check that drives the
  // selector's default selection and its "already in X" hint -- see
  // /api/category-topics/lookup. Runs for guests too (category is now
  // required for every quiz, not just for the CategoryTopic-publish side
  // effect at /api/quiz/submit) -- skipped only once categoryKnown is true.
  React.useEffect(() => {
    if (categoryKnown) return;

    const trimmedTopic = topicValue.trim();
    if (!trimmedTopic) {
      setCategoryLookup(null);
      setSelectedCategorySlug("");
      setIsSuggestedCategory(false);
      return;
    }

    let cancelled = false;
    const handle = setTimeout(() => {
      axios
        .get<CategoryTopicLookupResponse>("/api/category-topics/lookup", {
          params: { topic: trimmedTopic, locale },
        })
        .then((res) => {
          if (cancelled) return;
          setCategoryLookup({ exists: res.data.exists, categoryName: res.data.categoryName });

          if (res.data.exists && res.data.categorySlug) {
            setSelectedCategorySlug(res.data.categorySlug);
            setIsSuggestedCategory(false);
            return;
          }

          // No exact catalog match -- try a similarity-based guess instead
          // of leaving the selector empty. Separate endpoint from the exact
          // lookup above on purpose, see /api/category-topics/suggest's
          // doc comment.
          axios
            .get<CategoryTopicSuggestResponse>("/api/category-topics/suggest", {
              params: { topic: trimmedTopic, locale },
            })
            .then((suggestRes) => {
              if (cancelled) return;
              setSelectedCategorySlug(suggestRes.data.categorySlug ?? "");
              setIsSuggestedCategory(suggestRes.data.categorySlug !== null);
            })
            .catch(() => {
              if (!cancelled) {
                setSelectedCategorySlug("");
                setIsSuggestedCategory(false);
              }
            });
        })
        .catch(() => {
          if (!cancelled) setCategoryLookup(null);
        });
    }, 400);

    return () => {
      cancelled = true;
      clearTimeout(handle);
    };
  }, [topicValue, isGuest, categoryKnown, locale]);

  // What gets sent to POST /api/game -- either the category we already knew
  // (from category context) or whatever the player picked/accepted in the
  // selector below. /api/game persists this onto the Game row, which is what
  // /api/quiz/submit later reads back to publish the CategoryTopic -- see
  // Game.categorySlug in prisma/schema.prisma.
  const effectiveCategorySlug = categoryKnown ? categoryParam : selectedCategorySlug;

  const puzzleModeDisabledForCategory =
    effectiveCategorySlug !== "" && getCategoryBySlug(effectiveCategorySlug)?.puzzleModeDisabled === true;

  // categorySlug isn't a real registered <FormField> below (the <select> is
  // driven by the plain selectedCategorySlug/categoryParam state above, not
  // form.control) -- sync it into RHF's own tracked value here so
  // zodResolver's required-categorySlug check actually has something to
  // validate against on submit, instead of always seeing undefined.
  // shouldValidate only once the form's already been submitted at least
  // once -- otherwise a plain setValue() never clears the "required" error
  // it left behind (picking a category after a blocked submit wouldn't make
  // the hint go away), but validating from the very first render would nag
  // the player before they've even tried to submit.
  React.useEffect(() => {
    form.setValue("categorySlug", effectiveCategorySlug, { shouldValidate: form.formState.isSubmitted });
  }, [effectiveCategorySlug, form]);

  // Mirrors the partyMode/puzzleMode mutual-exclusivity reset elsewhere in
  // this form -- if the effective category resolves (or changes) after the
  // toggle was already on, force it back off instead of silently submitting
  // a request the server will reject.
  React.useEffect(() => {
    if (puzzleModeDisabledForCategory) form.setValue("puzzleMode", false);
  }, [puzzleModeDisabledForCategory, form]);

  const { mutate: createGame, isPending } = useMutation({
    mutationFn: async (values: QuizCreationInput) => {
      const response = await axios.post<CreateGameResponse>("/api/game", values);
      return response.data;
    },
    onSuccess: (data) => {
      if (!data?.gameId) {
        setShowLoader(false);
        toast({
          title: t("errorTitle"),
          description: t("errorNoGameId"),
          variant: "destructive",
        });
        return;
      }

      setFinished(true);

      const destination =
        partyMode && !puzzleMode ? `/play/party/${data.gameId}` : `/play/mcq/${data.gameId}`;
      navigationTimeoutRef.current = setTimeout(() => {
        router.push(destination);
      }, 800);
    },
    onError: (error) => {
      setShowLoader(false);

      if (axios.isAxiosError(error)) {
        const errorCode = (error.response?.data as { error?: string } | undefined)?.error;

        if (error.response?.status === 403 && errorCode === "FREE_LIMIT_REACHED") {
          toast({
            title: t("freeLimitTitle"),
            description: t("freeLimitDescription"),
            variant: "destructive",
          });
          router.push("/upgrade");
          return;
        }

        if (error.response?.status === 403 && errorCode === "GUEST_LIMIT_REACHED") {
          toast({
            title: t("guestLimitTitle"),
            description: t("guestLimitDescription"),
            variant: "destructive",
          });
          return;
        }

        if (errorCode === "TOO_MANY_QUIZZES") {
          toast({
            title: t("tooManyQuizzesTitle"),
            description: t("tooManyQuizzesDescription"),
            variant: "destructive",
          });
          return;
        }

        if (error.response?.status === 403 && errorCode === "PUZZLE_REQUIRES_PRO") {
          toast({
            title: t("puzzleRequiresProTitle"),
            description: t("puzzleRequiresProDescription"),
            variant: "destructive",
          });
          router.push("/upgrade");
          return;
        }

        if (errorCode === "PUZZLE_TOPIC_BLOCKED") {
          toast({
            title: t("errorTitle"),
            description: t("errorPuzzleTopicBlocked"),
            variant: "destructive",
          });
          return;
        }

        if (
          errorCode === "PUZZLE_IMAGE_GENERATION_FAILED" ||
          errorCode === "PUZZLE_IMAGE_STORAGE_UNAVAILABLE"
        ) {
          toast({
            title: t("errorTitle"),
            description: t("errorPuzzleImageFailed"),
            variant: "destructive",
          });
          return;
        }

        toast({
          title: t("errorTitle"),
          description: errorCode ?? t("errorUnableToCreate"),
          variant: "destructive",
        });
        return;
      }

      toast({
        title: t("errorTitle"),
        description: t("errorGeneric"),
        variant: "destructive",
      });
    },
  });

  const onSubmit = (values: QuizCreationInput) => {
    setShowLoader(true);
    createGame({ ...values, categorySlug: effectiveCategorySlug });
  };

  if (showLoader) {
    return <LoadingQuestions finished={finished} />;
  }

  const maxAmount = isGuest ? GUEST_MAX_QUESTIONS : 20;

  const modes: GameMode[] = [
    {
      key: "timed",
      icon: Zap,
      label: t("timedModeShort"),
      name: t("timedModeLabel"),
      description: t("timedModeDesc"),
      active: isTimed,
      activeClassName:
        "border-amber-400 bg-amber-50 text-amber-700 dark:border-amber-500/50 dark:bg-amber-500/15 dark:text-amber-300",
      onToggle: () => form.setValue("isTimed", !isTimed),
    },
  ];
  if (!isGuest) {
    modes.push({
      key: "party",
      icon: PartyPopper,
      label: t("partyModeShort"),
      name: t("partyModeLabel"),
      description: t("partyModeDesc"),
      active: partyMode,
      activeClassName:
        "border-fuchsia-400 bg-fuchsia-50 text-fuchsia-700 dark:border-fuchsia-500/50 dark:bg-fuchsia-500/15 dark:text-fuchsia-300",
      onToggle: () => {
        if (!partyMode) form.setValue("puzzleMode", false);
        setPartyMode(!partyMode);
      },
    });
    if (!puzzleModeDisabledForCategory) {
      modes.push({
        key: "puzzle",
        icon: Puzzle,
        label: t("puzzleModeShort"),
        name: t("puzzleModeLabel"),
        description: t("puzzleModeDesc"),
        active: isPro && puzzleMode === true,
        locked: !isPro,
        activeClassName:
          "border-emerald-400 bg-emerald-50 text-emerald-700 dark:border-emerald-500/50 dark:bg-emerald-500/15 dark:text-emerald-300",
        onToggle: () => {
          if (!isPro) {
            router.push("/upgrade");
            return;
          }
          form.setValue("puzzleMode", !puzzleMode);
          if (!puzzleMode) setPartyMode(false);
        },
      });
    }
  }
  const activeModes = modes.filter((mode) => mode.active);

  return (
    <div className="mx-auto w-full max-w-lg lg:max-w-4xl">
      <div className="mb-4 text-center">
        <h1 className="text-2xl font-black tracking-tight text-slate-900 dark:text-white sm:text-3xl">
          {t("title")}
        </h1>
        <p className="mt-1 text-sm text-slate-500 dark:text-slate-400">{t("subtitle")}</p>
      </div>

      <Form {...form}>
        <form onSubmit={form.handleSubmit(onSubmit)}>
          <div className="grid gap-4 rounded-[1.75rem] border border-slate-200/80 bg-white/80 p-4 shadow-xl shadow-slate-200/40 backdrop-blur-xl dark:border-white/10 dark:bg-white/5 dark:shadow-none sm:p-5 lg:grid-cols-2 lg:gap-8 lg:p-7">
            <div className="min-w-0 space-y-4">
              <FormField
                control={form.control}
                name="topic"
                render={({ field, fieldState }) => (
                  <FormItem>
                    <FormLabel className={LABEL_CLASS}>{t("topicLabel")}</FormLabel>
                    <FormControl>
                      <Input
                        placeholder={t("topicPlaceholder")}
                        {...field}
                        value={field.value ?? ""}
                        className="h-12 rounded-2xl border-slate-200 bg-white/80 text-slate-900 placeholder:text-slate-400 focus:border-violet-400 focus:ring-violet-400/20 dark:border-white/10 dark:bg-white/5 dark:text-white dark:placeholder:text-slate-500"
                      />
                    </FormControl>
                    <React.Suspense fallback={<div className="h-9" />}>
                      <TopicSuggestions
                        topicsPromise={topicSuggestionsPromise}
                        onPick={(topic) =>
                          form.setValue("topic", topic, { shouldValidate: form.formState.isSubmitted })
                        }
                      />
                    </React.Suspense>
                    <FormMessage>
                      {fieldState.error && t(fieldState.error.type === "too_big" ? "topicTooLong" : "topicRequired")}
                    </FormMessage>
                  </FormItem>
                )}
              />

              {!categoryKnown && (
                <FormItem>
                  <FormLabel className={LABEL_CLASS}>{t("categoryLabel")}</FormLabel>
                  <FormControl>
                    <select
                      value={selectedCategorySlug}
                      onChange={(event) => {
                        setSelectedCategorySlug(event.target.value);
                        setIsSuggestedCategory(false);
                      }}
                      className="h-12 w-full rounded-2xl border border-slate-200 bg-white/80 px-3 text-base text-slate-900 focus:border-violet-400 focus:outline-none focus:ring-2 focus:ring-violet-400/20 dark:border-white/10 dark:bg-white/5 dark:text-white sm:text-sm"
                    >
                      {/* Solid (non-alpha) colors, not the select's own
                          dark:bg-white/5 -- a native <option> popup is
                          rendered by the OS/browser chrome, not composited
                          over the page background, so a translucent bg
                          resolves against a light popup surface regardless
                          of theme: dark:text-white then renders white-on-
                          near-white until the browser's own hover highlight
                          kicks in. */}
                      <option value="" disabled className="bg-white text-slate-900 dark:bg-slate-900 dark:text-white">
                        {t("categoryPlaceholder")}
                      </option>
                      {CATEGORIES.map((category) => (
                        <option
                          key={category.slug}
                          value={category.slug}
                          className="bg-white text-slate-900 dark:bg-slate-900 dark:text-white"
                        >
                          {category.icon} {tCategories(`${category.slug}.name`)}
                        </option>
                      ))}
                    </select>
                  </FormControl>
                  {categoryLookup?.exists && categoryLookup.categoryName && (
                    <p className="text-xs text-slate-500 dark:text-slate-400">
                      {t("categoryAlreadyIn", { category: categoryLookup.categoryName })}
                    </p>
                  )}
                  {isSuggestedCategory && selectedCategorySlug !== "" && (
                    <p className="text-xs text-violet-600 dark:text-violet-400">{t("categorySuggestedHint")}</p>
                  )}
                  {form.formState.errors.categorySlug && (
                    <p className="text-xs font-medium text-red-500 dark:text-red-400">{t("categoryRequiredHint")}</p>
                  )}
                </FormItem>
              )}
            </div>

            <div className="min-w-0 space-y-4">
              <FormField
                control={form.control}
                name="difficulty"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel className={LABEL_CLASS}>{t("difficultyLabel")}</FormLabel>
                    <FormControl>
                      <div className="grid grid-cols-3 gap-2">
                        {DIFFICULTIES.map(({ value, label, emoji, desc }) => {
                          const selected = field.value === value;
                          return (
                            <button
                              key={value}
                              type="button"
                              aria-pressed={selected}
                              onClick={() => field.onChange(value)}
                              className={cn(TILE_CLASS, selected ? SELECTED_TILE_CLASS : IDLE_TILE_CLASS)}
                            >
                              <span className="text-lg leading-6" aria-hidden="true">
                                {emoji}
                              </span>
                              <span className="text-sm font-bold leading-5">{label}</span>
                              <span className="text-[11px] leading-4 text-slate-500 dark:text-slate-400">{desc}</span>
                            </button>
                          );
                        })}
                      </div>
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />

              <FormField
                control={form.control}
                name="amount"
                render={({ field }) => (
                  <FormItem>
                    <div className="flex items-center justify-between gap-3">
                      <span className={LABEL_CLASS}>{t("amountLabel")}</span>
                      <div className="flex shrink-0 items-center gap-1 rounded-2xl border border-slate-200 bg-white/80 p-1 dark:border-white/10 dark:bg-white/5">
                        <button
                          type="button"
                          aria-label={t("fewerQuestions")}
                          onClick={() => field.onChange(Math.max(1, field.value - 1))}
                          disabled={field.value <= 1}
                          className={STEPPER_CLASS}
                        >
                          <Minus className="h-4 w-4" aria-hidden="true" />
                        </button>
                        <span
                          aria-live="polite"
                          className="w-10 text-center text-xl font-black tabular-nums text-slate-900 dark:text-white"
                        >
                          {field.value}
                        </span>
                        <button
                          type="button"
                          aria-label={t("moreQuestions")}
                          onClick={() => field.onChange(Math.min(maxAmount, field.value + 1))}
                          disabled={field.value >= maxAmount}
                          className={STEPPER_CLASS}
                        >
                          <Plus className="h-4 w-4" aria-hidden="true" />
                        </button>
                      </div>
                    </div>
                    <FormMessage />
                  </FormItem>
                )}
              />

              <div role="group" aria-label={t("modesLabel")} className="space-y-2">
                <p className={LABEL_CLASS}>{t("modesLabel")}</p>
                <div className="grid grid-cols-3 gap-2">
                  {modes.map(({ key, icon: Icon, label, name, active, locked, activeClassName, onToggle }) => (
                    <button
                      key={key}
                      type="button"
                      aria-pressed={active}
                      aria-label={locked ? `${name} (${t("puzzleModeProBadge")})` : name}
                      onClick={onToggle}
                      className={cn(TILE_CLASS, "relative", active ? activeClassName : IDLE_TILE_CLASS)}
                    >
                      <Icon className="h-5 w-5" aria-hidden="true" />
                      <span className="text-xs font-bold leading-4">{label}</span>
                      {locked && (
                        <span className="absolute right-1 top-1 inline-flex items-center gap-0.5 rounded-full bg-violet-100 px-1.5 py-0.5 text-[10px] font-bold uppercase leading-3 text-violet-700 dark:bg-violet-500/20 dark:text-violet-300">
                          <Lock className="h-2.5 w-2.5" aria-hidden="true" />
                          {t("puzzleModeProBadge")}
                        </span>
                      )}
                    </button>
                  ))}
                </div>
                <div aria-live="polite" className="space-y-1 text-xs leading-4 text-slate-500 dark:text-slate-400">
                  {activeModes.length === 0 ? (
                    <p>{t("modesHint")}</p>
                  ) : (
                    activeModes.map(({ key, name, description }) => (
                      <p key={key}>
                        <span className="font-semibold text-slate-700 dark:text-slate-200">{name}</span> · {description}
                      </p>
                    ))
                  )}
                </div>
              </div>

              {isGuest && (
                <p className="text-xs font-medium text-slate-500 dark:text-slate-400">{t("guestNotice")}</p>
              )}
            </div>
          </div>

          {/* Pinned to the bottom edge below lg, so it's always in view. Must
              stay outside the card: its backdrop-blur would pin the bar to
              the card instead of the screen. */}
          <div
            data-bottom-bar="lg"
            className="fixed inset-x-0 bottom-[var(--app-nav-height)] z-10 flex h-[var(--bottom-bar-height)] items-start border-t border-slate-200/80 bg-white/90 px-4 pt-3 backdrop-blur-xl dark:border-white/10 dark:bg-slate-950/90 lg:static lg:mt-5 lg:h-auto lg:border-0 lg:bg-transparent lg:p-0 lg:backdrop-blur-none lg:dark:bg-transparent"
          >
            <Button
              disabled={isPending}
              type="submit"
              className="mx-auto h-13 w-full max-w-lg text-base font-bold disabled:opacity-60 lg:max-w-md"
            >
              {isPending ? (
                <>
                  <Loader2 className="mr-2 h-4 w-4 animate-spin" aria-hidden="true" />
                  {t("creating")}
                </>
              ) : (
                <>
                  <Sparkles className="mr-2 h-4 w-4" aria-hidden="true" />
                  {t("generate")} {amount} {amount !== 1 ? t("questionPlural") : t("questionSingular")}
                </>
              )}
            </Button>
          </div>
        </form>
      </Form>
    </div>
  );
}
