import { getTranslations } from "next-intl/server";

import { sourceName } from "@/components/admin/traffic/format";
import AdminWeeklyEmail from "@/emails/AdminWeeklyEmail";
import { adminStrings } from "@/emails/adminStrings";
import { getAdminUserIds } from "@/lib/adminIds";
import { gameName } from "@/lib/adminStats/gameNames";
import { getAdminTimeZone } from "@/lib/adminStats/range";
import { getWeeklyReport } from "@/lib/adminStats/weekly";
import { prisma } from "@/lib/db";
import { sendEmail } from "@/lib/email";
import { reportError } from "@/lib/errors/report";
import { getIsoWeekKey, getUserPreferredLocale, tryLogNotification } from "@/lib/notifications";
import { getSiteUrl } from "@/lib/site";
import { TRAFFIC_NONE } from "@/lib/traffic/types";

const MONDAY = 1;

/**
 * Emails each admin last week's figures, on Mondays (UTC). Called by the
 * daily-challenge cron, which runs just after midnight UTC. Never throws: a
 * failed report must not stop the day's challenge from being created.
 */
export async function sendAdminWeeklyReport(now: Date): Promise<void> {
  if (now.getUTCDay() !== MONDAY) return;

  try {
    const admins = await prisma.user.findMany({
      where: { id: { in: getAdminUserIds() }, email: { not: null } },
      select: { id: true, email: true },
    });

    for (const { id, email } of admins) {
      const [timeZone, locale] = await Promise.all([getAdminTimeZone(id), getUserPreferredLocale(id)]);
      const [report, t] = await Promise.all([getWeeklyReport(timeZone), getTranslations({ locale })]);
      if (!(await tryLogNotification(id, "admin_weekly_report", getIsoWeekKey(now)))) continue;

      const strings = adminStrings[locale].weekly;
      const day = new Intl.DateTimeFormat(locale, { day: "numeric", month: "short", timeZone });
      const [from, to] = [day.format(report.from), day.format(report.to)];

      await sendEmail({
        to: email!,
        subject: strings.subject(from, to),
        react: (
          <AdminWeeklyEmail
            locale={locale}
            appUrl={getSiteUrl()}
            from={from}
            to={to}
            metrics={report.metrics}
            sources={report.sources.map(({ key, visitors }) => ({
              label: key === TRAFFIC_NONE ? strings.direct : sourceName(key),
              value: visitors,
            }))}
            games={report.games.map(({ kind, started }) => ({ label: gameName(kind, t), value: started }))}
            trafficSince={report.trafficSince && day.format(report.trafficSince)}
          />
        ),
      });
    }
  } catch (error) {
    reportError("Cron: admin weekly report", error);
  }
}
