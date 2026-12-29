import type { Metadata, Viewport } from "next";
import { Inter } from "next/font/google";
import { NextIntlClientProvider } from "next-intl";
import { getLocale, getTranslations } from "next-intl/server";
import "./globals.css";

import Navbar from "@/components/Navbar";
import Footer from "@/components/Footer";
import PageScroller from "@/components/PageScroller";
import ThemeProvider from "@/components/ThemeProvider";
import QueryProvider from "@/components/QueryProvider";
import AuthSessionProvider from "@/components/AuthSessionProvider";
import IdleTimeoutProvider from "@/components/IdleTimeoutProvider";
import PresenceProvider from "@/components/PresenceProvider";
import { Toaster } from "@/components/ui/toaster";
import { TooltipProvider } from "@/components/ui/tooltip";
import { ChatProvider } from "@/components/chat/ChatProvider";
import ChatRoot from "@/components/chat/ChatRoot";
import AppBottomNav from "@/components/nav/AppBottomNav";
import TimezoneSync from "@/components/TimezoneSync";
import TrafficTracker from "@/components/TrafficTracker";
import ReferralCapture from "@/components/ReferralCapture";
import GuestRoundClaim from "@/components/GuestRoundClaim";
import InstallAppBanner from "@/components/InstallAppBanner";
import VercelInsights from "@/components/VercelInsights";
import SplashScreen from "@/components/SplashScreen";
import { getSplashInitScript } from "@/lib/splashInitScript";
import { getThemeInitScript } from "@/lib/themeInitScript";
import { THEME_STORAGE_KEY } from "@/lib/themeConfig";
import { cn } from "@/lib/utils";
import { getSiteUrl } from "@/lib/site";

const inter = Inter({
  subsets: ["latin"],
  variable: "--font-inter",
});

const SITE_NAME = "Quizmify";

// Localized like every page's own title (`PageMeta` in messages/*.json), so
// the default description and social cards follow the visitor's locale.
export async function generateMetadata(): Promise<Metadata> {
  const t = await getTranslations("PageMeta");
  const description = t("site.description");

  return {
    metadataBase: new URL(getSiteUrl()),
    title: {
      default: SITE_NAME,
      template: "%s | Quizmify",
    },
    description,
    applicationName: SITE_NAME,
    // No `alternates.canonical` (nor `openGraph.url`) here: every page that
    // doesn't set its own inherits the root layout's, so a "/" canonical here
    // told Google that /games, /contact, /quel-animal-es-tu... were duplicates
    // of the homepage and kept them out of the index. The homepage sets its
    // own in src/app/page.tsx.
    // Setting `icons` here replaces the file-based icons entirely, so the
    // src/app/apple-icon.png route must be listed by hand -- without it iOS
    // "Add to Home Screen" falls back to a screenshot of the page.
    icons: {
      icon: "/favicon.ico",
      apple: "/apple-icon.png",
    },
    // iOS ignores most of manifest.ts: these tags make "Add to Home Screen"
    // open full-screen (no Safari chrome) under the "Quizmify" name. The icon
    // comes from src/app/apple-icon.png. "default" status bar rather than
    // "black-translucent", which would draw the page under the clock and
    // need safe-area padding on the fixed Navbar.
    appleWebApp: {
      capable: true,
      title: SITE_NAME,
      statusBarStyle: "default",
    },
    openGraph: {
      type: "website",
      siteName: SITE_NAME,
      title: SITE_NAME,
      description,
    },
    twitter: {
      card: "summary_large_image",
      title: SITE_NAME,
      description,
    },
  };
}

export const viewport: Viewport = {
  themeColor: "#7c3aed",
  // Without it iOS reports every env(safe-area-inset-*) as 0, and the
  // installed app's bottom nav would sit under the home indicator.
  viewportFit: "cover",
};

export default async function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  const locale = await getLocale();

  return (
    <html lang={locale} suppressHydrationWarning>
      <head>
        <script
          // Runs before hydration as part of the raw server-rendered HTML,
          // so it prevents a flash of the wrong theme without React ever
          // creating this script node on the client (see ThemeProvider.tsx).
          dangerouslySetInnerHTML={{ __html: getThemeInitScript(THEME_STORAGE_KEY, "dark") }}
        />
        <script dangerouslySetInnerHTML={{ __html: getSplashInitScript() }} />
      </head>
      <body
        className={cn(
          inter.variable,
          inter.className,
          "min-h-screen overflow-x-hidden bg-background font-sans text-foreground antialiased transition-colors duration-300"
        )}
      >
        <SplashScreen />
        <NextIntlClientProvider>
          <ThemeProvider defaultTheme="dark" disableTransitionOnChange>
            <AuthSessionProvider>
              <QueryProvider>
                <TooltipProvider delayDuration={200}>
                  <ChatProvider>
                    <div className="relative isolate flex min-h-screen flex-col app-shell:h-full app-shell:min-h-0 app-shell:overflow-hidden">
                      <div className="pointer-events-none absolute inset-0 -z-10 overflow-hidden">
                        <div className="absolute inset-0 bg-background" />
                        <div className="glow absolute left-[calc(-10%-160px)] top-[-160px] h-[740px] w-[740px] text-violet-500/15" />
                        <div className="glow absolute right-[calc(-10%-129px)] top-[calc(10%-129px)] h-[618px] w-[618px] text-cyan-500/15" />
                        <div className="glow absolute bottom-[calc(-10%-160px)] left-1/2 h-[740px] w-[740px] -translate-x-1/2 text-fuchsia-500/10" />
                        <div className="grid-overlay absolute inset-0 opacity-30 dark:opacity-20" />
                        <div className="absolute inset-0 bg-gradient-to-b from-transparent via-transparent to-background/80" />
                      </div>

                      <div className="relative z-10 flex min-h-screen flex-col app-shell:h-full app-shell:min-h-0">
                        <Navbar />
                        <PageScroller>
                          <main className="mx-auto w-full max-w-7xl flex-1 px-4 pb-10 pt-24 sm:px-6 lg:px-8">
                            <InstallAppBanner />
                            {children}
                          </main>
                          <Footer />
                        </PageScroller>
                      </div>

                      <Toaster />
                      <AppBottomNav />
                      <ChatRoot />
                      <VercelInsights />
                      <TrafficTracker />
                      <TimezoneSync />
                      <ReferralCapture />
                      <GuestRoundClaim />
                      <IdleTimeoutProvider />
                      <PresenceProvider />
                    </div>
                  </ChatProvider>
                </TooltipProvider>
              </QueryProvider>
            </AuthSessionProvider>
          </ThemeProvider>
        </NextIntlClientProvider>
      </body>
    </html>
  );
}