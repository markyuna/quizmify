"use client";

import { Suspense } from "react";
import Link from "@/components/LocaleLink";
import { usePathname, useSearchParams } from "next/navigation";
import { motion, MotionConfig } from "framer-motion";
import { Gamepad2, House, LayoutGrid, LogIn, Play, UserRound, type LucideIcon } from "lucide-react";
import { useSession } from "next-auth/react";
import { useTranslations } from "next-intl";

import { useChat } from "@/components/chat/ChatProvider";
import { splitLocale } from "@/i18n/localized-paths";
import { cn } from "@/lib/utils";

type Tab = {
  key: "home" | "categories" | "play" | "games" | "profile" | "signIn";
  href: string;
  icon: LucideIcon;
  /** Path prefixes that light the tab up ("/" only matches itself). */
  match: string[];
  primary?: boolean;
};

const TABS: Tab[] = [
  { key: "home", href: "/", icon: House, match: ["/"] },
  { key: "categories", href: "/categories", icon: LayoutGrid, match: ["/categories", "/quiz/categoria"] },
  { key: "play", href: "/quiz", icon: Play, match: ["/quiz"], primary: true },
  {
    key: "games",
    href: "/games",
    icon: Gamepad2,
    match: ["/games", "/peintre", "/puzzle-du-jour", "/morpion", "/akinator", "/crucigrama"],
  },
];

const PROFILE_TAB: Tab = {
  key: "profile",
  href: "/dashboard",
  icon: UserRound,
  match: ["/dashboard", "/account", "/history", "/statistics", "/leaderboard", "/friends", "/referrals", "/neurons"],
};

const SIGN_IN_TAB: Tab = { key: "signIn", href: "/login", icon: LogIn, match: ["/login", "/register"] };

// Screens where a game is being played: the board gets the whole height and
// a stray tap can't leave the game. The guest mini-games live at
// /games?game=<key>, hence the query check in the component.
const IN_GAME = /^\/(play\/|daily-challenge|quel-animal-es-tu|(akinator|crucigrama|morpion|peintre|puzzle-du-jour)\/.)/;

function matches(pathname: string, prefix: string): boolean {
  return pathname === prefix || (prefix !== "/" && pathname.startsWith(`${prefix}/`));
}

function BottomNav() {
  const t = useTranslations("AppNav");
  const { pathname } = splitLocale(usePathname());
  const isGuestGame = useSearchParams().has("game") && pathname === "/games";
  const { status } = useSession();
  const { isOpen: isChatOpen } = useChat();

  if (IN_GAME.test(pathname) || isGuestGame) return null;

  const tabs = [...TABS, status === "unauthenticated" ? SIGN_IN_TAB : PROFILE_TAB];

  // Longest matching prefix wins, so /quiz/categoria/x is Categories, not Play.
  const activeKey = tabs
    .flatMap((tab) => tab.match.filter((prefix) => matches(pathname, prefix)).map((prefix) => ({ tab, prefix })))
    .sort((a, b) => b.prefix.length - a.prefix.length)[0]?.tab.key;

  return (
    <MotionConfig reducedMotion="user">
      {/* data-app-nav: globals.css derives --app-nav-height from its presence.
          While the chat is open it only slides away, so the page keeps its
          bottom padding and doesn't jump. */}
      <nav
        data-app-nav
        aria-label={t("label")}
        className={cn(
          "fixed inset-x-0 bottom-0 z-20 hidden border-t border-slate-200/80 bg-white/90 pb-[env(safe-area-inset-bottom)] pl-[env(safe-area-inset-left)] pr-[env(safe-area-inset-right)] shadow-[0_-8px_24px_-12px_rgba(15,23,42,0.25)] backdrop-blur-xl transition-[translate,visibility] duration-200 app-mobile:block dark:border-white/10 dark:bg-slate-950/90 motion-reduce:transition-none",
          isChatOpen && "invisible translate-y-full"
        )}
      >
        <ul className="mx-auto grid h-16 max-w-lg grid-cols-5">
          {tabs.map(({ key, href, icon: Icon, primary }) => {
            const isActive = key === activeKey;
            return (
              <li key={key} className="min-w-0">
                <Link
                  href={href}
                  aria-current={isActive ? "page" : undefined}
                  className={cn(
                    "relative flex h-full flex-col items-center justify-end gap-0.5 px-0.5 pb-1.5 text-[11px] font-medium leading-4 outline-none transition-[color,scale] duration-150 focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-violet-400 motion-safe:active:scale-90",
                    isActive
                      ? "text-violet-700 dark:text-violet-300"
                      : "text-slate-500 dark:text-slate-400"
                  )}
                >
                  {primary ? (
                    <span className="absolute -top-4 flex h-13 w-13 items-center justify-center rounded-full bg-gradient-to-br from-violet-600 via-fuchsia-500 to-cyan-500 text-white shadow-lg shadow-violet-500/40 ring-4 ring-white dark:ring-slate-950">
                      <Icon className="h-6 w-6 translate-x-0.5 fill-current" aria-hidden="true" />
                    </span>
                  ) : (
                    <span className="relative flex h-7 w-12 items-center justify-center">
                      {isActive && (
                        <motion.span
                          layoutId="app-nav-active"
                          transition={{ type: "spring", stiffness: 420, damping: 34 }}
                          className="absolute inset-0 rounded-full bg-violet-100 dark:bg-violet-500/20"
                        />
                      )}
                      <Icon className="relative h-5 w-5" aria-hidden="true" />
                    </span>
                  )}
                  <span className="max-w-full truncate">{t(key)}</span>
                </Link>
              </li>
            );
          })}
        </ul>
      </nav>
    </MotionConfig>
  );
}

/**
 * Tab bar of the installed app (home-screen icon), on phones and tablets.
 * Shown by CSS alone (`app-mobile` variant, globals.css), so it is right from
 * the first paint and never appears in a browser tab.
 *
 * Suspense because of useSearchParams(): without it, mounting this in the
 * root layout would opt statically rendered pages out of prerendering.
 */
export default function AppBottomNav() {
  return (
    <Suspense fallback={null}>
      <BottomNav />
    </Suspense>
  );
}
