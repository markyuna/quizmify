import { NextResponse } from "next/server";
import { getTranslations } from "next-intl/server";

import { getAuthSession } from "@/lib/nextauth";
import { isPushConfigured, sendPushToUser } from "@/lib/push";

// "Send a test notification" button on /account: lets a user confirm that
// push actually reaches their devices (permission, iOS home-screen install,
// OS focus modes...). Only ever targets the caller's own subscriptions.
export async function POST() {
  const session = await getAuthSession();
  if (!session?.user?.id) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }
  if (!isPushConfigured()) {
    return NextResponse.json({ error: "PUSH_NOT_CONFIGURED" }, { status: 503 });
  }

  const t = await getTranslations("PushNotifications");
  const delivered = await sendPushToUser(session.user.id, {
    title: t("testTitle"),
    body: t("testBody"),
    url: "/account",
    tag: "test",
  });

  if (delivered === 0) {
    return NextResponse.json({ error: "NO_DELIVERY" }, { status: 409 });
  }
  return NextResponse.json({ delivered });
}
