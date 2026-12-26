import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { getTranslations } from "next-intl/server";

import TrafficDashboard from "@/components/admin/traffic/TrafficDashboard";
import { getAdminSession } from "@/lib/admin";

export async function generateMetadata(): Promise<Metadata> {
  // Otherwise the 404 non-admins get would carry this page's title.
  if (!(await getAdminSession())) return {};
  const t = await getTranslations("PageMeta");
  return { title: t("adminTraffic.title") };
}

export default async function AdminTrafficPage() {
  if (!(await getAdminSession())) notFound();
  return <TrafficDashboard />;
}
