"use client";

import { useState } from "react";
import axios from "axios";
import { zodResolver } from "@hookform/resolvers/zod";
import { useMutation } from "@tanstack/react-query";
import { useTranslations } from "next-intl";
import { useForm } from "react-hook-form";
import { Loader2, Mail, MailCheck } from "lucide-react";
import type { z } from "zod";

import AuthField from "@/components/auth/AuthField";
import AuthFormAlert from "@/components/auth/AuthFormAlert";
import { AuthCard, AuthSwitch } from "@/components/auth/AuthCard";
import { Button } from "@/components/ui/button";
import { authPath } from "@/lib/callbackUrl";
import { PASSWORD_RESET_TTL_MINUTES } from "@/lib/passwordResetConfig";
import { passwordResetRequestSchema } from "@/schemas/form/auth";

type RequestInput = z.infer<typeof passwordResetRequestSchema>;

/** `callbackUrl` must already be sanitised with safeCallbackUrl(). */
export default function ForgotPasswordForm({ callbackUrl }: { callbackUrl: string }) {
  const t = useTranslations("PasswordReset");
  const tAuth = useTranslations("Auth");
  const [sentTo, setSentTo] = useState<string | null>(null);

  const {
    register: field,
    handleSubmit,
    formState: { errors },
  } = useForm<RequestInput>({
    resolver: zodResolver(passwordResetRequestSchema),
    defaultValues: { email: "" },
  });

  const {
    mutate: request,
    isPending,
    isError,
  } = useMutation({
    mutationFn: async (values: RequestInput) => axios.post("/api/auth/password-reset", values),
    onSuccess: (_, { email }) => setSentTo(email),
  });

  const backToLogin = (
    <AuthSwitch question={t("rememberQuestion")} label={t("signIn")} href={authPath("/login", callbackUrl)} />
  );

  // Says "if": the page never tells whether an email has an account.
  if (sentTo) {
    return (
      <AuthCard
        key="sent"
        icon={MailCheck}
        title={t("sentTitle")}
        subtitle={t("sentText", { email: sentTo, minutes: PASSWORD_RESET_TTL_MINUTES })}
      >
        <p role="status" className="mt-3 text-pretty text-center text-sm leading-5 text-slate-600 dark:text-slate-300">
          {t("sentHelp")}
        </p>
        <Button
          variant="outline"
          onClick={() => setSentTo(null)}
          className="mt-4 h-auto min-h-12 w-full whitespace-normal py-2.5"
        >
          {t("tryAgain")}
        </Button>
        {backToLogin}
      </AuthCard>
    );
  }

  return (
    <AuthCard key="request" title={t("requestTitle")} subtitle={t("requestSubtitle")}>
      <form onSubmit={handleSubmit((values) => request(values))} noValidate className="mt-4 space-y-3">
        <AuthField
          {...field("email")}
          label={tAuth("emailLabel")}
          icon={Mail}
          type="email"
          autoComplete="email"
          error={errors.email?.message}
        />
        {isError && <AuthFormAlert>{t("requestError")}</AuthFormAlert>}
        <Button type="submit" disabled={isPending} className="sheen h-12 w-full text-base font-bold">
          {isPending && <Loader2 className="mr-2 h-4 w-4 animate-spin" aria-hidden="true" />}
          {isPending ? t("sending") : t("sendLink")}
        </Button>
      </form>
      {backToLogin}
    </AuthCard>
  );
}
