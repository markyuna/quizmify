import Image from "next/image";
import { getTranslations } from "next-intl/server";

/**
 * Loading splash for phones and tablets. Hidden unless getSplashInitScript()
 * sets `data-splash`, and animated with CSS alone (globals.css), so it leaves
 * by itself even if the app's JavaScript never arrives.
 */
export default async function SplashScreen() {
  const t = await getTranslations("Splash");

  return (
    <div className="splash-screen" role="status">
      <div className="splash-logo relative flex items-center gap-2">
        <div className="glow absolute left-1/2 top-1/2 h-80 w-80 -translate-x-1/2 -translate-y-1/2 text-violet-500/30" />
        <Image src="/logo.png" alt="" width={84} height={82} loading="eager" className="relative" />
        <span className="relative bg-gradient-to-r from-violet-600 via-fuchsia-500 to-cyan-500 bg-clip-text text-4xl font-bold tracking-tight text-transparent">
          uizmify
        </span>
      </div>
      <div className="h-1.5 w-48 overflow-hidden rounded-full bg-muted">
        <div className="splash-bar h-full w-full origin-left rounded-full bg-gradient-to-r from-violet-600 via-fuchsia-500 to-cyan-500" />
      </div>
      <p className="text-sm text-muted-foreground">{t("loading")}</p>
    </div>
  );
}
