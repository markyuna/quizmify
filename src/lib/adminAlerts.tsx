import { after } from "next/server";

import { adminStrings } from "@/emails/adminStrings";
import AlertEmail from "@/emails/AlertEmail";
import { getAdminUserIds } from "@/lib/adminIds";
import { prisma } from "@/lib/db";
import { sendEmail } from "@/lib/email";
import { isErrorReportingEnabled, type ErrorSource } from "@/lib/errors/report";
import type { ErrorSummary } from "@/lib/errors/sanitize";
import { getUserPreferredLocale } from "@/lib/notifications";
import { formatPublicPlayerName } from "@/lib/playerName";
import { sendPushToUser } from "@/lib/push";
import { getSiteUrl } from "@/lib/site";

/** Alerts of one kind per hour. Beyond that something is wrong or someone is flooding us. */
const MAX_PER_HOUR = 5;

const hourAgo = () => new Date(Date.now() - 60 * 60 * 1000);

type Alert = { title: string; body: string };

/** Push to every admin, or an email to those with no device subscribed. */
async function alertAdmins(
  build: (strings: (typeof adminStrings)["en"]) => Alert,
  path: string,
  tag: string
): Promise<void> {
  const admins = await prisma.user.findMany({
    where: { id: { in: getAdminUserIds() } },
    select: { id: true, email: true },
  });

  await Promise.all(
    admins.map(async ({ id, email }) => {
      const locale = await getUserPreferredLocale(id);
      const strings = adminStrings[locale];
      const { title, body } = build(strings);

      const delivered = await sendPushToUser(id, { title, body, url: path, tag });
      if (delivered > 0 || !email) return;
      await sendEmail({
        to: email,
        subject: title,
        react: (
          <AlertEmail
            locale={locale}
            title={title}
            body={body}
            href={`${getSiteUrl()}${path}`}
            cta={strings.open}
          />
        ),
      });
    })
  );
}

/** Called by recordError() for the first occurrence of an error each day. */
export async function alertNewError(error: ErrorSummary & { source: ErrorSource; scope: string }): Promise<void> {
  const { source, scope, name, message } = error;
  const recent = await prisma.appError.count({ where: { source, firstSeenAt: { gte: hourAgo() } } });
  if (recent > MAX_PER_HOUR) return;

  await alertAdmins(
    (strings) =>
      source === "browser"
        ? // Anyone can post a browser error: its text stays in the dashboard.
          { title: strings.browserError, body: scope }
        : { title: strings.serverError, body: `${scope} · ${name}: ${message}`.slice(0, 180) },
    "/admin/errors",
    `admin-error-${source}`
  );
}

/** Runs once the response is sent; a failed alert never affects the action. */
function later(task: () => Promise<void>): void {
  if (!isErrorReportingEnabled()) return;
  after(async () => {
    try {
      await task();
    } catch (error) {
      console.error("[admin alerts] not sent", error);
    }
  });
}

export function alertNewSignup(name: string | null | undefined): void {
  later(async () => {
    const recent = await prisma.user.count({ where: { createdAt: { gte: hourAgo() } } });
    if (recent > MAX_PER_HOUR) return;
    const shortName = formatPublicPlayerName(name ?? null);
    await alertAdmins(
      ({ signup }) => ({ title: signup.title, body: signup.body(shortName) }),
      "/admin/users",
      "admin-signup"
    );
  });
}

export function alertPackReturn(name: string | null, neurons: number, price: string, sent: boolean): void {
  later(() =>
    alertAdmins(
      ({ packReturn }) => ({
        title: packReturn.title,
        body: packReturn.body(formatPublicPlayerName(name), neurons, price, sent),
      }),
      "/admin/users",
      "admin-pack-return"
    )
  );
}

export function alertProPayment(name: string | null): void {
  later(() =>
    alertAdmins(
      ({ payment }) => ({ title: payment.title, body: payment.body(formatPublicPlayerName(name)) }),
      "/admin/users",
      "admin-payment"
    )
  );
}
