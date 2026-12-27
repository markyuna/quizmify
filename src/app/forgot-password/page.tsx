import type { Metadata } from "next";
import { redirect } from "next/navigation";
import { getTranslations } from "next-intl/server";

import ForgotPasswordForm from "@/components/auth/ForgotPasswordForm";
import { safeCallbackUrl } from "@/lib/callbackUrl";
import { getAuthSession } from "@/lib/nextauth";

export async function generateMetadata(): Promise<Metadata> {
  const t = await getTranslations("PageMeta");
  return {
    title: t("forgotPassword.title"),
    robots: { index: false },
  };
}

export default async function ForgotPasswordPage({ searchParams }: PageProps<"/forgot-password">) {
  const callbackUrl = safeCallbackUrl((await searchParams).callbackUrl);
  const session = await getAuthSession();

  if (session?.user) {
    redirect(callbackUrl);
  }

  return (
    <div className="mx-auto w-full max-w-md">
      <ForgotPasswordForm callbackUrl={callbackUrl} />
    </div>
  );
}
