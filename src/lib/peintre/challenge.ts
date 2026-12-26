import { getTranslations } from "next-intl/server";

import type { Locale } from "@/i18n/locales";
import { peintreImageUrl, type PeintreDeck } from "@/lib/peintre/decks";
import { ensureValidOptions } from "@/lib/questionGeneration";

/** "Who's the painter? · Renaissance": what a challenge on this deck is about. */
export async function peintreChallengeTopic(deck: PeintreDeck, locale: Locale): Promise<string> {
  const t = await getTranslations({ locale, namespace: "Peintre" });
  return `${t("title")} · ${t(`decks.${deck.deckKey}.title`)}`;
}

/** The deck as ordinary quiz questions, in the player's language. */
export async function peintreChallengeQuestions(deck: PeintreDeck, locale: Locale) {
  const t = await getTranslations({ locale, namespace: "Peintre" });
  return deck.questions.map(({ slug, correct_answer, options }) => ({
    question: t("questionTemplate", { title: t(`decks.${deck.deckKey}.titles.${slug}`) }),
    answer: correct_answer,
    options: ensureValidOptions(options, correct_answer),
    questionType: "mcq",
    explanation: t(`decks.${deck.deckKey}.explanations.${slug}`),
    imageUrl: peintreImageUrl(deck, slug),
  }));
}
