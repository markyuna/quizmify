import Link from "next/link";
import { getTranslations } from "next-intl/server";

import { buttonVariants } from "@/components/ui/button";
import { getAuthSession } from "@/lib/nextauth";
import { cn } from "@/lib/utils";

/**
 * Replaces Next's built-in 404, whose colours follow the device's colour
 * scheme instead of the site's own theme: white text on our light background
 * whenever the two differ.
 *
 * The sign-in hint shows on every 404 while signed out, so /admin (a 404 for
 * anyone but admins) still looks like any other missing page.
 */
export default async function NotFound() {
  const session = await getAuthSession();
  const t = await getTranslations("NotFound");

  return (
    <div className="mx-auto flex min-h-[60vh] max-w-md flex-col items-center justify-center text-center">
      <title>{`${t("title")} | Quizmify`}</title>
      <p className="text-6xl font-black tracking-tight text-violet-600 dark:text-violet-400">404</p>
      <h1 className="mt-4 text-2xl font-bold text-slate-900 dark:text-white">{t("title")}</h1>
      <p className="mt-2 text-sm text-slate-600 dark:text-slate-300">
        {session ? t("body") : t("bodySignedOut")}
      </p>
      <div className="mt-6 flex flex-wrap justify-center gap-3">
        {!session && (
          <Link href="/login" className={cn(buttonVariants())}>
            {t("signIn")}
          </Link>
        )}
        <Link href="/" className={cn(buttonVariants({ variant: "outline" }))}>
          {t("home")}
        </Link>
      </div>
    </div>
  );
}
