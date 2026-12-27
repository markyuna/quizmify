import type { ReactNode } from "react";
import type { Metadata } from "next";
import Link from "@/components/LocaleLink";
import { redirect } from "next/navigation";
import { getTranslations } from "next-intl/server";
import { Bell, Crown, Settings, ShieldCheck, Trash2, UserRound, type LucideIcon } from "lucide-react";

import AvatarSkinSelector from "@/components/AvatarSkinSelector";
import ChatDiscoverableCard from "@/components/ChatDiscoverableCard";
import CommunityVisibilityCard from "@/components/CommunityVisibilityCard";
import { DASHBOARD_CARD } from "@/components/dashboard/DashboardCard";
import DeleteAccountButton from "@/components/DeleteAccountButton";
import SectionHeading from "@/components/home/SectionHeading";
import NotificationPreferencesCard from "@/components/NotificationPreferencesCard";
import PlayerPageHeader from "@/components/PlayerPageHeader";
import ProfilePhotoCard from "@/components/ProfilePhotoCard";
import { buttonVariants } from "@/components/ui/button";
import { getRequestLocale } from "@/i18n/get-locale";
import { authPath } from "@/lib/callbackUrl";
import { prisma } from "@/lib/db";
import { getAuthSession } from "@/lib/nextauth";
import { hasBoughtPro, isEffectivelyPro } from "@/lib/paywall";
import { QUEL_ANIMAL_ES_TU_IMAGES, isAnimalKey } from "@/lib/personalityTests/quelAnimalEsTu.config";
import { getProDaysRemaining } from "@/lib/pro";
import { resolveGoogleImage } from "@/lib/profilePhoto";
import { FREE_LEVEL_CAP } from "@/lib/stripe";
import { cn } from "@/lib/utils";

export async function generateMetadata(): Promise<Metadata> {
  const t = await getTranslations("PageMeta");
  return {
    title: t("account.title"),
    description: t("account.description"),
  };
}

export default async function AccountPage() {
  const [session, t, tAnimals] = await Promise.all([
    getAuthSession(),
    getTranslations("Account"),
    getTranslations("PersonalityTests.quelAnimalEsTu"),
  ]);

  if (!session?.user?.id) {
    redirect(authPath("/login", "/account"));
  }

  const user = await prisma.user.findUnique({
    where: { id: session.user.id },
    select: {
      subscriptionStatus: true,
      premiumUntil: true,
      timezone: true,
      selectedSkinId: true,
      image: true,
      googleImage: true,
      personalityAnimal: true,
    },
  });

  // Only the user's own assigned mascot is ever offered -- never the others.
  const animal = user?.personalityAnimal;
  const mascot =
    animal && isAnimalKey(animal)
      ? { image: QUEL_ANIMAL_ES_TU_IMAGES[animal], name: tAnimals(`animals.${animal}.name`) }
      : null;

  return (
    <div className="mx-auto w-full max-w-3xl space-y-6 sm:space-y-8">
      <PlayerPageHeader
        icon={Settings}
        iconClassName="bg-cyan-100 text-cyan-800 dark:bg-cyan-500/15 dark:text-cyan-300"
        title={t("title")}
      />

      <Section id="profile" icon={UserRound} title={t("profileTitle")}>
        <div className="divide-y divide-slate-200/80 dark:divide-white/10 [&>*]:py-4 [&>:first-child]:pt-0 [&>:last-child]:pb-0">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <p className="min-w-0 text-sm leading-5 [overflow-wrap:anywhere]">
              <span className="block font-bold text-slate-900 dark:text-white">{session.user.name}</span>
              <span className="block text-slate-600 dark:text-slate-300">{session.user.email}</span>
            </p>
            {user && <Plan user={user} />}
          </div>
          <ProfilePhotoCard
            name={session.user.name ?? null}
            currentImage={user?.image ?? null}
            mascot={mascot}
            googleImage={user ? resolveGoogleImage(user) : null}
          />
          <AvatarSkinSelector
            isPro={user !== null && isEffectivelyPro(user)}
            selectedSkinId={user?.selectedSkinId ?? null}
          />
        </div>
      </Section>

      <Section id="notifications" icon={Bell} title={t("notificationsTitle")} subtitle={t("notificationsSubtitle")}>
        <NotificationPreferencesCard />
      </Section>

      <Section id="privacy" icon={ShieldCheck} title={t("privacyTitle")}>
        <div className="divide-y divide-slate-200/80 dark:divide-white/10">
          <CommunityVisibilityCard />
          <ChatDiscoverableCard />
        </div>
      </Section>

      <Section
        id="delete-account"
        icon={Trash2}
        iconClassName="text-rose-600 dark:text-rose-400"
        title={t("deleteMyAccount")}
        className="border-rose-300/70 bg-rose-50/70 dark:border-rose-500/30 dark:bg-rose-500/10"
      >
        <p className="text-pretty text-sm leading-5 text-slate-700 dark:text-slate-200">
          {t("deleteWarning")}{" "}
          <Link href="/cgu-cgv" className="font-semibold underline underline-offset-2">
            {t("refundPolicy")}
          </Link>{" "}
          {t("beforeDeleting")}
        </p>
        <DeleteAccountButton />
      </Section>
    </div>
  );
}

