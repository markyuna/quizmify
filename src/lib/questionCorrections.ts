// Guard against known factual errors in AI-generated quiz questions.
//
// The generation prompt asks for accuracy (FACTUAL_ACCURACY_RULES below), but
// a prompt can't guarantee it: the model once produced "which king ordered
// the construction of Notre-Dame?" with Philip II as the answer (construction
// began in 1163 under Louis VII, on the initiative of bishop Maurice de
// Sully; Philip II only acceded in 1180). Each rule here pins one such fact
// so a wrong version is dropped before it is cached or served, in any of the
// three languages.
//
// Deliberately dependency-free (no "@/" imports) so `npm test` can load it
// with plain Node.

export type FactCheckableQuestion = {
  question: string;
  correct_answer: string;
};

type KnownFactRule = {
  id: string;
  /** True when the question asserts something this rule knows to be false. */
  isWrong: (question: string, answer: string) => boolean;
};

/** Lowercase, without accents, so "Fráncfort" and "francfort" compare equal. */
function normalize(text: string): string {
  return text
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .toLowerCase();
}

const KNOWN_FACT_RULES: KnownFactRule[] = [
  {
    // Notre-Dame de Paris: begun in 1163 under Louis VII.
    id: "notre-dame-construction-king",
    isWrong: (question, answer) =>
      /notre[- ]?dame/.test(question) &&
      /\b(rey|roi|king|monarca|monarque|monarch)\b/.test(question) &&
      /(constru|build|built|bati|edifi|erig)/.test(question) &&
      !/\b(luis|louis) vii\b/.test(answer),
  },
  {
    // Franco-Prussian War: ended by the Treaty of Frankfurt (10 May 1871).
    // The preliminary peace of Versailles (26 February 1871) is a different
    // question, so one that asks about the preliminaries is left alone.
    id: "franco-prussian-war-treaty",
    isWrong: (question, answer) =>
      /franco[- ]?(prus|allemande de 1870|german war)/.test(question) &&
      /(tratado|traite|treaty)/.test(question) &&
      !/prelimin/.test(question) &&
      /(tratado|traite|treaty)/.test(answer) &&
      !/fran[ck]fort|frankfurt/.test(answer),
  },
];

/** Id of the rule the question breaks, or null when no rule objects to it. */
export function findKnownFactError(q: FactCheckableQuestion): string | null {
  const question = normalize(q.question);
  const answer = normalize(q.correct_answer);

  return KNOWN_FACT_RULES.find((rule) => rule.isWrong(question, answer))?.id ?? null;
}

/** Splits questions into those to keep and those a rule rejected. */
export function rejectKnownFactErrors<T extends FactCheckableQuestion>(
  questions: T[]
): { kept: T[]; rejected: { question: T; ruleId: string }[] } {
  const kept: T[] = [];
  const rejected: { question: T; ruleId: string }[] = [];

  for (const question of questions) {
    const ruleId = findKnownFactError(question);
    if (ruleId) rejected.push({ question, ruleId });
    else kept.push(question);
  }

  return { kept, rejected };
}

/** Appended to the generation prompt's rules. */
export const FACTUAL_ACCURACY_RULES = `- every question, answer and explanation must be factually accurate and verifiable; if you are not certain of a fact, ask about something else
- never build a question on a false premise: do not credit a person with a work, decision or event unless they are documented as responsible for it, and check that dates fall within the person's lifetime or reign (e.g. the construction of Notre-Dame de Paris began in 1163 under Louis VII, promoted by bishop Maurice de Sully -- not under Philip II, who became king in 1180)
- distinguish preliminary agreements from final ones (e.g. the Franco-Prussian War was ended by the Treaty of Frankfurt of 10 May 1871, not by the preliminary peace of Versailles of February 1871)
- the explanation must agree with the correct answer and must not contradict the question`;
