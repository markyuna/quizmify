import Link from "@/components/LocaleLink";

export type CategoryCardProps = {
  icon: string;
  name: string;
  href: string;
  // Pre-formatted, already-translated count label (e.g. via
  // CategoriesPage.topicCount) -- omit to hide it entirely, same as the
  // home's curated grid does today.
  count?: string;
};

export default function CategoryCard({ icon, name, href, count }: CategoryCardProps) {
  return (
    <Link
      href={href}
      className="card-lift sheen group flex h-full min-w-0 flex-col rounded-2xl border border-slate-200/80 bg-white/80 shadow-sm backdrop-blur-xl dark:border-white/10 dark:bg-white/5"
    >
      <div className="flex h-14 w-full shrink-0 items-center justify-center bg-slate-100 text-3xl transition-all duration-300 group-hover:scale-105 group-hover:bg-gradient-to-br group-hover:from-violet-600 group-hover:to-cyan-500 group-hover:shadow-inner dark:bg-white/10">
        <span aria-hidden="true" className="transition-transform duration-300 group-hover:scale-125 group-hover:-rotate-6">
          {icon}
        </span>
      </div>

      <div className="flex flex-1 flex-col items-center justify-center p-2 text-center">
        <h3 className="line-clamp-2 max-w-full text-xs font-semibold leading-4 [overflow-wrap:anywhere] hyphens-auto text-slate-900 dark:text-white">{name}</h3>
        {count && <p className="mt-0.5 text-[11px] text-slate-500 dark:text-slate-400">{count}</p>}
      </div>
    </Link>
  );
}
