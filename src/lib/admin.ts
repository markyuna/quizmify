import { notFound, redirect } from "next/navigation";

import { getAuthSession } from "@/lib/nextauth";

/**
 * Admin access is an allowlist of User ids in ADMIN_USER_IDS (comma
 * separated), not a DB column or a list of emails: ids can't be claimed by
 * someone else, whereas email/password sign-up doesn't verify the address.
 * Unset or empty means nobody is an admin.
 */
export function isAdminUserId(userId: string | null | undefined): boolean {
  if (!userId) return false;
  return (process.env.ADMIN_USER_IDS ?? "")
    .split(",")
    .map((id) => id.trim())
    .filter(Boolean)
    .includes(userId);
}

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
export async function requireAdminPage(): Promise<void> {
  const session = await getAuthSession();
  if (!session) redirect("/login?callbackUrl=%2Fadmin");
  if (!isAdminUserId(session.user?.id)) notFound();
}
