import { headers } from "next/headers";
import { after } from "next/server";

import { isAdminUserId } from "@/lib/adminIds";
import { prisma } from "@/lib/db";
import { isTrafficCollectionEnabled, visitorHashFrom } from "./collect";
import type { FunnelEvent } from "./config";

/**
 * Records that today's visitor reached a funnel step, after the response is
 * sent. Never throws: measuring must not break the action being measured.
 *
 * Only for visitors who already have a page view today. Browsers that opted
 * out or send Do Not Track / GPC never create one (see TrafficTracker), and
 * this is how the server, which can't see that choice, respects it.
 */
export async function trackFunnelEvent(name: FunnelEvent, userId?: string | null): Promise<void> {
  try {
    if (!isTrafficCollectionEnabled() || isAdminUserId(userId)) return;
    const visitorHash = visitorHashFrom(await headers(), new Date());
    if (!visitorHash) return;

    after(async () => {
      try {
        await prisma.$executeRaw`
          INSERT INTO "TrafficEvent" ("visitorHash", name, "createdAt")
          SELECT ${visitorHash}, ${name}, date_trunc('hour', now() AT TIME ZONE 'UTC')
          WHERE EXISTS (SELECT 1 FROM "TrafficPageView" WHERE "visitorHash" = ${visitorHash})
          ON CONFLICT DO NOTHING
        `;
      } catch (error) {
        console.error(`[traffic] event ${name} not recorded`, error);
      }
    });
  } catch (error) {
    console.error(`[traffic] event ${name} not recorded`, error);
  }
}
