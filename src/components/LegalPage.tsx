import type { ReactNode } from "react";
import { getTranslations } from "next-intl/server";
import { ChevronRight, type LucideIcon } from "lucide-react";

import Link from "@/components/LocaleLink";
import PlayerPageHeader from "@/components/PlayerPageHeader";
import { DASHBOARD_CARD } from "@/components/dashboard/DashboardCard";
import { cn } from "@/lib/utils";

export type LegalSection = {
  heading: string;
  /** Shows the paragraphs as bullets; "labelled" ones start with "Label: ", set in bold. */
  list?: "labelled" | "plain";
  paragraphs: string[];
};

export type LegalContent = {
  title: string;
  updated: string;
  sections: LegalSection[];
};

/** The legal pages and the contact page, with the key of their name in `Footer`. */
const RELATED_PAGES = [
  { href: "/mentions-legales", labelKey: "mentionsLegales" },
  { href: "/confidentialite", labelKey: "confidentialite" },
  { href: "/cgu-cgv", labelKey: "cguCgv" },
  { href: "/contact", labelKey: "contact" },
] as const;

/** Shorter documents don't need a table of contents. */
const MIN_SECTIONS_FOR_CONTENTS = 6;

const LINK = "font-semibold text-violet-700 underline underline-offset-2 [overflow-wrap:anywhere] dark:text-violet-300";
const ADDRESS = /(https?:\/\/[\w-]+(?:\.[\w-]+)+|www(?:\.[\w-]+)+|[\w.+-]+@[\w-]+(?:\.[\w-]+)+|\+\d+(?: \d+)+)/;

/** Text with its web and email addresses and phone numbers as links. */
function Linked({ text }: { text: string }) {
  // split() with a group keeps the addresses, at the odd positions.
  return text.split(ADDRESS).map((part, index) => {
    if (index % 2 === 0) return part;
    let href = part;
    if (part.includes("@")) href = `mailto:${part}`;
    else if (part.startsWith("+")) href = `tel:${part.replaceAll(" ", "")}`;
    else if (part.startsWith("www")) href = `https://${part}`;
    return (
      <a key={index} href={href} className={LINK}>
        {part}
      </a>
    );
  });
}

function Paragraph({ text }: { text: string }) {
  return text.split("\n").map((line, index) => (
    <span key={index} className="block">
      <Linked text={line} />
    </span>
  ));
}

function ListItem({ text, labelled }: { text: string; labelled: boolean }) {
  // French puts a space before the colon.
  const label = labelled ? /^[^:]+?\s?:(?=\s)/.exec(text)?.[0] : undefined;
  return (
    <li className="flex gap-2.5">
      <span className="mt-2 h-1.5 w-1.5 shrink-0 rounded-full bg-violet-500 dark:bg-violet-400" aria-hidden="true" />
      <span className="min-w-0">
        {label && <strong className="font-semibold text-slate-900 dark:text-white">{label}</strong>}
        <Linked text={text.slice(label?.length ?? 0)} />
      </span>
    </li>
  );
}

type LegalPageProps = {
  /** This page's own address, left out of the links to the others. */
  path: (typeof RELATED_PAGES)[number]["href"];
  icon: LucideIcon;
  iconClassName: string;
  content: LegalContent;
  children?: ReactNode;
};

export default async function LegalPage({ path, icon, iconClassName, content, children }: LegalPageProps) {
  const [t, tFooter] = await Promise.all([getTranslations("LegalPage"), getTranslations("Footer")]);
  const { sections } = content;

  return (
    <div className="mx-auto w-full max-w-3xl space-y-5">
      <PlayerPageHeader icon={icon} iconClassName={iconClassName} title={content.title} subtitle={content.updated} />

      {sections.length >= MIN_SECTIONS_FOR_CONTENTS && (
        <nav aria-labelledby="contents" className={cn("p-4 sm:p-5", DASHBOARD_CARD)}>
          <h2 id="contents" className="text-base font-bold leading-tight text-slate-900 dark:text-white">
            {t("contents")}
          </h2>
          <ol className="mt-2 grid gap-x-4 sm:grid-cols-2">
            {sections.map((section, index) => (
              <li key={section.heading}>
                <a
                  href={`#section-${index + 1}`}
                  className="-mx-2 flex min-h-10 items-center rounded-xl px-2 py-1.5 text-sm font-semibold leading-5 text-violet-700 transition hover:bg-violet-100 dark:text-violet-300 dark:hover:bg-violet-500/15"
                >
                  {section.heading}
                </a>
              </li>
            ))}
          </ol>
        </nav>
      )}

      <article className={cn("divide-y divide-slate-200/80 px-4 dark:divide-white/10 sm:px-6", DASHBOARD_CARD)}>
        {sections.map((section, index) => (
          <section
            key={section.heading}
            aria-labelledby={`section-${index + 1}`}
            className="py-4 text-[0.9375rem] leading-6 text-slate-700 dark:text-slate-200 sm:py-5"
          >
            <h2
              id={`section-${index + 1}`}
              className="scroll-mt-24 text-balance text-lg font-bold leading-tight text-slate-900 dark:text-white"
            >
              {section.heading}
            </h2>
            {section.list ? (
              <ul className="mt-2 space-y-2">
                {section.paragraphs.map((paragraph) => (
                  <ListItem key={paragraph} text={paragraph} labelled={section.list === "labelled"} />
                ))}
              </ul>
            ) : (
              <div className="mt-2 space-y-3">
                {section.paragraphs.map((paragraph) => (
                  <p key={paragraph}>
                    <Paragraph text={paragraph} />
                  </p>
                ))}
              </div>
            )}
          </section>
        ))}
      </article>

      {children}

      <nav aria-label={t("related")} className="grid gap-2 sm:grid-cols-3">
        {RELATED_PAGES.filter((page) => page.href !== path).map((page) => (
          <Link
            key={page.href}
            href={page.href}
            className={cn(
              "card-lift flex min-h-12 items-center justify-between gap-2 px-4 py-2.5 text-sm font-semibold leading-5 text-slate-800 dark:text-slate-100",
              DASHBOARD_CARD,
              "rounded-2xl"
            )}
          >
            {tFooter(page.labelKey)}
            <ChevronRight className="h-4 w-4 shrink-0 text-violet-600 dark:text-violet-300" aria-hidden="true" />
          </Link>
        ))}
      </nav>
    </div>
  );
}
