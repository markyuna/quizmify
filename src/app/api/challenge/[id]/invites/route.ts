import { after, NextResponse } from "next/server";
import { z } from "zod";

import { inviteFriend } from "@/lib/challengeInvites";
import { notifyChallengeInvite } from "@/lib/challengeNotifications";
import { reportRouteError } from "@/lib/errors/report";
import { getAuthSession } from "@/lib/nextauth";

const inviteSchema = z.object({ friendId: z.string().min(1).max(64) });

const FAILURES = {
  not_found: { error: "NOT_FOUND", status: 404 },
  not_friends: { error: "NOT_FRIENDS", status: 403 },
  rate_limited: { error: "RATE_LIMITED", status: 429 },
} as const;

/** Invites one of the creator's friends to their challenge. */
export async function POST(req: Request, { params }: RouteContext<"/api/challenge/[id]/invites">) {
  const session = await getAuthSession();
  const userId = session?.user?.id;
  if (!userId) return NextResponse.json({ error: "UNAUTHORIZED" }, { status: 401 });

  const parsed = inviteSchema.safeParse(await req.json().catch(() => null));
  if (!parsed.success) return NextResponse.json({ error: "INVALID_REQUEST" }, { status: 400 });

  try {
    const { id } = await params;
    const { friendId } = parsed.data;
    const outcome = await inviteFriend(id, userId, friendId);
    if (outcome === "created") after(() => notifyChallengeInvite(id, friendId));
    if (outcome === "created" || outcome === "already_invited") return new NextResponse(null, { status: 204 });
    const { error, status } = FAILURES[outcome];
    return NextResponse.json({ error }, { status });
  } catch (error) {
    reportRouteError("POST /api/challenge/[id]/invites", error);
    return NextResponse.json({ error: "INTERNAL_ERROR" }, { status: 500 });
  }
}
