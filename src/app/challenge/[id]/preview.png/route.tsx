import { getTranslations } from "next-intl/server";

import { DEFAULT_LOCALE } from "@/i18n/locales";
import { getChallenge } from "@/lib/challenge";
import { renderShareImage, SHARE_IMAGE_SIZE } from "@/lib/shareImage";

export const size = SHARE_IMAGE_SIZE;
export const contentType = "image/png";
export const alt = "Quizmify";
// Otherwise it would be built once and outlive the challenge.
export const dynamic = "force-dynamic";

export default async function Image({ params }: { params: Promise<{ id: string }> }) {
  const challenge = await getChallenge((await params).id);
  const t = await getTranslations({ locale: challenge?.language ?? DEFAULT_LOCALE, namespace: "Challenge" });
  if (!challenge) return renderShareImage({ headline: t("goneTitle") }, 60);

  return renderShareImage(
    {
      overline: challenge.creatorName ? t("title", { name: challenge.creatorName }) : t("titleNoName"),
      headline: challenge.topic,
      score: { value: `${challenge.correct}/${challenge.total}`, caption: t("toBeat") },
    },
    60 * 60
  );
}
