import { Award, Lock } from "lucide-react";
import { getTranslations } from "next-intl/server";

import CertificateDownloadButton from "@/components/CertificateDownloadButton";
import DashboardCard from "@/components/dashboard/DashboardCard";
import ExpandableList from "@/components/dashboard/ExpandableList";
import { loadSection } from "@/components/dashboard/loadSection";
import { getRequestLocale } from "@/i18n/get-locale";
import { getCertificateInfo } from "@/lib/certificates";
import { prisma } from "@/lib/db";

const VISIBLE_COUNT = 2;

export default async function CertificatesCard({ userId, isPro }: { userId: string; isPro: boolean }) {
  const t = await getTranslations("Certificates");
  const locale = await getRequestLocale();

  const certificates = await loadSection("certificates", async () => {
    const rows = await prisma.certificate.findMany({ where: { userId }, orderBy: { earnedAt: "desc" } });
    return Promise.all(
      rows.map(async (row) => ({ ...row, info: await getCertificateInfo(row.kind, row.topic, locale) }))
    );
  });
  if (!certificates) return null;

  return (
    <DashboardCard
      icon={Award}
      iconClassName="text-fuchsia-500"
      title={t("title")}
      aside={certificates.length > 0 && <span className="font-bold tabular-nums">{certificates.length}</span>}
    >
      {certificates.length === 0 ? (
        <p className="text-pretty text-sm leading-5 text-slate-600 dark:text-slate-300">{t("emptyHint")}</p>
      ) : (
        <ExpandableList
          limit={VISIBLE_COUNT}
          className="space-y-2"
          items={certificates.map(({ id, kind, info }) => ({
            id,
            node: (
              <div className="flex items-center gap-3 rounded-2xl border border-slate-200/80 p-3 dark:border-white/10">
                <div className="min-w-0 flex-1">
                  <p className="text-sm font-semibold leading-5 text-slate-900 dark:text-white">{info.title}</p>
                  <p className="text-pretty text-xs leading-4 text-slate-600 [overflow-wrap:anywhere] dark:text-slate-300">
                    {info.description}
                  </p>
                  {!isPro && (
                    <p className="mt-1.5 inline-flex items-center gap-1 rounded-lg bg-amber-100 px-2 py-0.5 text-xs font-semibold text-amber-800 dark:bg-amber-500/15 dark:text-amber-300">
                      <Lock className="h-3 w-3 shrink-0" aria-hidden="true" />
                      {t("proOnly")}
                    </p>
                  )}
                </div>
                {isPro && <CertificateDownloadButton certificateId={id} kind={kind} />}
              </div>
            ),
          }))}
        />
      )}
    </DashboardCard>
  );
}
