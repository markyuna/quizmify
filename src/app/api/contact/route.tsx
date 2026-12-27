import { NextResponse, userAgent } from "next/server";

import ContactFormEmail from "@/emails/ContactFormEmail";
import { allowContactMessage } from "@/lib/contactLimit";
import { sendEmail } from "@/lib/email";
import { reportRouteError } from "@/lib/errors/report";
import { isSameOriginRequest } from "@/lib/traffic/collect";
import { looksAutomated } from "@/lib/traffic/normalize";
import { contactRequestSchema, type ContactError } from "@/schemas/form/contact";

const SCOPE = "POST /api/contact";

// Never answers that a message went out when it didn't: someone taken for a
// bot by mistake has to be able to write some other way.
function refuse(error: ContactError, status: number) {
  return NextResponse.json({ error }, { status });
}

export async function POST(req: Request) {
  const { isBot, ua } = userAgent(req);
  if (!isSameOriginRequest(req) || isBot || looksAutomated(ua)) return refuse("blocked", 403);

  const parsed = contactRequestSchema.safeParse(await req.json().catch(() => null));
  if (!parsed.success) return refuse("invalid", 400);

  const { trap, ...message } = parsed.data;
  if (trap) return refuse("blocked", 403);

  // Vercel overwrites x-forwarded-for, so a client can't choose its value.
  const visitor = req.headers.get("x-forwarded-for")?.split(",")[0].trim() || "unknown";
  if (!allowContactMessage(visitor)) return refuse("tooMany", 429);

  const to = process.env.CONTACT_EMAIL_TO;
  if (!to) {
    reportRouteError(SCOPE, new Error("CONTACT_EMAIL_TO is not configured"));
    return refuse("failed", 500);
  }

  const email = <ContactFormEmail {...message} />;
  try {
    const { sent } = await sendEmail({
      to,
      subject: `[Contact: ${message.topic}] ${message.name.replace(/\s+/g, " ")}`,
      react: email,
      replyTo: message.email,
    });
    return sent ? NextResponse.json({ ok: true }) : refuse("failed", 502);
  } catch (error) {
    reportRouteError(SCOPE, error);
    return refuse("failed", 500);
  }
}
