"use client";

import * as React from "react";
import Link from "next/link";
import { signIn } from "next-auth/react";
import { useRouter } from "next/navigation";
import { useMutation } from "@tanstack/react-query";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { useTranslations } from "next-intl";
import { Loader2, Lock, Mail } from "lucide-react";

import AuthField from "@/components/auth/AuthField";
import AuthFormAlert from "@/components/auth/AuthFormAlert";
import { authPath, DEFAULT_CALLBACK_URL } from "@/lib/callbackUrl";
import { loginSchema } from "@/schemas/form/auth";
import { Button } from "./ui/button";
import type { z } from "zod";

type LoginInput = z.infer<typeof loginSchema>;

/** `callbackUrl` must already be sanitised with safeCallbackUrl(). */
export default function CredentialsLoginForm({
  callbackUrl = DEFAULT_CALLBACK_URL,
}: {
  callbackUrl?: string;
}) {
  const router = useRouter();
  const t = useTranslations("Auth");

  const {
    register: field,
    handleSubmit,
    formState: { errors },
  } = useForm<LoginInput>({
    resolver: zodResolver(loginSchema),
    defaultValues: { email: "", password: "" },
  });

  const {
    mutate: login,
    isPending,
    isSuccess,
    isError,
  } = useMutation({
    mutationFn: async (values: LoginInput) => {
      const result = await signIn("credentials", {
        email: values.email,
        password: values.password,
        redirect: false,
      });

      if (!result || result.error) {
        throw new Error("INVALID_CREDENTIALS");
      }
    },
    onSuccess: () => {
      // A client-side push alone leaves the root layout (navbar) rendered
      // from before sign-in, since Next.js reuses the unchanged layout
      // segment. refresh() re-fetches the server tree so it picks up the
      // new session immediately, matching what a full-page OAuth redirect
      // would do.
      router.push(callbackUrl);
      router.refresh();
    },
  });

  // Stays busy after signing in, until the next page takes over.
  const busy = isPending || isSuccess;

  return (
    <form onSubmit={handleSubmit((values) => login(values))} noValidate className="space-y-3">
      <AuthField
        {...field("email")}
        label={t("emailLabel")}
        icon={Mail}
        type="email"
        autoComplete="email"
        error={errors.email?.message}
      />
      <AuthField
        {...field("password")}
        label={t("passwordLabel")}
        icon={Lock}
        type="password"
        autoComplete="current-password"
        error={errors.password?.message}
      />
      <Link
        href={authPath("/forgot-password", callbackUrl)}
        className="-my-1 ml-auto flex min-h-8 w-fit items-center text-sm font-semibold text-violet-700 hover:underline dark:text-violet-300"
      >
        {t("forgotPassword")}
      </Link>

      {/* Deliberately generic: never confirm/deny whether an email is
          registered, to avoid account enumeration on the login form. */}
      {isError && <AuthFormAlert>{t("invalidCredentials")}</AuthFormAlert>}

      <Button type="submit" disabled={busy} className="sheen h-12 w-full text-base font-bold">
        {busy && <Loader2 className="mr-2 h-4 w-4 animate-spin" aria-hidden="true" />}
        {busy ? t("signingIn") : t("signIn")}
      </Button>
    </form>
  );
}
