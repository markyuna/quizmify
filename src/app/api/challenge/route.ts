import { NextResponse } from "next/server";
import { z } from "zod";

import { getOrCreateChallenge } from "@/lib/challenge";
import { listInvitableFriends } from "@/lib/challengeInvites";
import { reportRouteError } from "@/lib/errors/report";
import { getAuthSession } from "@/lib/nextauth";
import { buildShareUrl, CHALLENGE_KINDS, challengePreviewPath } from "@/lib/share";
import { getSiteUrl } from "@/lib/site";

const createChallengeSchema = z.object({
  gameId: z.string().min(1).max(64),
  kind: z.enum(CHALLENGE_KINDS).default("quiz"),
});

/** Turns one of the player's finished quizzes or painter games into a link to share. */
export async function POST(req: Request) {
  const session = await getAuthSession();
  if (!session?.user?.id) return NextResponse.json({ error: "UNAUTHORIZED" }, { status: 401 });

  try {
    const { gameId, kind } = createChallengeSchema.parse(await req.json());
    const id = await getOrCreateChallenge(kind, gameId, session.user.id);
    if (!id) return NextResponse.json({ error: "NOT_FOUND" }, { status: 404 });
    // The link is worth having even if the friends can't be listed.
    const friends = await listInvitableFriends(id, session.user.id).catch((error) => {
      reportRouteError("POST /api/challenge", error);
      return [];
    });
    return NextResponse.json({
      id,
      friends,
      url: buildShareUrl(getSiteUrl(), `/challenge/${id}`, "challenge"),
      previewPath: challengePreviewPath(id),
    });
  } catch (error) {
    if (error instanceof z.ZodError || error instanceof SyntaxError) {
      return NextResponse.json({ error: "INVALID_REQUEST" }, { status: 400 });
    }
    reportRouteError("POST /api/challenge", error);
    return NextResponse.json({ error: "INTERNAL_ERROR" }, { status: 500 });
  }
}
