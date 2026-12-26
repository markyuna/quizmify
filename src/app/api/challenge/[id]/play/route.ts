import { NextResponse } from "next/server";

import { startChallengePlay } from "@/lib/challenge";
import { reportRouteError } from "@/lib/errors/report";
import { getGuestIdFromCookie } from "@/lib/guestQuiz";
import { getAuthSession } from "@/lib/nextauth";
import { isUserAtFreeLimit } from "@/lib/paywall";
import { trackFunnelEvent } from "@/lib/traffic/events";

const STATUS = { NOT_FOUND: 404, OWN_CHALLENGE: 403, CHALLENGE_FULL: 409 } as const;

/** Starts (or resumes) the visitor's go at a challenge, with or without an account. */
export async function POST(_req: Request, { params }: RouteContext<"/api/challenge/[id]/play">) {
  const session = await getAuthSession();
  const userId = session?.user?.id ?? null;
  const guestId = userId ? null : await getGuestIdFromCookie();
  if (!userId && !guestId) return NextResponse.json({ error: "UNAUTHORIZED" }, { status: 401 });

  try {
    // Same limit as any other quiz (POST /api/game).
    if (userId && (await isUserAtFreeLimit(userId))) {
      return NextResponse.json({ error: "FREE_LIMIT_REACHED" }, { status: 403 });
    }

    const result = await startChallengePlay((await params).id, { userId, guestId });
    if ("error" in result) {
      return NextResponse.json({ error: result.error }, { status: STATUS[result.error] });
    }
    if (result.created) await trackFunnelEvent(userId ? "account_game" : "guest_start", userId);
    return NextResponse.json({ gameId: result.gameId });
  } catch (error) {
    reportRouteError("POST /api/challenge/[id]/play", error);
    return NextResponse.json({ error: "INTERNAL_ERROR" }, { status: 500 });
  }
}
