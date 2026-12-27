"use client";

import { useEffect, useId, useRef, useState } from "react";
import axios from "axios";
import { zodResolver } from "@hookform/resolvers/zod";
import { useMutation } from "@tanstack/react-query";
import { useTranslations } from "next-intl";
import { useForm, useWatch } from "react-hook-form";
import {
  Bug,
  CreditCard,
  Lightbulb,
  Loader2,
  Mail,
  MailCheck,
  MessageCircleQuestion,
  Send,
  User,
  UserCog,
  type LucideIcon,
} from "lucide-react";

import Link from "@/components/LocaleLink";
import AuthField from "@/components/auth/AuthField";
import AuthFormAlert from "@/components/auth/AuthFormAlert";
import { DASHBOARD_CARD } from "@/components/dashboard/DashboardCard";
import { Button } from "@/components/ui/button";
import { Textarea } from "@/components/ui/textarea";
import { PUBLIC_CONTACT_EMAIL } from "@/content/legal/publisher";
import { cn } from "@/lib/utils";
import {
  CONTACT_MESSAGE_MAX_LENGTH,
  CONTACT_TOPICS,
  contactSchema,
  type ContactError,
  type ContactInput,
  type ContactTopic,
} from "@/schemas/form/contact";

const TOPIC_ICONS: Record<ContactTopic, LucideIcon> = {
  question: MessageCircleQuestion,
  payment: CreditCard,
  bug: Bug,
  account: UserCog,
  idea: Lightbulb,
};

const LABEL = "text-sm font-semibold text-slate-700 dark:text-slate-200";
const LINK = "font-semibold underline underline-offset-2";

function errorCode(error: unknown): ContactError {
  const code = axios.isAxiosError<{ error?: ContactError }>(error) ? error.response?.data?.error : undefined;
  return code ?? "failed";
}

type ContactFormProps = Pick<ContactInput, "name" | "email" | "topic">;

