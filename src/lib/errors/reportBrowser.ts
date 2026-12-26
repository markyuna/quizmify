/** Sends an error shown by an error page to /admin/errors. Never throws. */
export function reportBrowserError(error: Error & { digest?: string }): void {
  // A digest means it happened on the server, which has already recorded it.
  if (error.digest) return;

  fetch("/api/client-error", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({
      name: error.name.slice(0, 200),
      message: error.message.slice(0, 2000),
      path: window.location.pathname,
    }),
    keepalive: true,
  }).catch(() => {});
}
