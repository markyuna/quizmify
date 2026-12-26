import { AKINATOR_WIN_XP, MAX_QUESTIONS } from "@/lib/akinator/config";
import { CRUCIGRAMA_WORD_RANGE, CRUCIGRAMA_XP } from "@/lib/crucigrama";
import { MORPION_XP } from "@/lib/morpion/config";
import { CORRECT_ANSWERS_PER_BATCH, NEURONS_PER_BATCH, PERSONALITY_BONUS_AMOUNT } from "@/lib/neurons";
import {
  AKINATOR_COST_PER_GAME,
  CRUCIGRAMA_COST_PER_GAME,
  MORPION_COST_PER_GAME,
  NEURON_UNLOCK_COSTS,
  PEINTRE_COST_PER_GAME,
} from "@/lib/neurons/costs";
import { PEINTRE_XP_BASE, PEINTRE_XP_PERFECT_BONUS } from "@/lib/peintre/config";
import { PUZZLE_DU_JOUR_DAILY_LIMIT, PUZZLE_DU_JOUR_GRID } from "@/lib/puzzleDuJour";

import type { GamePagesContent } from "./types";

const pieces = (level: keyof typeof PUZZLE_DU_JOUR_GRID) =>
  PUZZLE_DU_JOUR_GRID[level].cols * PUZZLE_DU_JOUR_GRID[level].rows;

const FREE_FIRST_GAME = "With Pro, your first game each day is free.";

const price = (cost: number, pro = FREE_FIRST_GAME) => ({
  q: "Is it free?",
  a: `Creating an account is free. Each game costs ${cost} Neurons, Quizmify's currency. The "Which animal are you?" test gives you ${PERSONALITY_BONUS_AMOUNT} the first time, and after that you earn ${NEURONS_PER_BATCH} for every ${CORRECT_ANSWERS_PER_BATCH} correct answers in medium or hard quizzes. ${pro}`,
});

