import Image from "next/image";

import Link from "@/components/LocaleLink";
import type { Category } from "@/lib/categories";
import { cn } from "@/lib/utils";

type CategoryPhotoCardProps = {
  category: Category;
  name: string;
  /** Second line, e.g. how many topics it has. */
  label?: string;
  className?: string;
};

/** A category as its picture, with the name written on it. */
export default function CategoryPhotoCard({ category, name, label, className }: CategoryPhotoCardProps) {
  return (
    <Link
      href={`/quiz/categoria/${category.slug}`}
      className={cn(
        "card-lift sheen group isolate flex h-28 min-w-0 flex-col justify-end rounded-2xl border border-slate-200/80 bg-slate-900 p-3 shadow-sm outline-none focus-visible:ring-2 focus-visible:ring-violet-400 dark:border-white/10 md:h-36",
        className
      )}
    >
      <Image
        src={category.heroImage}
        alt=""
        fill
        sizes="(min-width: 1280px) 300px, (min-width: 768px) 25vw, 50vw"
        className="-z-20 object-cover transition-transform duration-500 motion-safe:group-hover:scale-105"
      />
      {/* Keeps the white text readable on any picture. */}
      <div className="absolute inset-0 -z-10 bg-gradient-to-t from-slate-950/95 via-slate-950/75 to-slate-950/10" />
      <h3 className="text-balance text-sm font-bold leading-5 text-white [overflow-wrap:anywhere] md:text-base">
        {name}
      </h3>
      {label && <p className="text-xs leading-4 text-slate-200">{label}</p>}
    </Link>
  );
}
