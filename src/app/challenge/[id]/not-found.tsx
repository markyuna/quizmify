import Link from "next/link";
import { getTranslations } from "next-intl/server";

import { buttonVariants } from "@/components/ui/button";

/** A challenge its creator stopped sharing, or a mistyped link. */
export default async function ChallengeNotFound() {
  const t = await getTranslations("Challenge");

  return (
    <div className="mx-auto flex min-h-[60vh] max-w-md flex-col items-center justify-center text-center">
      <h1 className="text-2xl font-bold text-slate-900 dark:text-white">{t("goneTitle")}</h1>
      <p className="mt-2 text-sm text-slate-600 dark:text-slate-300">{t("goneBody")}</p>
      <Link href="/quiz" className={buttonVariants({ className: "mt-6" })}>
        {t("playAnother")}
      </Link>
    </div>
  );
}
