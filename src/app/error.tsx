"use client";

import * as React from "react";
import Link from "next/link";
import { useTranslations } from "next-intl";

import { Button, buttonVariants } from "@/components/ui/button";
import { reportBrowserError } from "@/lib/errors/reportBrowser";
import { cn } from "@/lib/utils";

/** Shown in place of any page that fails, inside the usual header and footer. */
export default function ErrorPage({ error, retry }: { error: Error & { digest?: string }; retry: () => void }) {
  const t = useTranslations("ErrorPage");

  React.useEffect(() => reportBrowserError(error), [error]);

  return (
    <div
      role="alert"
      className="mx-auto flex min-h-[60vh] max-w-md flex-col items-center justify-center text-center"
    >
      <h1 className="text-2xl font-bold text-slate-900 dark:text-white">{t("title")}</h1>
      <p className="mt-2 text-sm text-slate-600 dark:text-slate-300">{t("body")}</p>
      <div className="mt-6 flex flex-wrap justify-center gap-3">
        <Button onClick={() => retry()}>{t("retry")}</Button>
        <Link href="/" className={cn(buttonVariants({ variant: "outline" }))}>
          {t("home")}
        </Link>
      </div>
    </div>
  );
}
