import { NextResponse, userAgent } from "next/server";
import { z } from "zod";

import { recordError } from "@/lib/errors/report";
import { isSameOriginRequest } from "@/lib/traffic/collect";
import { looksAutomated, normalizePath } from "@/lib/traffic/normalize";

const clientErrorSchema = z.object({
  name: z.string().max(200),
  message: z.string().max(2000),
  path: z.string().startsWith("/").max(2000),
});

/**
 * Called by the error page for errors that happened in the browser. Always
 * answers 204: the visitor has nothing to do about a failed report.
 */
export async function POST(req: Request) {
  const { isBot, ua } = userAgent(req);
  if (isSameOriginRequest(req) && !isBot && !looksAutomated(ua)) {
    const parsed = clientErrorSchema.safeParse(await req.json().catch(() => null));
    if (parsed.success) {
      const { name, message, path } = parsed.data;
      await recordError("browser", normalizePath(path), { name, message });
    }
  }
  return new NextResponse(null, { status: 204 });
}
