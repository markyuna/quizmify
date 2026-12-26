import { NextResponse } from "next/server";

import { deleteChallenge } from "@/lib/challenge";
import { reportRouteError } from "@/lib/errors/report";
import { getAuthSession } from "@/lib/nextauth";

/** Stops sharing: only for the person who created the challenge. */
export async function DELETE(_req: Request, { params }: RouteContext<"/api/challenge/[id]">) {
  const session = await getAuthSession();
  if (!session?.user?.id) return NextResponse.json({ error: "UNAUTHORIZED" }, { status: 401 });

  try {
    const deleted = await deleteChallenge((await params).id, session.user.id);
    return deleted
      ? new NextResponse(null, { status: 204 })
      : NextResponse.json({ error: "NOT_FOUND" }, { status: 404 });
  } catch (error) {
    reportRouteError("DELETE /api/challenge/[id]", error);
    return NextResponse.json({ error: "INTERNAL_ERROR" }, { status: 500 });
  }
}
