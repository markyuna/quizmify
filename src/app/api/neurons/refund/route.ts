import { after, NextResponse } from "next/server";
import { z } from "zod";

import { getRequestLocale } from "@/i18n/get-locale";
import { reportRouteError } from "@/lib/errors/report";
import { returnPack } from "@/lib/neurons/refunds";
import { getAuthSession } from "@/lib/nextauth";
import { notifyPackReturn } from "@/lib/packReturnNotice";

const bodySchema = z.object({ purchaseId: z.string().min(1).max(40) });

/** POST /api/neurons/refund { purchaseId }: withdraws the player from a pack purchase. */
export async function POST(request: Request) {
  const session = await getAuthSession();
  if (!session?.user?.id) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }
  const userId = session.user.id;

  try {
    const body = bodySchema.safeParse(await request.json().catch(() => null));
    if (!body.success) return NextResponse.json({ error: "Invalid request" }, { status: 400 });

    const result = await returnPack(userId, body.data.purchaseId);
    if (result.status === "refused") {
      return NextResponse.json({ error: result.reason }, { status: 409 });
    }

    const { status, registered } = result;
    if (registered) {
      const requestedAt = new Date();
      const locale = await getRequestLocale();
      after(() => notifyPackReturn({ userId, locale, requestedAt, sent: status === "refunded", ...registered }));
    }
    return NextResponse.json({ status });
  } catch (error) {
    reportRouteError("POST /api/neurons/refund", error);
    return NextResponse.json({ error: "Could not return the pack" }, { status: 500 });
  }
}
