import { NextResponse } from "next/server";

import { reportRouteError } from "@/lib/errors/report";
import { isPasswordResetTokenValid } from "@/lib/passwordReset";
import { passwordResetTokenSchema } from "@/schemas/form/auth";

/**
 * Whether a link still works, asked before showing the form. A POST so that
 * the token travels in the body, out of the logs.
 */
export async function POST(req: Request) {
  try {
    const parsed = passwordResetTokenSchema.safeParse(await req.json());
    return NextResponse.json({ valid: parsed.success && (await isPasswordResetTokenValid(parsed.data.token)) });
  } catch (error) {
    reportRouteError("POST /api/auth/password-reset/check", error);
    return NextResponse.json({ error: "SERVER_ERROR" }, { status: 500 });
  }
}
