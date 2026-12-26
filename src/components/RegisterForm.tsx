"use client";

import * as React from "react";
import axios from "axios";
import { signIn } from "next-auth/react";
import { useRouter } from "next/navigation";
import { useMutation } from "@tanstack/react-query";
import { useForm } from "react-hook-form";
import type { z } from "zod";
import { zodResolver } from "@hookform/resolvers/zod";
import { useTranslations } from "next-intl";
import { Loader2, Lock, Mail, User } from "lucide-react";

import AuthField from "@/components/auth/AuthField";
import AuthFormAlert from "@/components/auth/AuthFormAlert";
import { DEFAULT_CALLBACK_URL } from "@/lib/callbackUrl";
import { registerSchema } from "@/schemas/form/auth";
import { Button } from "./ui/button";

type RegisterInput = z.infer<typeof registerSchema>;

/**
 * No "confirm password" field: the password can be shown instead, which
 * catches the same typos with one field less.
 *
 * `callbackUrl` must already be sanitised with safeCallbackUrl().
 */
export default function RegisterForm({
  callbackUrl = DEFAULT_CALLBACK_URL,
}: {
  callbackUrl?: string;
}) {
  const router = useRouter();
  const t = useTranslations("Auth");
  const [failed, setFailed] = React.useState(false);

  const {
    register: field,
    handleSubmit,
    setError,
    formState: { errors },
  } = useForm<RegisterInput>({
    resolver: zodResolver(registerSchema),
    defaultValues: { name: "", email: "", password: "" },
  });

  const {
    mutate: createAccount,
    isPending,
    isSuccess,
  } = useMutation({
    mutationFn: async (values: RegisterInput) => {
      await axios.post("/api/auth/register", values);

      const result = await signIn("credentials", {
        email: values.email,
        password: values.password,
        redirect: false,
      });

      if (!result || result.error) {
        throw new Error("SIGNIN_FAILED_AFTER_REGISTER");
      }
    },
    onMutate: () => setFailed(false),
    onSuccess: () => {
      // See CredentialsLoginForm for why refresh() is needed alongside push().
      router.push(callbackUrl);
      router.refresh();
    },
    onError: (error) => {
      if (axios.isAxiosError(error) && error.response?.status === 409) {
        setError("email", { message: "emailInUse" }, { shouldFocus: true });
        return;
      }
      setFailed(true);
    },
  });

  // Stays busy after signing up, until the next page takes over.
  const busy = isPending || isSuccess;

  return (
    <form onSubmit={handleSubmit((values) => createAccount(values))} noValidate className="space-y-3">
      <AuthField
        {...field("name")}
        label={t("nameLabel")}
        icon={User}
        autoComplete="name"
        error={errors.name?.message}
      />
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
        autoComplete="new-password"
        hint={t("passwordHint")}
        error={errors.password?.message}
      />

      {failed && <AuthFormAlert>{t("registerError")}</AuthFormAlert>}

      <Button type="submit" disabled={busy} className="sheen h-12 w-full text-base font-bold">
        {busy && <Loader2 className="mr-2 h-4 w-4 animate-spin" aria-hidden="true" />}
        {busy ? t("creatingAccount") : t("createAccount")}
      </Button>
    </form>
  );
}
