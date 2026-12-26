import type { Metadata } from "next";
import { redirect } from "next/navigation";
import { getTranslations } from "next-intl/server";

import AuthLayout from "@/components/auth/AuthLayout";
import RegisterForm from "@/components/RegisterForm";
import { authPath, safeCallbackUrl } from "@/lib/callbackUrl";
import { getAuthSession } from "@/lib/nextauth";

export async function generateMetadata(): Promise<Metadata> {
  const t = await getTranslations("PageMeta");
  return {
    title: t("register.title"),
    alternates: {
      canonical: "/register",
    },
  };
}

export default async function RegisterPage({ searchParams }: PageProps<"/register">) {
  const callbackUrl = safeCallbackUrl((await searchParams).callbackUrl);
  const session = await getAuthSession();
  const t = await getTranslations("Auth");

  if (session?.user) {
    redirect(callbackUrl);
  }

  return (
    <AuthLayout
      title={t("createAccountTitle")}
      subtitle={t("createAccountSubtitle")}
      callbackUrl={callbackUrl}
      switchTo={{
        question: t("alreadyHaveAccount"),
        label: t("signInLink"),
        href: authPath("/login", callbackUrl),
      }}
    >
      <RegisterForm callbackUrl={callbackUrl} />
    </AuthLayout>
  );
}
