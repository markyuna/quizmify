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

const FREE_FIRST_GAME = "Avec Pro, la première partie de chaque jour est offerte.";

const price = (cost: number, pro = FREE_FIRST_GAME) => ({
  q: "Est-ce que c'est gratuit ?",
  a: `Créer un compte est gratuit. Une partie coûte ${cost} Neurones, la monnaie de Quizmify. Le test « Quel animal es-tu ? » t'en offre ${PERSONALITY_BONUS_AMOUNT} la première fois, puis tu en gagnes ${NEURONS_PER_BATCH} toutes les ${CORRECT_ANSWERS_PER_BATCH} bonnes réponses aux quiz de difficulté moyenne ou difficile. ${pro}`,
});

const content: GamePagesContent = {
  "word-of-day": {
    intro:
      "Un mot mystère de 6 à 8 lettres, le même pour tout le monde, et 6 essais pour le trouver. Un nouveau mot vous attend chaque jour.",
    steps: [],
    faq: [
      {
        q: "Faut-il un compte pour jouer ?",
        a: "Non, vous pouvez jouer tout de suite. Le compte, gratuit, sert à voir votre résultat à la fin et à gagner des XP.",
      },
      {
        q: "Quand le mot change-t-il ?",
        a: "Chaque jour à minuit, heure universelle (UTC). Vous avez une partie par jour.",
      },
      {
        q: "Les accents comptent-ils ?",
        a: "Non. Écrivez le mot avec ou sans accents : seules les lettres sont comparées.",
      },
    ],
  },
  "photo-of-day": {
    intro:
      "Une photo d'un lieu célèbre, et une seule question : dans quel pays a-t-elle été prise ? Une nouvelle photo vous attend chaque jour.",
    steps: [
      "Regardez bien la photo : l'architecture, la lumière et le paysage donnent des indices.",
      "Commencez à écrire le nom d'un pays et choisissez-le dans la liste.",
      "Envoyez votre réponse. Vous n'avez qu'un essai, alors prenez votre temps.",
    ],
    faq: [
      {
        q: "Faut-il un compte pour jouer ?",
        a: "Non, vous pouvez répondre tout de suite. Le compte, gratuit, sert à voir le résultat et à gagner des XP.",
      },
      {
        q: "Faut-il trouver la ville ou le monument ?",
        a: "Non, seulement le pays. Le nom du lieu s'affiche avec le résultat.",
      },
      {
        q: "Quand la photo change-t-elle ?",
        a: "Chaque jour à minuit, heure universelle (UTC). Tout le monde voit la même photo.",
      },
    ],
  },
  "math-target": {
    intro:
      "Cinq nombres, quatre opérations et un total à atteindre : le principe du compte est bon, avec un nouveau tirage chaque jour.",
    steps: [
      "Touchez un nombre, choisissez une opération, puis touchez un deuxième nombre.",
      "Le résultat remplace les deux nombres : combinez-le à son tour avec ceux qui restent.",
      "Quand vous arrivez au total demandé, ou aussi près que possible, validez ce nombre.",
    ],
    faq: [
      {
        q: "Quelles sont les règles ?",
        a: "Chaque nombre ne sert qu'une fois et il n'est pas obligatoire de tous les utiliser. Les résultats négatifs et les divisions qui ne tombent pas juste sont refusés.",
      },
      {
        q: "Le total est-il toujours possible ?",
        a: "Oui. Chaque tirage est construit à partir de ses propres nombres : il existe toujours au moins une solution.",
      },
      {
        q: "Faut-il un compte pour jouer ?",
        a: "Non, vous pouvez jouer tout de suite. Le compte, gratuit, sert à voir votre résultat et à gagner des XP.",
      },
    ],
  },
  "daily-challenge": {
    intro:
      "Chaque jour, un nouveau thème et les mêmes questions pour tout le monde. Joue une fois, puis compare ton score à la moyenne des joueurs.",
    steps: [
      "Crée ton compte gratuit ou connecte-toi.",
      "Réponds au quiz du jour : une seule tentative, donc chaque réponse compte.",
      "Découvre ton score, la moyenne des autres joueurs et les XP gagnés.",
    ],
    faq: [
      {
        q: "Est-ce que c'est gratuit ?",
        a: "Oui. Il faut seulement un compte, pour enregistrer ton score et n'avoir qu'une participation par personne.",
      },
      {
        q: "Tout le monde a-t-il les mêmes questions ?",
        a: "Oui, tous les joueurs d'une même langue reçoivent les mêmes questions, ce qui rend les scores comparables.",
      },
      {
        q: "Que gagne-t-on ?",
        a: "Des XP selon tes bonnes réponses, avec un bonus si tu fais mieux que la moyenne du jour.",
      },
    ],
  },
  "qui-est-le-peintre": {
    intro:
      "La Joconde, facile. Mais les autres ? Regarde dix tableaux célèbres et retrouve qui les a peints, parmi quatre propositions.",
    steps: [
      "Choisis une série : chefs-d'œuvre, Renaissance ou impressionnisme.",
      "Pour chaque tableau, choisis le bon peintre parmi quatre noms.",
      "À la fin, vois tes réponses et lis l'histoire de chaque œuvre.",
    ],
    faq: [
      price(PEINTRE_COST_PER_GAME),
      {
        q: "Faut-il s'y connaître en peinture ?",
        a: "Non. La série des chefs-d'œuvre réunit des tableaux que tout le monde a déjà vus, et une explication accompagne chaque réponse : on apprend en jouant.",
      },
      {
        q: "Combien d'XP peut-on gagner ?",
        a: `${PEINTRE_XP_BASE} XP pour une partie terminée, et ${PEINTRE_XP_PERFECT_BONUS} de plus pour un sans-faute.`,
      },
    ],
  },
  "puzzle-du-jour": {
    intro:
      "Écris un thème, « Tokyo la nuit » ou « un renard dans la neige », et l'IA en fait une image unique que tu assembles pièce par pièce.",
    steps: [
      "Choisis le thème de ton image, ou prends une de nos idées.",
      `Choisis la difficulté : ${pieces("easy")}, ${pieces("medium")} ou ${pieces("hard")} pièces.`,
      "Fais glisser chaque pièce à sa place, ou touche la pièce puis son emplacement.",
    ],
    faq: [
      price(
        NEURON_UNLOCK_COSTS.puzzleDuJour,
        `Avec Pro, tu peux en créer jusqu'à ${PUZZLE_DU_JOUR_DAILY_LIMIT} par jour sans dépenser de Neurones.`
      ),
      {
        q: "Peut-on demander n'importe quel thème ?",
        a: "Presque : les images restent adaptées à toute la famille. Si un thème est refusé, tu peux en essayer un autre sans rien perdre.",
      },
      {
        q: "Peut-on jouer sur téléphone ?",
        a: "Oui, dans le navigateur, sans rien installer.",
      },
    ],
  },
  morpion: {
    intro:
      "Le grand classique, aligner trois symboles, face à une IA qui joue à trois niveaux. Au plus difficile, elle ne fait aucune erreur.",
    steps: [
      "Choisis la difficulté : facile, moyenne ou difficile.",
      "Place tes symboles à tour de rôle avec l'IA sur la grille de 3 × 3.",
      "Aligne trois symboles, à l'horizontale, à la verticale ou en diagonale, avant elle.",
    ],
    faq: [
      price(MORPION_COST_PER_GAME),
      {
        q: "Peut-on battre l'IA au niveau difficile ?",
        a: "Non : elle joue parfaitement, et le match nul est le meilleur résultat possible. Aux niveaux facile et moyen, elle se trompe et tu peux gagner.",
      },
      {
        q: "Combien d'XP rapporte une partie ?",
        a: `${MORPION_XP.won} XP pour une victoire, ${MORPION_XP.draw} pour un match nul et ${MORPION_XP.lost} pour une défaite.`,
      },
    ],
  },
  akinator: {
    intro: `L'IA pense à un personnage célèbre, réel ou fictif. À toi de le démasquer en ${MAX_QUESTIONS} questions maximum.`,
    steps: [
      "Écris une question à laquelle on répond par oui ou par non : « Est-il vivant ? », « Vient-elle d'un film ? ».",
      "Sers-toi de chaque réponse pour écarter des pistes.",
      "Quand tu penses avoir trouvé, propose un nom. Attention : tu n'as droit qu'à une tentative.",
    ],
    faq: [
      price(AKINATOR_COST_PER_GAME),
      {
        q: "Qui pose les questions ?",
        a: "Toi. Beaucoup de jeux de devinettes font l'inverse ; ici, c'est l'IA qui garde le secret et toi qui enquêtes.",
      },
      {
        q: "Que gagne-t-on ?",
        a: `${AKINATOR_WIN_XP} XP si tu trouves le personnage, et un score d'autant plus élevé que tu as posé peu de questions.`,
      },
    ],
  },
  crucigrama: {
    intro:
      "Le système solaire, les dieux grecs, le football : donne un thème et l'IA crée une grille de mots croisés rien que pour toi.",
    steps: [
      "Écris le thème de ton choix, ou prends un de nos exemples.",
      `Choisis la difficulté : de ${CRUCIGRAMA_WORD_RANGE.easy[0]} à ${CRUCIGRAMA_WORD_RANGE.hard[1]} mots selon le niveau.`,
      "Remplis la grille à l'aide des définitions, puis vérifie tes réponses.",
    ],
    faq: [
      price(CRUCIGRAMA_COST_PER_GAME),
      {
        q: "Et si je reste bloqué ?",
        a: "Tu peux révéler toutes les réponses. La partie s'arrête alors et ne rapporte pas d'XP.",
      },
      {
        q: "Combien d'XP rapporte une grille ?",
        a: `${CRUCIGRAMA_XP.easy} XP en facile, ${CRUCIGRAMA_XP.medium} en moyen et ${CRUCIGRAMA_XP.hard} en difficile.`,
      },
    ],
  },
};

export default content;
