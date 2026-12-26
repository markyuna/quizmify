import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { getTranslations } from "next-intl/server";

import AdminNav from "@/components/admin/AdminNav";
import AdminTrafficExclusion from "@/components/admin/AdminTrafficExclusion";
import { getAdminSession } from "@/lib/admin";

export const metadata: Metadata = {
  robots: { index: false, follow: false },
};

export default async function AdminLayout({ children }: { children: React.ReactNode }) {
  if (!(await getAdminSession())) notFound();
  const t = await getTranslations("Admin");

  return (
    <div className="space-y-6">
      <AdminTrafficExclusion />
      <header className="flex flex-wrap items-center gap-x-6 gap-y-3">
        <h1 className="text-2xl font-bold tracking-tight text-slate-900 dark:text-white">{t("title")}</h1>
        <AdminNav />
      </header>
      {children}
    </div>
  );
}
