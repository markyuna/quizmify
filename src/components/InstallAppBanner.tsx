"use client";

import * as React from "react";
import { usePathname } from "next/navigation";
import { useTranslations } from "next-intl";
import { Download, EllipsisVertical, Share, X } from "lucide-react";

import { splitLocale } from "@/i18n/localized-paths";

const DISMISS_COOLDOWN_MS = 30 * 24 * 60 * 60 * 1000;
const DISMISS_STORAGE_KEY = "quizmify_install_banner_dismissed_at";

// Only "hub" pages show the banner: never mid-game, where an extra block
// above the board would push the play area down.
const HUB_PATHS = ["/", "/dashboard", "/games", "/categories", "/account"];
const HUB_PREFIXES = ["/quiz/categoria/"];

type Platform = "ios" | "android";

// Chrome/Edge/Samsung Internet on Android only -- not in lib.dom.d.ts.
type BeforeInstallPromptEvent = Event & {
  prompt: () => Promise<void>;
  userChoice: Promise<{ outcome: "accepted" | "dismissed" }>;
};

function detectPlatform(): Platform | null {
  const ua = navigator.userAgent;
  if (/iPhone|iPad|iPod/i.test(ua)) return "ios";
  // iPadOS 13+ reports itself as desktop Safari on a Mac.
  if (/Macintosh/i.test(ua) && navigator.maxTouchPoints > 1) return "ios";
  if (/Android/i.test(ua)) return "android";
  return null;
}

function isStandalone(): boolean {
  return (
    window.matchMedia("(display-mode: standalone)").matches ||
    // iOS Safari's non-standard flag for home-screen web apps.
    (navigator as Navigator & { standalone?: boolean }).standalone === true
  );
}

function isInDismissCooldown(): boolean {
  try {
    const raw = localStorage.getItem(DISMISS_STORAGE_KEY);
    return raw !== null && Date.now() - Number(raw) < DISMISS_COOLDOWN_MS;
  } catch {
    // Private mode / storage blocked -- show it.
    return false;
  }
}

/**
 * Mobile-only nudge to install Quizmify as a home-screen web app (see
 * src/app/manifest.ts). Android browsers that fire `beforeinstallprompt` get
 * a one-tap "Install" button wired to the native dialog; iOS has no install
 * API, so Safari users get the Share → "Add to Home Screen" steps instead
 * (as do Android browsers that never fire the event). Hidden once installed
 * and for 30 days after a dismiss.
 */
export default function InstallAppBanner() {
  const t = useTranslations("InstallApp");
  const { pathname } = splitLocale(usePathname());

  // Resolved in an effect only, so SSR and the first client paint never
  // render the banner (no hydration mismatch, no flash on desktop).
  const [platform, setPlatform] = React.useState<Platform | null>(null);
  const [installEvent, setInstallEvent] = React.useState<BeforeInstallPromptEvent | null>(null);
  const [dismissed, setDismissed] = React.useState(false);

  React.useEffect(() => {
    if (isStandalone() || isInDismissCooldown()) return;
    setPlatform(detectPlatform());

    function handleBeforeInstallPrompt(event: Event) {
      // Suppress Chrome's own mini-infobar: the banner's button replaces it.
      event.preventDefault();
      setInstallEvent(event as BeforeInstallPromptEvent);
    }
    function handleInstalled() {
      setDismissed(true);
    }

    window.addEventListener("beforeinstallprompt", handleBeforeInstallPrompt);
    window.addEventListener("appinstalled", handleInstalled);
    return () => {
      window.removeEventListener("beforeinstallprompt", handleBeforeInstallPrompt);
      window.removeEventListener("appinstalled", handleInstalled);
    };
  }, []);

  const onHubPage =
    HUB_PATHS.includes(pathname) || HUB_PREFIXES.some((prefix) => pathname.startsWith(prefix));

  if (!platform || dismissed || !onHubPage) return null;

  function handleDismiss() {
    setDismissed(true);
    try {
      localStorage.setItem(DISMISS_STORAGE_KEY, String(Date.now()));
    } catch {
      // Best-effort -- worst case the banner reappears next visit.
    }
  }

  async function handleInstall() {
    if (!installEvent) return;
    await installEvent.prompt();
    const { outcome } = await installEvent.userChoice;
    // The event can only be used once.
    setInstallEvent(null);
    if (outcome === "accepted") setDismissed(true);
  }

  const inlineIcon = (Icon: typeof Share) =>
    function InlineIcon(chunks: React.ReactNode) {
      return (
        <span className="whitespace-nowrap font-semibold text-slate-700 dark:text-slate-200">
          <Icon className="mr-0.5 inline-block h-3.5 w-3.5 align-text-bottom" aria-hidden="true" />
          {chunks}
        </span>
      );
    };

  return (
    <div
      role="region"
      aria-label={t("title")}
      className="mb-6 flex items-start gap-3 rounded-2xl border border-violet-200/70 bg-violet-50/80 p-3 shadow-sm dark:border-violet-500/20 dark:bg-violet-500/10"
    >
      {/* eslint-disable-next-line @next/next/no-img-element -- tiny static icon, next/image buys nothing here */}
      <img src="/icons/icon-192.png" alt="" width={40} height={40} className="h-10 w-10 shrink-0 rounded-xl" />

      <div className="min-w-0 flex-1">
        <p className="text-sm font-semibold text-slate-900 dark:text-slate-50">{t("title")}</p>
        <p className="mt-0.5 text-xs text-slate-600 dark:text-slate-300">{t("description")}</p>

        {installEvent ? (
          <div className="mt-2 flex items-center gap-3">
            <button
              type="button"
              onClick={handleInstall}
              className="inline-flex items-center gap-1.5 rounded-full bg-violet-600 px-3 py-1.5 text-xs font-bold text-white hover:bg-violet-500"
            >
              <Download className="h-3.5 w-3.5" aria-hidden="true" />
              {t("installButton")}
            </button>
            <button
              type="button"
              onClick={handleDismiss}
              className="text-xs font-medium text-slate-500 underline hover:text-slate-700 dark:text-slate-400 dark:hover:text-slate-200"
            >
              {t("dismissLabel")}
            </button>
          </div>
        ) : (
          <p className="mt-2 text-xs text-slate-600 dark:text-slate-300">
            {platform === "ios"
              ? t.rich("iosSteps", { share: inlineIcon(Share) })
              : t.rich("androidSteps", { menu: inlineIcon(EllipsisVertical) })}
          </p>
        )}
      </div>

      <button
        type="button"
        onClick={handleDismiss}
        aria-label={t("closeLabel")}
        className="-m-1 shrink-0 rounded-full p-1 text-slate-400 hover:bg-slate-200/60 hover:text-slate-600 dark:hover:bg-white/10 dark:hover:text-slate-200"
      >
        <X className="h-4 w-4" aria-hidden="true" />
      </button>
    </div>
  );
}
