import { NextResponse } from "next/server";

import { getAdminSession } from "@/lib/admin";
import { parseTrafficQuery } from "@/lib/traffic/query";
import { getTrafficLive, isMissingTrafficTable } from "@/lib/traffic/report";

export async function GET(req: Request) {
  if (!(await getAdminSession())) {
    return NextResponse.json({ error: "NOT_FOUND" }, { status: 404 });
  }

  try {
    const { segment } = parseTrafficQuery(new URL(req.url).searchParams);
    return NextResponse.json(await getTrafficLive(segment));
  } catch (error) {
    if (isMissingTrafficTable(error)) {
      return NextResponse.json({ error: "TABLE_MISSING" }, { status: 503 });
    }
    console.error("[admin/traffic] live failed", error);
    return NextResponse.json({ error: "INTERNAL" }, { status: 500 });
  }
}
