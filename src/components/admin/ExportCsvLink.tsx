import { Download } from "lucide-react";
import { useTranslations } from "next-intl";

/** Plain link: the route answers with a file, so the page stays put. */
export default function ExportCsvLink({ href }: { href: string }) {
  const t = useTranslations("Admin");

  return (
    <a
      href={href}
      download
      className="inline-flex items-center gap-1.5 rounded-xl border border-slate-200/80 bg-white px-3 py-2 text-xs font-semibold text-slate-600 outline-none transition hover:bg-slate-100 focus-visible:ring-2 focus-visible:ring-violet-500/50 dark:border-white/10 dark:bg-white/5 dark:text-slate-300 dark:hover:bg-white/10"
    >
      <Download className="h-3.5 w-3.5" aria-hidden="true" />
      {t("exportCsv")}
    </a>
  );
}
