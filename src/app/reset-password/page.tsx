import type { Metadata } from "next";
import { getTranslations } from "next-intl/server";

import ResetPasswordForm from "@/components/auth/ResetPasswordForm";

export async function generateMetadata(): Promise<Metadata> {
  const t = await getTranslations("PageMeta");
  return {
    title: t("resetPassword.title"),
    robots: { index: false },
  };
}

/**
 * Where the link of the email leads. Open to signed-in visitors too: the
 * link may be for another account than the one this browser is using.
 */
export default function ResetPasswordPage() {
  return (
    <div className="mx-auto w-full max-w-md">
      <ResetPasswordForm />
    </div>
  );
}
