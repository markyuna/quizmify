import { NextResponse } from "next/server";

import { isAdminUserId } from "@/lib/admin";
import { getAuthSession } from "@/lib/nextauth";
import {
  isSameOriginRequest,
  isTrafficCollectionEnabled,
  pageViewSchema,
  recordPageView,
} from "@/lib/traffic/collect";

/**
 * Records one page view (see TrafficTracker.tsx). Always answers 204, whether
 * or not anything was stored: measuring must never surface as an error to a
 * visitor, and a bot learns nothing about what was filtered.
 */
export async function POST(req: Request) {
  const done = () => new NextResponse(null, { status: 204 });
  if (!isTrafficCollectionEnabled() || !isSameOriginRequest(req)) return done();

  try {
    const parsed = pageViewSchema.safeParse(await req.json());
    if (!parsed.success) return done();

    const session = await getAuthSession();
    if (isAdminUserId(session?.user?.id)) return done();

    await recordPageView(req, parsed.data);
  } catch (error) {
    console.error("[traffic] page view not recorded", error);
  }
  return done();
}