const content: GamePagesContent = {
  "word-of-day": {
    intro:
      "One secret word of 6 to 8 letters, the same for everyone, and 6 tries to find it. There's a new word every day.",
    steps: [],
    faq: [
      {
        q: "Do I need an account to play?",
        a: "No, you can play right away. A free account lets you see your result at the end and earn XP.",
      },
      {
        q: "When does the word change?",
        a: "Every day at midnight, universal time (UTC). You get one game a day.",
      },
      {
        q: "How long are the words?",
        a: "Between 6 and 8 letters. The game tells you the exact length before your first try.",
      },
    ],
  },
  "photo-of-day": {
    intro:
      "One photo of a famous place and a single question: which country was it taken in? There's a new photo every day.",
    steps: [
      "Look closely: the architecture, the light and the landscape all give clues.",
      "Start typing the name of a country and pick it from the list.",
      "Send your answer. You only get one try, so take your time.",
    ],
    faq: [
      {
        q: "Do I need an account to play?",
        a: "No, you can answer right away. A free account lets you see the result and earn XP.",
      },
      {
        q: "Do I have to name the city or the landmark?",
        a: "No, just the country. The name of the place is shown with the result.",
      },
      {
        q: "When does the photo change?",
        a: "Every day at midnight, universal time (UTC). Everyone sees the same photo.",
      },
    ],
  },
  "math-target": {
    intro:
      "Five numbers, four operations and one target: combine them to hit it exactly. There's a new set of numbers every day.",
    steps: [
      "Tap a number, choose an operation, then tap a second number.",
      "The result replaces both numbers: keep combining it with the ones that are left.",
      "When you reach the target, or get as close as you can, submit that number.",
    ],
    faq: [
      {
        q: "What are the rules?",
        a: "Each number can be used once, and you don't have to use them all. Negative results and divisions that don't come out even aren't allowed.",
      },
      {
        q: "Can the target always be reached?",
        a: "Yes. The target is built from the day's own numbers, so there is always at least one solution.",
      },
      {
        q: "Do I need an account to play?",
        a: "No, you can play right away. A free account lets you see your result and earn XP.",
      },
    ],
  },
  "daily-challenge": {
    intro:
      "Every day, a new topic and the same questions for everyone. Play once, then see how your score compares with the average.",
    steps: [
      "Create your free account or sign in.",
      "Take the quiz of the day: you get one attempt, so every answer counts.",
      "See your score, the average of the other players and the XP you earned.",
    ],
    faq: [
      {
        q: "Is it free?",
        a: "Yes. You only need an account, so your score is saved and each person takes part once.",
      },
      {
        q: "Does everyone get the same questions?",
        a: "Yes, everyone playing in the same language gets the same questions, which is what makes scores comparable.",
      },
      {
        q: "What do I earn?",
        a: "XP for your correct answers, plus a bonus if you beat the day's average.",
      },
    ],
  },
  "qui-est-le-peintre": {
    intro:
      "The Mona Lisa is easy. What about the others? Look at ten famous paintings and pick who painted each one from four names.",
    steps: [
      "Choose a set: masterpieces, Renaissance or Impressionism.",
      "For each painting, pick the right artist out of four.",
      "At the end, check your answers and read the story behind each work.",
    ],
    faq: [
      price(PEINTRE_COST_PER_GAME),
      {
        q: "Do I need to know about art?",
        a: "No. The masterpieces set is made of paintings everyone has seen somewhere, and every answer comes with an explanation, so you learn as you play.",
      },
      {
        q: "How much XP can I earn?",
        a: `${PEINTRE_XP_BASE} XP for finishing a game, and ${PEINTRE_XP_PERFECT_BONUS} more for a perfect score.`,
      },
    ],
  },
  "puzzle-du-jour": {
    intro:
      'Type a topic, like "Tokyo at night" or "a fox in the snow", and the AI turns it into a one-off picture for you to put together piece by piece.',
    steps: [
      "Choose the topic of your picture, or use one of our ideas.",
      `Choose the difficulty: ${pieces("easy")}, ${pieces("medium")} or ${pieces("hard")} pieces.`,
      "Drag each piece into place, or tap the piece and then its spot.",
    ],
    faq: [
      price(
        NEURON_UNLOCK_COSTS.puzzleDuJour,
        `With Pro, you can create up to ${PUZZLE_DU_JOUR_DAILY_LIMIT} a day without spending Neurons.`
      ),
      {
        q: "Can I ask for any topic?",
        a: "Almost: the pictures are kept family-friendly. If a topic is refused, you can try another one without losing anything.",
      },
      {
        q: "Can I play on my phone?",
        a: "Yes, in your browser, with nothing to install.",
      },
    ],
  },
  morpion: {
    intro:
      "The classic three-in-a-row game against an AI with three levels. On the hardest one, it never makes a mistake.",
    steps: [
      "Choose the difficulty: easy, medium or hard.",
      "Take turns with the AI placing marks on the 3 × 3 board.",
      "Line up three, across, down or diagonally, before it does.",
    ],
    faq: [
      price(MORPION_COST_PER_GAME),
      {
        q: "Can the AI be beaten on hard?",
        a: "No: it plays perfectly, so a draw is the best possible result. On easy and medium it makes mistakes, and you can win.",
      },
      {
        q: "How much XP does a game give?",
        a: `${MORPION_XP.won} XP for a win, ${MORPION_XP.draw} for a draw and ${MORPION_XP.lost} for a loss.`,
      },
    ],
  },
  akinator: {
    intro: `The AI is thinking of a famous character, real or fictional. Find out who it is in ${MAX_QUESTIONS} questions or fewer.`,
    steps: [
      'Type a question that can be answered yes or no: "Are they alive?", "Are they from a film?".',
      "Use each answer to rule out possibilities.",
      "When you think you know, give a name. Careful: you only get one guess.",
    ],
    faq: [
      price(AKINATOR_COST_PER_GAME),
      {
        q: "Who asks the questions?",
        a: "You do. Many guessing games work the other way round; here the AI keeps the secret and you investigate.",
      },
      {
        q: "What do I earn?",
        a: `${AKINATOR_WIN_XP} XP if you find the character, and a higher score the fewer questions you ask.`,
      },
    ],
  },
  crucigrama: {
    intro:
      "The solar system, Greek gods, football: name a topic and the AI builds a crossword just for you.",
    steps: [
      "Type any topic you like, or use one of our examples.",
      `Choose the difficulty: from ${CRUCIGRAMA_WORD_RANGE.easy[0]} to ${CRUCIGRAMA_WORD_RANGE.hard[1]} words depending on the level.`,
      "Fill in the grid using the clues, then check your answers.",
    ],
    faq: [
      price(CRUCIGRAMA_COST_PER_GAME),
      {
        q: "What if I get stuck?",
        a: "You can reveal all the answers. The game then ends and gives no XP.",
      },
      {
        q: "How much XP does a crossword give?",
        a: `${CRUCIGRAMA_XP.easy} XP on easy, ${CRUCIGRAMA_XP.medium} on medium and ${CRUCIGRAMA_XP.hard} on hard.`,
      },
    ],
  },
};

export default content;