/** `name` and `email` are those of the account, for someone signed in. */
export default function ContactForm({ name, email, topic }: ContactFormProps) {
  const t = useTranslations("ContactPage");
  const messageId = useId();
  const trapRef = useRef<HTMLInputElement>(null);
  const [sentTo, setSentTo] = useState<string | null>(null);

  const {
    register: field,
    handleSubmit,
    control,
    resetField,
    formState: { errors },
  } = useForm<ContactInput>({
    resolver: zodResolver(contactSchema),
    defaultValues: { name, email, topic, message: "" },
  });
  const [chosenTopic, message] = useWatch({ control, name: ["topic", "message"] });

  const {
    mutate: send,
    isPending,
    error,
  } = useMutation({
    mutationFn: (values: ContactInput) => axios.post("/api/contact", { ...values, trap: trapRef.current?.value }),
    onSuccess: (_, values) => {
      resetField("message");
      setSentTo(values.email);
    },
  });

  if (sentTo) return <MessageSent email={sentTo} onWriteAgain={() => setSentTo(null)} />;

  return (
    <form
      onSubmit={handleSubmit((values) => send(values))}
      noValidate
      className={cn("relative space-y-4 p-4 sm:p-6", DASHBOARD_CARD)}
    >
      <fieldset>
        <legend className={LABEL}>{t("topicLabel")}</legend>
        <div className="mt-1.5 flex flex-wrap gap-2">
          {CONTACT_TOPICS.map((option) => {
            const Icon = TOPIC_ICONS[option];
            return (
              <label key={option} className="cursor-pointer">
                <input {...field("topic")} type="radio" value={option} className="peer sr-only" />
                <span className="flex min-h-11 items-center gap-2 rounded-xl border border-slate-200 px-3 py-2 text-sm font-semibold leading-4 text-slate-700 transition hover:border-violet-300 hover:bg-violet-50 active:scale-95 peer-checked:border-violet-600 peer-checked:bg-violet-600 peer-checked:text-white peer-focus-visible:ring-2 peer-focus-visible:ring-violet-500/60 peer-focus-visible:ring-offset-2 peer-focus-visible:ring-offset-background motion-reduce:transition-none motion-reduce:active:scale-100 dark:border-white/10 dark:text-slate-200 dark:hover:border-violet-500/40 dark:hover:bg-violet-500/10 dark:peer-checked:bg-violet-600">
                  <Icon className="h-4 w-4 shrink-0" aria-hidden="true" />
                  {t(`topics.${option}`)}
                </span>
              </label>
            );
          })}
        </div>
        <p aria-live="polite" className="mt-2 text-pretty text-xs leading-4 text-slate-600 dark:text-slate-300">
          {t.rich(`hints.${chosenTopic}`, {
            account: (chunks) => (
              <Link href="/account" className={LINK}>
                {chunks}
              </Link>
            ),
          })}
        </p>
      </fieldset>

      <div className="grid gap-4 sm:grid-cols-2">
        <AuthField
          {...field("name")}
          label={t("name")}
          icon={User}
          autoComplete="name"
          error={errors.name?.message}
        />
        <AuthField
          {...field("email")}
          label={t("email")}
          icon={Mail}
          type="email"
          autoComplete="email"
          error={errors.email?.message}
        />
      </div>

      <div>
        <div className="flex items-baseline justify-between gap-3">
          <label htmlFor={messageId} className={LABEL}>
            {t("message")}
          </label>
          <span
            className={cn(
              "text-xs tabular-nums",
              message.length > CONTACT_MESSAGE_MAX_LENGTH
                ? "font-semibold text-red-600 dark:text-red-300"
                : "text-slate-500 dark:text-slate-400"
            )}
          >
            {message.length} / {CONTACT_MESSAGE_MAX_LENGTH}
          </span>
        </div>
        <Textarea
          {...field("message")}
          id={messageId}
          rows={6}
          aria-invalid={errors.message ? true : undefined}
          aria-describedby={errors.message ? `${messageId}-note` : undefined}
          className={cn(
            "mt-1 text-base",
            errors.message &&
              "border-red-400 focus-visible:border-red-400 focus-visible:ring-red-500/30 dark:border-red-400/70"
          )}
        />
        {errors.message?.message && (
          <p
            id={`${messageId}-note`}
            role="alert"
            className="mt-1 text-pretty text-xs font-medium leading-4 text-red-600 dark:text-red-300"
          >
            {t(`errors.${errors.message.message}`)}
          </p>
        )}
      </div>

      {/* Only a bot fills this in. Its name means nothing to browsers and
          password managers, which would otherwise complete it by themselves. */}
      <input
        ref={trapRef}
        name="extra"
        data-1p-ignore
        data-lpignore="true"
        type="text"
        tabIndex={-1}
        autoComplete="off"
        aria-hidden="true"
        className="pointer-events-none absolute left-0 top-0 h-px w-px opacity-0"
      />

      {error && (
        <AuthFormAlert>
          {t(`errors.${errorCode(error)}`)}{" "}
          {t.rich("errors.writeInstead", {
            address: () => (
              <a href={`mailto:${PUBLIC_CONTACT_EMAIL}`} className={cn(LINK, "[overflow-wrap:anywhere]")}>
                {PUBLIC_CONTACT_EMAIL}
              </a>
            ),
          })}
        </AuthFormAlert>
      )}

      <Button type="submit" disabled={isPending} className="sheen h-12 w-full text-base font-bold">
        {isPending ? (
          <Loader2 className="mr-2 h-5 w-5 animate-spin" aria-hidden="true" />
        ) : (
          <Send className="mr-2 h-5 w-5" aria-hidden="true" />
        )}
        {isPending ? t("sending") : t("submit")}
      </Button>
    </form>
  );
}

function MessageSent({ email, onWriteAgain }: { email: string; onWriteAgain: () => void }) {
  const t = useTranslations("ContactPage");
  const titleRef = useRef<HTMLHeadingElement>(null);

  // The form it replaces had the focus, and could be scrolled further down.
  useEffect(() => {
    titleRef.current?.focus({ preventScroll: true });
    titleRef.current?.scrollIntoView({ block: "center" });
  }, []);

  return (
    <section className={cn("animate-result-in p-5 text-center sm:p-8", DASHBOARD_CARD)}>
      <span className="mx-auto flex h-14 w-14 items-center justify-center rounded-2xl bg-emerald-100 text-emerald-700 dark:bg-emerald-500/15 dark:text-emerald-300">
        <MailCheck className="h-7 w-7" aria-hidden="true" />
      </span>
      <h2
        ref={titleRef}
        tabIndex={-1}
        className="mt-3 text-balance text-xl font-black leading-tight text-slate-900 outline-none dark:text-white"
      >
        {t("sentTitle")}
      </h2>
      <p className="mt-1 text-pretty text-sm leading-5 text-slate-600 [overflow-wrap:anywhere] dark:text-slate-300">
        {t("sentText", { email })}
      </p>
      <div className="mt-5 grid gap-2 sm:grid-cols-2">
        <Button asChild className="h-auto min-h-12 whitespace-normal py-2.5">
          <Link href="/">{t("backHome")}</Link>
        </Button>
        <Button variant="outline" onClick={onWriteAgain} className="h-auto min-h-12 whitespace-normal py-2.5">
          {t("writeAgain")}
        </Button>
      </div>
    </section>
  );
}
