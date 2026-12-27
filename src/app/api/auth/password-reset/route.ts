import { after, NextResponse } from "next/server";

import { getRequestLocale } from "@/i18n/get-locale";
import { reportError, reportRouteError } from "@/lib/errors/report";
import { sendPasswordReset } from "@/lib/passwordReset";
import { passwordResetRequestSchema } from "@/schemas/form/auth";

/** Asks for a reset link. The answer is the same whether or not the email has an account. */
export async function POST(req: Request) {
  try {
    const parsed = passwordResetRequestSchema.safeParse(await req.json());
    if (!parsed.success) {
      return NextResponse.json({ error: "INVALID_EMAIL" }, { status: 400 });
    }

    const { email } = parsed.data;
    const locale = await getRequestLocale();
    after(async () => {
      try {
        await sendPasswordReset(email, locale);
      } catch (error) {
        reportError("Password reset email", error);
      }
    });

    return NextResponse.json({ ok: true });
  } catch (error) {
    reportRouteError("POST /api/auth/password-reset", error);
    return NextResponse.json({ error: "SERVER_ERROR" }, { status: 500 });
  }
}
