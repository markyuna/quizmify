"use client";

import { useEffect, useRef, useState } from "react";
import axios from "axios";
import { zodResolver } from "@hookform/resolvers/zod";
import { useMutation } from "@tanstack/react-query";
import { signIn } from "next-auth/react";
import { useTranslations } from "next-intl";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useForm } from "react-hook-form";
import { Check, LinkIcon, Loader2, Lock } from "lucide-react";
import type { z } from "zod";

import { AuthCard } from "@/components/auth/AuthCard";
import AuthField from "@/components/auth/AuthField";
import AuthFormAlert from "@/components/auth/AuthFormAlert";
import { Button } from "@/components/ui/button";
import { DEFAULT_CALLBACK_URL } from "@/lib/callbackUrl";
import { newPasswordSchema } from "@/schemas/form/auth";

type NewPasswordInput = z.infer<typeof newPasswordSchema>;

/** `done`: saved, but signing in afterwards failed, so they do it by hand. */
type Step = "checking" | "ready" | "invalid" | "done";

const CTA = "sheen mt-4 h-auto min-h-12 w-full whitespace-normal py-2.5 text-base font-bold";

export default function ResetPasswordForm() {
  const t = useTranslations("PasswordReset");
  const tAuth = useTranslations("Auth");
  const router = useRouter();
  const tokenRef = useRef<string | null>(null);
  const [step, setStep] = useState<Step>("checking");

  const {
    register: field,
    handleSubmit,
    formState: { errors },
  } = useForm<NewPasswordInput>({
    resolver: zodResolver(newPasswordSchema),
    defaultValues: { password: "" },
  });

  useEffect(() => {
    let cancelled = false;

    async function readLink() {
      const fromLink = new URLSearchParams(window.location.hash.slice(1)).get("token");
      if (fromLink) {
        tokenRef.current = fromLink;
        // Out of the address bar, the history and any screenshot at once.
        window.history.replaceState(null, "", window.location.pathname);
      }

      if (!tokenRef.current) {
        setStep("invalid");
        return;
      }

      setStep("checking");
      const valid = await axios
        .post<{ valid: boolean }>("/api/auth/password-reset/check", { token: tokenRef.current })
        .then((res) => res.data.valid)
        // Can't tell: show the form, saving checks the link again.
        .catch(() => true);
      if (!cancelled) setStep(valid ? "ready" : "invalid");
    }

    // Opening a second link in this same tab only changes the hash.
    const onHashChange = () => {
      if (window.location.hash) void readLink();
    };

    void readLink();
    window.addEventListener("hashchange", onHashChange);
    return () => {
      cancelled = true;
      window.removeEventListener("hashchange", onHashChange);
    };
  }, []);

  const {
    mutate: save,
    isPending,
    isSuccess,
    isError,
  } = useMutation({
    mutationFn: async ({ password }: NewPasswordInput) => {
      const { data } = await axios.post<{ email: string }>("/api/auth/password-reset/confirm", {
        token: tokenRef.current,
        password,
      });
      const result = await signIn("credentials", { email: data.email, password, redirect: false }).catch(() => null);
      return Boolean(result && !result.error);
    },
    onSuccess: (signedIn) => {
      if (!signedIn) {
        setStep("done");
        return;
      }
      // See CredentialsLoginForm for why refresh() is needed alongside push().
      router.push(DEFAULT_CALLBACK_URL);
      router.refresh();
    },
    onError: (error) => {
      if (axios.isAxiosError(error) && error.response?.status === 410) setStep("invalid");
    },
  });

  if (step === "checking") {
    return (
      <p role="status" className="flex items-center justify-center gap-2 py-16 text-sm text-slate-600 dark:text-slate-300">
        <Loader2 className="h-5 w-5 animate-spin" aria-hidden="true" />
        {t("checking")}
      </p>
    );
  }

  if (step === "invalid") {
    return (
      <AuthCard key="invalid" icon={LinkIcon} title={t("invalidTitle")} subtitle={t("invalidText")}>
        <Button asChild className={CTA}>
          <Link href="/forgot-password">{t("requestNew")}</Link>
        </Button>
      </AuthCard>
    );
  }

  if (step === "done") {
    return (
      <AuthCard key="done" icon={Check} title={t("doneTitle")} subtitle={t("doneText")}>
        <Button asChild className={CTA}>
          <Link href="/login">{t("signIn")}</Link>
        </Button>
      </AuthCard>
    );
  }

  // Stays busy after saving, until the next page takes over.
  const busy = isPending || isSuccess;

  return (
    <AuthCard key="ready" title={t("newTitle")} subtitle={t("newSubtitle")}>
      <form onSubmit={handleSubmit((values) => save(values))} noValidate className="mt-4 space-y-3">
        <AuthField
          {...field("password")}
          label={t("newPasswordLabel")}
          icon={Lock}
          type="password"
          autoComplete="new-password"
          hint={tAuth("passwordHint")}
          error={errors.password?.message}
        />
        {isError && <AuthFormAlert>{t("saveError")}</AuthFormAlert>}
        <Button type="submit" disabled={busy} className="sheen h-12 w-full text-base font-bold">
          {busy && <Loader2 className="mr-2 h-4 w-4 animate-spin" aria-hidden="true" />}
          {busy ? t("saving") : t("save")}
        </Button>
      </form>
    </AuthCard>
  );
}
