import type { Metadata } from "next";
import { getTranslations } from "next-intl/server";
import { redirect } from "next/navigation";

import PeintreCreation from "@/components/PeintreCreation";
import { getAuthSession } from "@/lib/nextauth";

export async function generateMetadata(): Promise<Metadata> {
  const t = await getTranslations("PageMeta");
  return { title: t("peintre.title") };
}

export default async function PeintrePage() {
  const session = await getAuthSession();
  if (!session?.user?.id) redirect("/login");

  return (
    <div className="mx-auto w-full max-w-2xl px-4 py-6 sm:py-8">
      <PeintreCreation />
    </div>
  );
}
