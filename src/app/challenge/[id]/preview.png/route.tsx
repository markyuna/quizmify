import { getTranslations } from "next-intl/server";

import { getChallenge } from "@/lib/challenge";
import { renderShareImage } from "@/lib/shareImage";

/**
 * Preview image of a challenge link. A route of its own rather than an
 * opengraph-image file, whose URL carries a hash: the share dialog has to load
 * this exact URL first, so it's already cached when WhatsApp asks for it.
 */
export async function GET(_req: Request, { params }: RouteContext<"/challenge/[id]/preview.png">) {
  const challenge = await getChallenge((await params).id);
  if (!challenge) return new Response(null, { status: 404 });

  const t = await getTranslations({ locale: challenge.language, namespace: "Challenge" });
  return renderShareImage(
    {
      overline: challenge.creatorName ? t("title", { name: challenge.creatorName }) : t("titleNoName"),
      headline: challenge.topic,
      score: { value: `${challenge.correct}/${challenge.total}`, caption: t("toBeat") },
    },
    // Short, so it's gone soon after its creator stops sharing.
    60 * 10
  );
}
