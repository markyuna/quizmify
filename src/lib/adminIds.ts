/**
 * Admin access is an allowlist of User ids in ADMIN_USER_IDS (comma
 * separated), not a DB column or a list of emails: ids can't be claimed by
 * someone else, whereas email/password sign-up doesn't verify the address.
 * Unset or empty means nobody is an admin.
 *
 * Kept apart from admin.ts, which imports nextauth.ts: nextauth.ts records
 * sign-ups through traffic/events.ts, which needs this list.
 */
export function getAdminUserIds(): string[] {
  return (process.env.ADMIN_USER_IDS ?? "")
    .split(",")
    .map((id) => id.trim())
    .filter(Boolean);
}

export function isAdminUserId(userId: string | null | undefined): boolean {
  return Boolean(userId) && getAdminUserIds().includes(userId as string);
}
