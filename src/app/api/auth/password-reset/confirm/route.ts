import { NextResponse } from "next/server";

import { reportRouteError } from "@/lib/errors/report";
import { resetPassword } from "@/lib/passwordReset";
import { passwordResetSchema } from "@/schemas/form/auth";

/** Saves the new password. Returns the account's email so the page can sign in with it. */
export async function POST(req: Request) {
  try {
    const parsed = passwordResetSchema.safeParse(await req.json());
    if (!parsed.success) {
      return NextResponse.json({ error: "INVALID_DATA" }, { status: 400 });
    }

    const email = await resetPassword(parsed.data.token, parsed.data.password);
    if (!email) {
      return NextResponse.json({ error: "INVALID_LINK" }, { status: 410 });
    }

    return NextResponse.json({ email });
  } catch (error) {
    reportRouteError("POST /api/auth/password-reset/confirm", error);
    return NextResponse.json({ error: "SERVER_ERROR" }, { status: 500 });
  }
}
