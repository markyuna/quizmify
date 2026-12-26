"use client";

import Image from "next/image";
import Link from "@/components/LocaleLink";
import { motion, MotionConfig } from "framer-motion";
import { ArrowRight, PawPrint } from "lucide-react";
import { useTranslations } from "next-intl";

import { Button } from "@/components/ui/button";
import { cn } from "@/lib/utils";
import { ANIMAL_KEYS, QUEL_ANIMAL_ES_TU_IMAGES } from "@/lib/personalityTests/quelAnimalEsTu.config";

type FinalCtaSectionProps = {
  hasMascot: boolean;
  isAuthenticated: boolean;
};

// Position/timing per floating mascot -- distinct duration/delay per animal
// so the 6 bob independently instead of looking like one synced group.
// Positioned inside the card's own padding (not overflowing its edges), so
// they never get clipped by the shine sweep's overflow-hidden container.
const FLOATING_MASCOTS: { key: (typeof ANIMAL_KEYS)[number]; className: string; duration: number; delay: number; rotate: number }[] = [
  { key: "lion", className: "left-6 top-4", duration: 4.5, delay: 0, rotate: 4 },
  { key: "dauphin", className: "right-8 top-3", duration: 5.2, delay: 0.4, rotate: -5 },
  { key: "hibou", className: "right-2 top-1/2 -translate-y-1/2", duration: 4.8, delay: 0.8, rotate: 3 },
  { key: "renard", className: "right-9 bottom-4", duration: 5.6, delay: 1.2, rotate: -4 },
  { key: "loup", className: "left-9 bottom-4", duration: 5.0, delay: 0.2, rotate: 5 },
  { key: "ours", className: "left-2 top-1/2 -translate-y-1/2", duration: 4.6, delay: 0.6, rotate: -3 },
];

export default function FinalCtaSection({ hasMascot, isAuthenticated }: FinalCtaSectionProps) {
  const t = useTranslations("Home");

  const primaryHref = hasMascot ? "/dashboard" : "/quel-animal-es-tu";
  const primaryLabel = hasMascot ? t("ctaViewMascot") : t("ctaCreateMascot");

  return (
    <MotionConfig reducedMotion="user">
      <section>
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, margin: "-80px" }}
          transition={{ duration: 0.5 }}
          className="relative overflow-hidden rounded-3xl bg-gradient-to-r from-violet-600 via-fuchsia-600 to-cyan-600 p-5 text-center shadow-2xl shadow-violet-500/20 sm:px-28 sm:py-8"
        >
          {/* Slow shine sweep across the whole block, not just a button --
              subtle, low-opacity, same animate-shine keyframe as the hero CTAs. */}
          <span
            aria-hidden
            className="animate-shine pointer-events-none absolute inset-y-0 left-0 w-1/4 bg-white/10 motion-reduce:hidden"
          />

          {/* Decorative only -- alt="" and aria-hidden so screen readers
              don't get 6 unlabeled images with no informational content. */}
          {FLOATING_MASCOTS.map(({ key, className, duration, delay, rotate }) => (
            <motion.div
              key={key}
              aria-hidden="true"
              className={cn(
                "pointer-events-none absolute hidden h-16 w-16 overflow-hidden rounded-full border-2 border-white/50 shadow-lg sm:block",
                className
              )}
              animate={{ y: [0, -10, 0], rotate: [0, rotate, 0] }}
              transition={{ duration, repeat: Infinity, ease: "easeInOut", delay }}
            >
              <Image src={QUEL_ANIMAL_ES_TU_IMAGES[key]} alt="" fill className="object-cover" sizes="64px" />
            </motion.div>
          ))}

          {/* Phones: no room at the sides, so the mascots line up on top. */}
          <div className="relative mb-3 flex justify-center -space-x-2 sm:hidden" aria-hidden="true">
            {FLOATING_MASCOTS.map(({ key, duration, delay }) => (
              <motion.div
                key={key}
                className="relative h-11 w-11 shrink-0 overflow-hidden rounded-full border-2 border-white/70 shadow-lg"
                animate={{ y: [0, -4, 0] }}
                transition={{ duration, repeat: Infinity, ease: "easeInOut", delay }}
              >
                <Image src={QUEL_ANIMAL_ES_TU_IMAGES[key]} alt="" fill className="object-cover" sizes="44px" />
              </motion.div>
            ))}
          </div>

          <div className="relative">
            <div className="mx-auto mb-2 inline-flex items-center gap-1.5 rounded-full bg-white/15 px-3 py-1 text-xs font-bold uppercase tracking-wide text-white backdrop-blur">
              <PawPrint className="h-3.5 w-3.5" />
              {t("ctaBadge")}
            </div>

            <h2 className="text-balance text-2xl font-bold leading-tight text-white md:text-3xl">{t("ctaMascotTitle")}</h2>
            <p className="mx-auto mt-2 max-w-2xl text-pretty text-sm leading-6 text-white/90 md:text-base">{t("ctaMascotBody")}</p>

            <div className="mt-5 flex flex-col items-center justify-center gap-3 sm:flex-row">
              <Button
                asChild
                size="lg"
                variant="secondary"
                // The dark: classes override the variant's translucent dark
                // background, which made the main CTA fade into the gradient.
                className="bg-white text-slate-900 hover:bg-white/90 hover:shadow-xl dark:bg-white dark:text-slate-900 dark:hover:bg-white/90"
              >
                <Link href={primaryHref}>{primaryLabel}</Link>
              </Button>
              {/* Guests have no history yet: the link would land on /login. */}
              {isAuthenticated && (
                <Button
                  asChild
                  size="lg"
                  variant="ghost"
                  className="group gap-1.5 text-white hover:bg-white/10 hover:text-white"
                >
                  <Link href="/history">
                    {t("ctaSeeProgress")}
                    <ArrowRight className="h-4 w-4 transition-transform duration-200 motion-safe:group-hover:translate-x-1" />
                  </Link>
                </Button>
              )}
            </div>
          </div>
        </motion.div>
      </section>
    </MotionConfig>
  );
}
