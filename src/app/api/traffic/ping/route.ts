import { NextResponse } from "next/server";

import {
  isSameOriginRequest,
  isTrafficCollectionEnabled,
  pingSchema,
  recordPing,
} from "@/lib/traffic/collect";

/**
 * Engagement update for a page view already recorded by /api/traffic. An
 * unknown id (admin, opted-out or filtered visitor) simply updates nothing.
 */
export async function POST(req: Request) {
  const done = () => new NextResponse(null, { status: 204 });
  if (!isTrafficCollectionEnabled() || !isSameOriginRequest(req)) return done();

  try {
    const parsed = pingSchema.safeParse(await req.json());
    if (parsed.success) await recordPing(parsed.data);
  } catch (error) {
    console.error("[traffic] ping not recorded", error);
  }
  return done();
}
