"use client";

import Link from "@/components/LocaleLink";
import { motion, MotionConfig, type Variants } from "framer-motion";
import {
  ArrowRight,
  CheckCircle2,
  Sparkles,
} from "lucide-react";
import { useTranslations } from "next-intl";

import { Button } from "@/components/ui/button";
import QuizSearchHero from "@/components/QuizSearchHero";

type HeroSectionProps = {
  isAuthenticated: boolean;
  popularTopics?: string[];
};

const fadeUp: Variants = {
  hidden: { opacity: 0, y: 16 },
  show: { opacity: 1, y: 0, transition: { duration: 0.5 } },
};

const staggerContainer: Variants = {
  hidden: {},
  show: { transition: { staggerChildren: 0.1 } },
};

export default function HeroSection({ isAuthenticated, popularTopics }: HeroSectionProps) {
  const t = useTranslations("Home");

  return (
    <MotionConfig reducedMotion="user">
      {/* No top padding: layout.tsx's <main> already clears the fixed
          Navbar. z-20 keeps the search suggestions above the next section. */}
      <section className="relative isolate z-20 lg:py-4">
        {/* Background depth: subtle dot grid + slow-drifting halos, all behind
            the content and never competing with it. */}
        <div
          className="pointer-events-none absolute inset-0 -z-10 opacity-40 dark:opacity-[0.12]"
          style={{
            backgroundImage: "radial-gradient(circle, rgba(100,116,139,0.35) 1px, transparent 1px)",
            backgroundSize: "28px 28px",
          }}
        />
        {/* As wide as the window and clipped there: the halos are wider than a phone. */}
        <div className="pointer-events-none absolute -inset-x-[calc(50vw-50%)] inset-y-0 -z-10 [overflow-x:clip]">
          <div className="relative mx-auto h-full max-w-7xl">
            <motion.div
              animate={{ x: [0, 30, 0], y: [0, 18, 0] }}
              transition={{ duration: 18, repeat: Infinity, ease: "easeInOut" }}
              className="glow absolute -top-30 left-1/2 h-132 w-132 -translate-x-1/2 text-violet-400/18 dark:text-violet-500/18"
            />
            <motion.div
              animate={{ x: [0, -25, 0], y: [0, 22, 0] }}
              transition={{ duration: 22, repeat: Infinity, ease: "easeInOut" }}
              className="glow absolute -right-16 -top-6 h-132 w-132 text-cyan-400/18 dark:text-cyan-500/18"
            />
            <motion.div
              animate={{ x: [0, 20, 0], y: [0, -18, 0] }}
              transition={{ duration: 20, repeat: Infinity, ease: "easeInOut" }}
              className="glow absolute -bottom-30 -left-16 h-132 w-132 text-fuchsia-400/14 dark:text-fuchsia-500/14"
            />
          </div>
        </div>

        <motion.div
          initial="hidden"
          animate="show"
          variants={staggerContainer}
          className="grid items-center gap-6 lg:grid-cols-2 lg:gap-10"
        >
          {/* Left — copy */}
          <div className="relative z-10 min-w-0">
            <motion.div
              variants={fadeUp}
              className="inline-flex items-center max-w-full gap-2 rounded-full border border-slate-200 bg-white/80 px-3 py-1.5 text-xs font-medium text-slate-700 sm:text-sm shadow-sm backdrop-blur dark:border-white/10 dark:bg-white/5 dark:text-slate-300"
            >
              <motion.span
                animate={{ rotate: [0, 15, -10, 0], scale: [1, 1.15, 1] }}
                transition={{ duration: 3, repeat: Infinity, ease: "easeInOut" }}
                className="inline-flex shrink-0"
              >
                <Sparkles className="h-4 w-4 text-violet-500" />
              </motion.span>
              {t("heroBadge")}
            </motion.div>

            <motion.h1
              variants={fadeUp}
              className="mt-3 text-balance text-3xl font-black leading-[1.1] tracking-tight text-slate-900 sm:text-4xl lg:mt-4 xl:text-5xl dark:text-white"
            >
              {t.rich("heroTitle", {
                highlight: (chunks) => (
                  <span className="bg-gradient-to-r from-violet-600 via-fuchsia-500 to-cyan-500 bg-clip-text text-transparent">
                    {chunks}
                  </span>
                ),
              })}
            </motion.h1>

            <motion.p
              variants={fadeUp}
              className="mt-3 max-w-xl text-pretty text-base leading-6 lg:mt-4 lg:text-lg lg:leading-7 text-slate-600 dark:text-slate-300"
            >
              {t("heroSubtitle")}
            </motion.p>

            <motion.div variants={fadeUp} className="mt-5 flex flex-wrap gap-3">
              <Button asChild size="lg" className="group relative min-w-0 flex-1 overflow-hidden px-4 sm:flex-none sm:px-8">
                <Link href={isAuthenticated ? "/quiz" : "/login"}>
                  <span
                    aria-hidden
                    className="animate-shine pointer-events-none absolute inset-y-0 left-0 w-1/3 bg-white/25 motion-reduce:hidden"
                  />
                  {isAuthenticated ? t("ctaCreateQuiz") : t("ctaGetStarted")}
                  <ArrowRight className="ml-2 h-4 w-4 shrink-0 transition-transform duration-200 motion-safe:group-hover:translate-x-1" />
                </Link>
              </Button>
              {/* /history redirects guests to /login, so they get a game
                  they can play right away instead. */}
              <Button asChild variant="outline" size="lg" className="min-w-0 flex-1 px-4 sm:flex-none sm:px-8">
                <Link href={isAuthenticated ? "/history" : "/games"}>
                  {isAuthenticated ? t("ctaViewHistory") : t("ctaTryGame")}
                </Link>
              </Button>
            </motion.div>

            <motion.div
              variants={fadeUp}
              className="mt-5 hidden flex-wrap items-center gap-x-4 gap-y-2 text-sm sm:flex text-slate-500 dark:text-slate-400"
            >
              <div className="flex items-center gap-2">
                <CheckCircle2 className="h-4 w-4 text-emerald-500" />
                {t("checkAiQuizzes")}
              </div>
              <div className="flex items-center gap-2">
                <CheckCircle2 className="h-4 w-4 text-emerald-500" />
                {t("checkPerformance")}
              </div>
              <div className="flex items-center gap-2">
                <CheckCircle2 className="h-4 w-4 text-emerald-500" />
                {t("checkMistakes")}
              </div>
            </motion.div>
          </div>

          {/* Right — Quiz search */}
          <motion.div variants={fadeUp} className="relative z-10 min-w-0">
            <QuizSearchHero popularTopics={popularTopics} isAuthenticated={isAuthenticated} />
          </motion.div>
        </motion.div>
      </section>
    </MotionConfig>
  );
}
