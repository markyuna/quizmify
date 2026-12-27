export const DEFAULT_CALLBACK_URL = "/dashboard";

/**
 * Where to go after signing in, from the login page's ?callbackUrl=. Only a
 * path on this site is accepted: the value comes from the address bar, so a
 * crafted link must not be able to send someone elsewhere after signing in.
 */
export function safeCallbackUrl(value: string | string[] | undefined): string {
  if (typeof value !== "string" || !value.startsWith("/")) return DEFAULT_CALLBACK_URL;
  try {
    // Resolved the way a browser would, which catches "//host" and "/\\host".
    const base = "http://internal.invalid";
    const url = new URL(value, base);
    // "/..//host" stays on this origin but normalises to the path "//host".
    if (url.origin !== base || url.pathname.startsWith("//")) return DEFAULT_CALLBACK_URL;
    return `${url.pathname}${url.search}${url.hash}`;
  } catch {
    return DEFAULT_CALLBACK_URL;
  }
}

/** A sign-in page, coming back to `callbackUrl` (already sanitised) afterwards. */
export function authPath(page: "/login" | "/register" | "/forgot-password", callbackUrl: string): string {
  return callbackUrl === DEFAULT_CALLBACK_URL
    ? page
    : `${page}?callbackUrl=${encodeURIComponent(callbackUrl)}`;
}
