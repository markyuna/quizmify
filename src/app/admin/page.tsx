import { notFound, redirect } from "next/navigation";

import { getAdminSession } from "@/lib/admin";

export default async function AdminPage() {
  if (!(await getAdminSession())) notFound();
  redirect("/admin/traffic");
}
