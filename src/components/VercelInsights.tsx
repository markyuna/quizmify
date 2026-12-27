"use client";

import { Analytics } from "@vercel/analytics/next";
import { SpeedInsights } from "@vercel/speed-insights/next";

/** What follows the "#" can be a secret: the link that resets a password. */
function withoutHash<T extends { url: string }>(event: T): T {
  return { ...event, url: event.url.split("#")[0] };
}

export default function VercelInsights() {
  return (
    <>
      <SpeedInsights beforeSend={withoutHash} />
      <Analytics beforeSend={withoutHash} />
    </>
  );
}
