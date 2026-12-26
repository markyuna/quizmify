import { notFound, redirect } from "next/navigation";

import { isAdminUserId } from "@/lib/adminIds";
import { getAuthSession } from "@/lib/nextauth";

/**
 * The session if the current user is an admin, null otherwise. API routes
 * answer null with a 404 (never a 403); pages use requireAdminPage().
 */
export async function getAdminSession() {
  const session = await getAuthSession();
  return session && isAdminUserId(session.user?.id) ? session : null;
}

/**
 * Guard for admin pages: signed-out visitors go to the login page and come
 * back to /admin afterwards; signed-in non-admins get a 404. Call it in every
 * admin page: a layout check alone isn't enough, since layouts don't
 * re-render on client-side navigation.
 */
export async function requireAdminPage() {
  const session = await getAuthSession();
  if (!session) redirect("/login?callbackUrl=%2Fadmin");
  if (!isAdminUserId(session.user?.id)) notFound();
  return session;
}
