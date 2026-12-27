"use client";

import * as React from "react";
import Link from "next/link";
import axios from "axios";
import { useRouter } from "next/navigation";
import { useMutation } from "@tanstack/react-query";
import { useTranslations } from "next-intl";
import { Check, Lock } from "lucide-react";

import { useToast } from "./ui/use-toast";
import { cn } from "@/lib/utils";
import { AVATAR_SKINS } from "@/lib/avatarSkins";

type AvatarSkinSelectorProps = {
  isPro: boolean;
  selectedSkinId: string | null;
};

function SkinSwatch({ primaryColor, accentColor }: { primaryColor: string; accentColor: string }) {
  return (
    <div
      className="h-12 w-12 rounded-full shadow-inner"
      style={{ background: `radial-gradient(circle at 35% 30%, ${accentColor}, ${primaryColor})` }}
    />
  );
}

export default function AvatarSkinSelector({ isPro, selectedSkinId }: AvatarSkinSelectorProps) {
  const t = useTranslations("Account");
  const router = useRouter();
  const { toast } = useToast();
  const [optimisticSkinId, setOptimisticSkinId] = React.useState(selectedSkinId);

  const { mutate: selectSkin, isPending } = useMutation({
    mutationFn: async (skinId: string | null) => axios.post("/api/avatar/skin", { skinId }),
    onSuccess: (_data, skinId) => {
      setOptimisticSkinId(skinId);
      router.refresh();
    },
    onError: () => toast({ title: t("somethingWentWrong"), variant: "destructive" }),
  });

  return (
    <div>
      <h3 className="text-base font-bold leading-tight text-slate-900 dark:text-white">{t("skinSelectorTitle")}</h3>
      <p className="mt-1 text-pretty text-sm leading-5 text-slate-600 dark:text-slate-300">
        {isPro ? t("skinSelectorSubtitlePro") : t("skinSelectorSubtitleFree")}
      </p>

      <div className="mt-3 grid grid-cols-3 gap-1 sm:grid-cols-5 sm:gap-3">
        <button
          type="button"
          disabled={isPending}
          onClick={() => selectSkin(null)}
          aria-pressed={optimisticSkinId === null}
          className={cn(
            "flex flex-col items-center gap-1.5 rounded-xl p-2 transition disabled:opacity-60",
            optimisticSkinId === null
              ? "bg-violet-50 ring-2 ring-violet-400 dark:bg-violet-500/10"
              : "hover:bg-slate-50 dark:hover:bg-white/5"
          )}
        >
          <div className="relative flex h-12 w-12 items-center justify-center rounded-full border border-dashed border-slate-300 dark:border-white/20">
            {optimisticSkinId === null && <Check className="h-4 w-4 text-violet-500" />}
          </div>
          <span className="text-center text-xs font-medium leading-4 text-slate-700 dark:text-slate-200">{t("skinDefault")}</span>
        </button>

        {AVATAR_SKINS.map((skin) => {
          const isSelected = optimisticSkinId === skin.id;
          const locked = !isPro;

          return (
            <button
              key={skin.id}
              type="button"
              disabled={isPending || locked}
              onClick={() => selectSkin(skin.id)}
              aria-pressed={isSelected}
              className={cn(
                "flex flex-col items-center gap-1.5 rounded-xl p-2 transition disabled:cursor-not-allowed",
                isSelected
                  ? "bg-violet-50 ring-2 ring-violet-400 dark:bg-violet-500/10"
                  : "hover:bg-slate-50 dark:hover:bg-white/5",
                locked && "hover:bg-transparent dark:hover:bg-transparent"
              )}
            >
              <div className={cn("relative", locked && "opacity-60")}>
                <SkinSwatch primaryColor={skin.primaryColor} accentColor={skin.accentColor} />
                {locked && (
                  <span className="absolute -bottom-1 -right-1 flex h-5 w-5 items-center justify-center rounded-full bg-slate-700 text-white shadow dark:bg-slate-600">
                    <Lock className="h-2.5 w-2.5" />
                  </span>
                )}
                {isSelected && !locked && (
                  <span className="absolute -bottom-1 -right-1 flex h-5 w-5 items-center justify-center rounded-full bg-violet-500 text-white shadow">
                    <Check className="h-2.5 w-2.5" />
                  </span>
                )}
              </div>
              <span className="text-center text-xs font-medium leading-4 text-slate-700 dark:text-slate-200">{skin.name}</span>
            </button>
          );
        })}
      </div>

      {!isPro && (
        <Link
          href="/upgrade"
          className="mt-1 inline-flex min-h-11 items-center text-sm font-semibold text-violet-700 underline-offset-4 hover:underline dark:text-violet-300"
        >
          {t("skinUnlockCta")}
        </Link>
      )}
    </div>
  );
}
