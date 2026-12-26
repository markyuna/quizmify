import type { Metadata } from "next";
import { Suspense } from "react";
import { redirect } from "next/navigation";
import { getTranslations } from "next-intl/server";

import AuthFormAlert from "@/components/auth/AuthFormAlert";
import AuthLayout from "@/components/auth/AuthLayout";
import CredentialsLoginForm from "@/components/CredentialsLoginForm";
import IdleLogoutNotice from "@/components/IdleLogoutNotice";
import { authPath, safeCallbackUrl } from "@/lib/callbackUrl";
import { getAuthSession } from "@/lib/nextauth";

export async function generateMetadata(): Promise<Metadata> {
  const t = await getTranslations("PageMeta");
  return {
    title: t("login.title"),
    alternates: {
      canonical: "/login",
    },
  };
}

export default async function LoginPage({ searchParams }: PageProps<"/login">) {
  const { callbackUrl: callbackParam, error } = await searchParams;
  const callbackUrl = safeCallbackUrl(callbackParam);
  const session = await getAuthSession();
  const t = await getTranslations("Login");
  const tAuth = await getTranslations("Auth");

  if (session?.user) {
    redirect(callbackUrl);
  }

  return (
    <>
      <Suspense fallback={null}>
        <IdleLogoutNotice />
      </Suspense>
      <AuthLayout
        title={t("cardTitle")}
        subtitle={t("cardSubtitle")}
        callbackUrl={callbackUrl}
        notice={
          // Where NextAuth sends people when signing in with Google fails.
          error === "OAuthAccountNotLinked" ? (
            <AuthFormAlert>{t("googleNotLinked")}</AuthFormAlert>
          ) : typeof error === "string" && error.startsWith("OAuth") ? (
            <AuthFormAlert>{t("googleError")}</AuthFormAlert>
          ) : null
        }
        switchTo={{
          question: tAuth("noAccount"),
          label: tAuth("createAccountLink"),
          href: authPath("/register", callbackUrl),
        }}
      >
        <CredentialsLoginForm callbackUrl={callbackUrl} />
      </AuthLayout>
    </>
  );
}
