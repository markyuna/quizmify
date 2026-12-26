import type { ReactNode } from "react";
import Link from "next/link";
import { getTranslations } from "next-intl/server";
import { RotateCcw, Trophy, Zap } from "lucide-react";

import LoginButton from "@/components/LoginButton";
import HeroMascot from "@/components/HeroMascot";

type AuthLayoutProps = {
  title: string;
  subtitle: string;
  /** Already sanitised with safeCallbackUrl(). */
  callbackUrl: string;
  /** Shown above the form. */
  notice?: ReactNode;
  /** The email form, below the Google button. */
  children: ReactNode;
  /** The way to the other page, for someone who came to the wrong one. */
  switchTo: { question: string; label: string; href: string };
};

/** Shared by /login and /register: the form, and what an account is for. */
export default async function AuthLayout({ title, subtitle, callbackUrl, notice, children, switchTo }: AuthLayoutProps) {
  const [t, tAuth] = await Promise.all([getTranslations("Login"), getTranslations("Auth")]);

  const features = [
    { icon: Zap, label: t("featureAi") },
    { icon: Trophy, label: t("featureXp") },
    { icon: RotateCcw, label: t("featureMistakes") },
  ];

  return (
    <div className="mx-auto grid w-full max-w-md items-center gap-5 lg:max-w-5xl lg:grid-cols-[1fr_27rem] lg:gap-14 lg:py-6">
      <section className="animate-result-in rounded-3xl border border-slate-200/80 bg-white/80 p-4 shadow-xl shadow-violet-500/5 backdrop-blur-xl dark:border-white/10 dark:bg-white/5 dark:shadow-none sm:p-6 lg:order-2">
        <h1 className="text-balance text-center text-2xl font-black leading-tight tracking-tight text-slate-900 dark:text-white">
          {title}
        </h1>
        <p className="mt-1 text-pretty text-center text-sm leading-5 text-slate-600 dark:text-slate-300">{subtitle}</p>

        {notice && <div className="mt-3">{notice}</div>}

        <div className="mt-4">
          <LoginButton callbackUrl={callbackUrl} />
        </div>

        <div className="my-3 flex items-center gap-3">
          <div className="h-px flex-1 bg-slate-200 dark:bg-white/10" />
          <span className="text-xs font-medium uppercase text-slate-500 dark:text-slate-400">{tAuth("or")}</span>
          <div className="h-px flex-1 bg-slate-200 dark:bg-white/10" />
        </div>

        {children}

        <p className="mt-3 text-center text-sm text-slate-600 dark:text-slate-300">
          {switchTo.question}{" "}
          <Link
            href={switchTo.href}
            className="inline-block py-1 font-semibold text-violet-700 hover:underline dark:text-violet-300"
          >
            {switchTo.label}
          </Link>
        </p>
      </section>

      <aside className="lg:order-1">
        <div className="hidden lg:block">
          <HeroMascot thinking={false} notFound={false} attention={false} className="w-36" />
          <p className="mt-6 text-balance text-4xl font-black leading-tight tracking-tight text-slate-900 dark:text-white">
            {t("tagline")}
          </p>
        </div>
        <ul className="grid gap-2 lg:mt-6 lg:gap-3">
          {features.map(({ icon: Icon, label }) => (
            <li
              key={label}
              className="flex items-center gap-2.5 text-sm font-medium leading-5 text-slate-700 dark:text-slate-200 lg:text-base"
            >
              <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-xl bg-violet-100 dark:bg-violet-500/15 lg:h-10 lg:w-10">
                <Icon className="h-4 w-4 text-violet-600 dark:text-violet-300 lg:h-5 lg:w-5" aria-hidden="true" />
              </span>
              <span className="min-w-0">{label}</span>
            </li>
          ))}
        </ul>
        <p className="mt-3 text-sm text-slate-600 dark:text-slate-300 lg:mt-6">{t("footNote")}</p>
      </aside>
    </div>
  );
}
