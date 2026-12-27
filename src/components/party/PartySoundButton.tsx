"use client";

import * as React from "react";
import { useTranslations } from "next-intl";
import { Volume2, VolumeX } from "lucide-react";

import { isPartySoundMuted, setPartySoundMuted, subscribeToPartySound } from "@/lib/partySounds";

export default function PartySoundButton() {
  const t = useTranslations("PartyMode");
  const muted = React.useSyncExternalStore(subscribeToPartySound, isPartySoundMuted, () => false);
  const Icon = muted ? VolumeX : Volume2;

  return (
    <button
      type="button"
      onClick={() => setPartySoundMuted(!muted)}
      aria-label={t(muted ? "turnSoundOn" : "turnSoundOff")}
      className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-slate-100 text-slate-600 transition hover:bg-slate-200 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-violet-400 motion-safe:active:scale-95 dark:bg-white/10 dark:text-slate-200 dark:hover:bg-white/20"
    >
      <Icon className="h-4.5 w-4.5" aria-hidden="true" />
    </button>
  );
}
