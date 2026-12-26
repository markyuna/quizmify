import { NextResponse } from "next/server";

import { getAdminSession } from "@/lib/admin";
import { parseTrafficQuery } from "@/lib/traffic/query";
import { getTrafficReport, isMissingTrafficTable } from "@/lib/traffic/report";

export async function GET(req: Request) {
  if (!(await getAdminSession())) {
    return NextResponse.json({ error: "NOT_FOUND" }, { status: 404 });
  }

  try {
    return NextResponse.json(await getTrafficReport(parseTrafficQuery(new URL(req.url).searchParams)));
  } catch (error) {
    if (isMissingTrafficTable(error)) {
      return NextResponse.json({ error: "TABLE_MISSING" }, { status: 503 });
    }
    console.error("[admin/traffic] report failed", error);
    return NextResponse.json({ error: "INTERNAL" }, { status: 500 });
  }
}
