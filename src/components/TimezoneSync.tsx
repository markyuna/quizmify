"use client";

import * as React from "react";
import { usePathname } from "next/navigation";
import { useSession } from "next-auth/react";

const SYNCED_FLAG = "quizmify:timezone-synced";

/**
 * Fire-and-forget: reports the browser's IANA timezone to the server once
 * per browser session (not on every page load) so notification cron jobs
 * can send reminders at a reasonable local hour instead of a single blind
 * UTC time. Only sent once signed in: the endpoint needs a session.
 *
 * Lives in the root layout, which Next.js does NOT remount on client-side
 * navigation -- only on a full page load. If the first mount happens while
 * logged out (e.g. landing on /login), a plain `useEffect(fn, [])` would
 * never get another chance to sync after the user signs in via a
 * router.push. Depending on `status` and `pathname` re-runs the check after
 * that sign-in, and on every route change until it actually succeeds.
 *
 * Renders nothing.
 */
export default function TimezoneSync() {
  const pathname = usePathname();
  const { status } = useSession();

  React.useEffect(() => {
    if (status !== "authenticated") return;
    if (sessionStorage.getItem(SYNCED_FLAG)) return;

    const timezone = Intl.DateTimeFormat().resolvedOptions().timeZone;
    if (!timezone) return;

    fetch("/api/user/timezone", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ timezone }),
    })
      .then((res) => {
        if (res.ok) sessionStorage.setItem(SYNCED_FLAG, "1");
      })
      .catch(() => {
        /* best-effort -- next route change will retry */
      });
  }, [pathname, status]);

  return null;
}
