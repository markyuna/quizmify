import { NextResponse } from "next/server";

import { getAuthSession } from "@/lib/nextauth";
import { getChatUnreadSummary } from "@/lib/chat";
import { chatError } from "@/lib/chatApi";

export async function GET() {
  const session = await getAuthSession();
  if (!session?.user?.id) return chatError("UNAUTHORIZED", 401);

  // { count, latest }: the bubble's badge and who sent the newest unread message.
  return NextResponse.json(await getChatUnreadSummary(session.user.id));
}
