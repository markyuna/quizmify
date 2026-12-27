import { NextResponse } from "next/server";

import { prisma } from "@/lib/db";
import { reportRouteError } from "@/lib/errors/report";
import { getAuthSession } from "@/lib/nextauth";
import { deleteAllAvatarFiles } from "@/lib/profilePhoto";

export async function DELETE() {
  const session = await getAuthSession();

  if (!session?.user?.id) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  try {
    // The photos first: once the account is gone, nothing leads to them and
    // the player can't try again.
    await deleteAllAvatarFiles(session.user.id);
    await prisma.user.delete({ where: { id: session.user.id } });
  } catch (error) {
    reportRouteError("DELETE /api/account", error);
    return NextResponse.json({ error: "Could not delete the account" }, { status: 500 });
  }

  return NextResponse.json({ ok: true });
}
