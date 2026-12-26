import Image from "next/image";
import { getTranslations } from "next-intl/server";
import { BarChart3, BrainCircuit, RefreshCcw, Trophy, type LucideIcon } from "lucide-react";

import Reveal from "@/components/Reveal";
import SectionHeading from "@/components/home/SectionHeading";
import { cn } from "@/lib/utils";

type Feature = {
  key: "Ai" | "Track" | "Mistakes" | "Neurons";
  // Either a lucide icon inside a coloured square, or a standalone image.
  icon?: LucideIcon;
  iconClassName?: string;
  image?: string;
};

const FEATURES: Feature[] = [
  {
    key: "Ai",
    icon: BrainCircuit,
    iconClassName: "bg-violet-100 text-violet-600 dark:bg-violet-500/15 dark:text-violet-300",
  },
  {
    key: "Track",
    icon: BarChart3,
    iconClassName: "bg-cyan-100 text-cyan-600 dark:bg-cyan-500/15 dark:text-cyan-300",
  },
  {
    key: "Mistakes",
    icon: RefreshCcw,
    iconClassName: "bg-emerald-100 text-emerald-600 dark:bg-emerald-500/15 dark:text-emerald-300",
  },
  {
    // The Neurons medal is already a complete badge with its own frame, so it
    // isn't put inside a coloured square. PNG, not the .svg next to it:
    // next.config.ts doesn't let next/image optimize SVG sources.
    key: "Neurons",
    image: "/icono-neurona/neurona-hex-48.png",
  },
];

/** "Why Quizmify": one title and four short cards, 2x2 on phones. */
export default async function WhyQuizmifySection() {
  const t = await getTranslations("Home");

  return (
    <section aria-labelledby="why-heading">
      <Reveal>
        <SectionHeading id="why-heading" icon={Trophy} title={t("whyTitle")} />
      </Reveal>

      <Reveal stagger className="grid grid-cols-2 gap-3 lg:grid-cols-4">
        {FEATURES.map(({ key, icon: Icon, iconClassName, image }) => (
          <div
            key={key}
            className="card-lift sheen group min-w-0 rounded-2xl border border-slate-200/80 bg-white/80 p-3 shadow-sm backdrop-blur-xl dark:border-white/10 dark:bg-white/5 sm:p-5"
          >
            <div
              className={cn(
                "flex h-10 w-10 items-center justify-center rounded-xl transition-transform duration-300 motion-safe:group-hover:rotate-6 motion-safe:group-hover:scale-110",
                iconClassName
              )}
            >
              {Icon ? (
                <Icon className="h-5 w-5" aria-hidden="true" />
              ) : image ? (
                <Image src={image} alt="" width={40} height={40} />
              ) : null}
            </div>
            <h3 className="mt-2.5 hyphens-auto text-sm font-semibold leading-5 text-slate-900 dark:text-white sm:text-base">
              {t(`feature${key}Title`)}
            </h3>
            <p className="mt-1 hyphens-auto text-xs leading-5 text-slate-600 dark:text-slate-300 sm:text-sm">
              {t(`feature${key}Body`)}
            </p>
          </div>
        ))}
      </Reveal>
    </section>
  );
}
