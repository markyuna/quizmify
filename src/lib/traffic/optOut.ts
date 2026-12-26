import { TRAFFIC_OPT_OUT_KEY } from "./config";

const CHANGE_EVENT = "quizmify:traffic-opt-out-change";

/** Whether this browser asked not to be measured with our own switch. */
export function hasTrafficOptOut(): boolean {
  try {
    return localStorage.getItem(TRAFFIC_OPT_OUT_KEY) === "1";
  } catch {
    // Storage blocked: nothing could have been saved.
    return false;
  }
}

/** Do Not Track / Global Privacy Control, honoured like our own switch. */
export function hasBrowserPrivacySignal(): boolean {
  const nav = navigator as Navigator & { globalPrivacyControl?: boolean };
  return nav.globalPrivacyControl === true || nav.doNotTrack === "1";
}

export function setTrafficOptOut(optedOut: boolean): void {
  // Opting out also erases what was already recorded today.
  if (optedOut && !hasTrafficOptOut()) {
    void fetch("/api/traffic", { method: "DELETE", keepalive: true }).catch(() => {});
  }
  try {
    if (optedOut) localStorage.setItem(TRAFFIC_OPT_OUT_KEY, "1");
    else localStorage.removeItem(TRAFFIC_OPT_OUT_KEY);
  } catch {
    // Storage blocked -- the switch simply won't move.
  }
  window.dispatchEvent(new Event(CHANGE_EVENT));
}

/** For useSyncExternalStore: this tab (custom event) and others (storage). */
export function subscribeToTrafficOptOut(callback: () => void): () => void {
  window.addEventListener(CHANGE_EVENT, callback);
  window.addEventListener("storage", callback);
  return () => {
    window.removeEventListener(CHANGE_EVENT, callback);
    window.removeEventListener("storage", callback);
  };
}
