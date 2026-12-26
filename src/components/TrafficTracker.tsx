"use client";

import * as React from "react";
import { usePathname } from "next/navigation";

import {
  TRAFFIC_IDLE_AFTER_MS,
  TRAFFIC_MAX_ENGAGED_MS,
  TRAFFIC_PING_INTERVAL_MS,
} from "@/lib/traffic/config";
import { hasBrowserPrivacySignal, hasTrafficOptOut } from "@/lib/traffic/optOut";

/**
 * Deliberately no "scroll": browsers and scripts also scroll on their own,
 * and this list is what separates people from scrapers on the dashboard.
 */
const INPUT_EVENTS = ["pointermove", "pointerdown", "touchstart", "wheel", "keydown"] as const;

function isMeasured(): boolean {
  return !hasTrafficOptOut() && !hasBrowserPrivacySignal();
}

function post(url: string, body: object): Promise<unknown> {
  return fetch(url, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(body),
    keepalive: true,
  }).catch(() => {
    // Best-effort: a lost measurement is not worth a retry.
  });
}

/**
 * First-party page view tracking for /admin/traffic, mounted once in the
 * root layout. Sends one page view per route, then pings the time the page
 * was actually in use (visible, with recent input). Writes nothing to the
 * browser -- no cookie, no storage -- and only reads the opt-out flag.
 */
export default function TrafficTracker() {
  const pathname = usePathname();
  // Referrer and UTM tags describe how the visitor arrived, so they go with
  // the first page of this load only.
  const landed = React.useRef(false);
  const interacted = React.useRef(false);

  React.useEffect(() => {
    if (!pathname || pathname.startsWith("/admin") || !isMeasured()) return;
    // Absent on insecure origins and very old browsers.
    if (typeof crypto.randomUUID !== "function") return;

    const id = crypto.randomUUID();
    const isLanding = !landed.current;
    landed.current = true;
    const params = isLanding ? new URLSearchParams(window.location.search) : null;

    const pageViewSent = post("/api/traffic", {
      id,
      path: pathname,
      referrer: (isLanding && document.referrer) || undefined,
      utmSource: params?.get("utm_source") ?? undefined,
      utmMedium: params?.get("utm_medium") ?? undefined,
      utmCampaign: params?.get("utm_campaign") ?? undefined,
      interacted: interacted.current,
      automated: navigator.webdriver === true,
    });

    let engagedMs = 0;
    let reportedMs = 0;
    let visible = document.visibilityState === "visible";
    let lastTick = Date.now();
    let lastInput = lastTick;

    const accumulate = () => {
      const now = Date.now();
      if (visible) {
        const activeUntil = Math.min(now, lastInput + TRAFFIC_IDLE_AFTER_MS);
        if (activeUntil > lastTick) engagedMs += activeUntil - lastTick;
      }
      lastTick = now;
    };

    const ping = (leaving = false) => {
      if (!isMeasured()) return;
      reportedMs = engagedMs;
      const body = {
        id,
        engagedMs: Math.min(Math.round(engagedMs), TRAFFIC_MAX_ENGAGED_MS),
        interacted: interacted.current,
      };
      if (leaving) {
        navigator.sendBeacon(
          "/api/traffic/ping",
          new Blob([JSON.stringify(body)], { type: "application/json" })
        );
      } else {
        // Waits for the row this ping updates to exist.
        void pageViewSent.then(() => post("/api/traffic/ping", body));
      }
    };

    const onInput = (event: Event) => {
      if (!event.isTrusted) return;
      const now = Date.now();
      // pointermove fires continuously; once a second is plenty.
      if (interacted.current && now - lastInput < 1000) return;
      accumulate();
      lastInput = now;
      if (!interacted.current) {
        interacted.current = true;
        ping();
      }
    };

    const onVisibilityChange = () => {
      accumulate();
      visible = document.visibilityState === "visible";
      if (visible) lastInput = Date.now();
      else ping(true);
    };

    const intervalId = setInterval(() => {
      accumulate();
      if (engagedMs > reportedMs) ping();
    }, TRAFFIC_PING_INTERVAL_MS);

    for (const name of INPUT_EVENTS) window.addEventListener(name, onInput, { passive: true });
    document.addEventListener("visibilitychange", onVisibilityChange);

    return () => {
      clearInterval(intervalId);
      for (const name of INPUT_EVENTS) window.removeEventListener(name, onInput);
      document.removeEventListener("visibilitychange", onVisibilityChange);
      accumulate();
      ping();
    };
  }, [pathname]);

  return null;
}