type SectionProps = {
  id: string;
  icon: LucideIcon;
  iconClassName?: string;
  title: string;
  subtitle?: string;
  className?: string;
  children: ReactNode;
};

function Section({ id, icon, iconClassName, title, subtitle, className, children }: SectionProps) {
  return (
    <section aria-labelledby={id}>
      <SectionHeading id={id} icon={icon} iconClassName={iconClassName} title={title} subtitle={subtitle} />
      <div className={cn("p-4 sm:p-5", DASHBOARD_CARD, className)}>{children}</div>
    </section>
  );
}

type PlanProps = {
  user: { subscriptionStatus: string; premiumUntil: Date | null; timezone: string | null };
};

/** The plan the account is on, and the way to Pro for whoever hasn't bought it. */
async function Plan({ user }: PlanProps) {
  const [t, tPro, tDashboard, locale] = await Promise.all([
    getTranslations("Account"),
    getTranslations("ProStatus"),
    getTranslations("Dashboard"),
    getRequestLocale(),
  ]);
  const bought = hasBoughtPro(user);
  const daysLeft = getProDaysRemaining(user);
  const dateFormat = new Intl.DateTimeFormat(locale, { dateStyle: "long", timeZone: user.timezone ?? undefined });

  const [name, note] = bought
    ? [tPro("activePermanent"), t("planForever")]
    : daysLeft !== null && user.premiumUntil
      ? [tPro("activeTemporary", { date: dateFormat.format(user.premiumUntil), days: daysLeft }), null]
      : [tDashboard("freeStatus"), t("planFreeText", { level: FREE_LEVEL_CAP })];

  return (
    <div className="flex w-full flex-wrap items-center gap-x-3 gap-y-2 rounded-2xl bg-gradient-to-r from-violet-500/15 to-cyan-500/15 p-3">
      <Crown className="h-6 w-6 shrink-0 text-amber-600 dark:text-amber-400" aria-hidden="true" />
      <p className="min-w-0 flex-1 basis-40 text-sm leading-5 text-slate-700 dark:text-slate-200">
        <span className="block text-xs font-semibold leading-4">{t("planLabel")}</span>
        <span className="block font-bold text-slate-900 dark:text-white">{name}</span>
        {note && <span className="block text-xs leading-4">{note}</span>}
      </p>
      {!bought && (
        <Link href="/upgrade" className={cn(buttonVariants(), "sheen")}>
          {t("planCta")}
        </Link>
      )}
    </div>
  );
}
