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

const FREE_FIRST_GAME = "Con Pro, la primera partida de cada día es gratis.";

const price = (cost: number, pro = FREE_FIRST_GAME) => ({
  q: "¿Es gratis?",
  a: `Crear la cuenta es gratis. Cada partida cuesta ${cost} Neuronas, la moneda de Quizmify. El test «¿Qué animal sos?» te regala ${PERSONALITY_BONUS_AMOUNT} la primera vez, y después ganás ${NEURONS_PER_BATCH} cada ${CORRECT_ANSWERS_PER_BATCH} respuestas correctas en quizzes de dificultad media o difícil. ${pro}`,
});

const content: GamePagesContent = {
  "word-of-day": {
    intro:
      "Una palabra secreta de 6 a 8 letras, la misma para todos, y 6 intentos para descubrirla. Cada día hay una nueva.",
    steps: [],
    faq: [
      {
        q: "¿Necesito una cuenta para jugar?",
        a: "No, podés jugar ahora mismo. La cuenta, que es gratis, sirve para ver tu resultado al final y ganar XP.",
      },
      {
        q: "¿Cuándo cambia la palabra?",
        a: "Cada día a medianoche, hora universal (UTC). Tenés una partida por día.",
      },
      {
        q: "¿Cuentan las tildes?",
        a: "No. Escribí la palabra con o sin tildes: solo se comparan las letras.",
      },
    ],
  },
  "photo-of-day": {
    intro:
      "Una foto de un lugar famoso y una sola pregunta: ¿en qué país la sacaron? Cada día hay una foto nueva.",
    steps: [
      "Mirá bien la foto: la arquitectura, la luz y el paisaje dan pistas.",
      "Empezá a escribir el nombre de un país y elegilo de la lista.",
      "Enviá tu respuesta. Tenés un solo intento, así que tomate tu tiempo.",
    ],
    faq: [
      {
        q: "¿Necesito una cuenta para jugar?",
        a: "No, podés responder ahora mismo. La cuenta, que es gratis, sirve para ver el resultado y ganar XP.",
      },
      {
        q: "¿Hay que adivinar la ciudad o el monumento?",
        a: "No, solo el país. El nombre del lugar aparece con el resultado.",
      },
      {
        q: "¿Cuándo cambia la foto?",
        a: "Cada día a medianoche, hora universal (UTC). Todos ven la misma foto.",
      },
    ],
  },
  "math-target": {
    intro:
      "Cinco números, cuatro operaciones y un objetivo: combinalos para llegar al resultado exacto. Cada día hay números nuevos.",
    steps: [
      "Tocá un número, elegí una operación y tocá otro número.",
      "El resultado reemplaza a los dos números: seguí combinándolo con los que quedan.",
      "Cuando llegues al objetivo, o lo más cerca que puedas, confirmá ese número.",
    ],
    faq: [
      {
        q: "¿Cuáles son las reglas?",
        a: "Cada número se usa una sola vez y no hace falta usarlos todos. No se permiten resultados negativos ni divisiones con decimales.",
      },
      {
        q: "¿Siempre se puede llegar al objetivo?",
        a: "Sí. El objetivo se arma con los números del día, así que siempre hay al menos una solución.",
      },
      {
        q: "¿Necesito una cuenta para jugar?",
        a: "No, podés jugar ahora mismo. La cuenta, que es gratis, sirve para ver tu resultado y ganar XP.",
      },
    ],
  },
  "daily-challenge": {
    intro:
      "Cada día, un tema nuevo y las mismas preguntas para todos. Jugá una vez y compará tu puntuación con la media de los jugadores.",
    steps: [
      "Creá tu cuenta gratis o iniciá sesión.",
      "Respondé el quiz del día: hay un solo intento, así que cada respuesta cuenta.",
      "Mirá tu puntuación, la media de los demás y los XP que ganaste.",
    ],
    faq: [
      {
        q: "¿Es gratis?",
        a: "Sí. Solo hace falta una cuenta, para guardar tu puntuación y que cada persona participe una sola vez.",
      },
      {
        q: "¿Todos tienen las mismas preguntas?",
        a: "Sí, todos los que juegan en el mismo idioma reciben las mismas preguntas, y por eso las puntuaciones se pueden comparar.",
      },
      {
        q: "¿Qué se gana?",
        a: "XP según tus respuestas correctas, con un extra si superás la media del día.",
      },
    ],
  },
  "qui-est-le-peintre": {
    intro:
      "La Gioconda es fácil. ¿Y los demás? Mirá diez cuadros famosos y descubrí quién los pintó, entre cuatro opciones.",
    steps: [
      "Elegí una serie: obras maestras, Renacimiento o impresionismo.",
      "En cada cuadro, elegí al pintor correcto entre cuatro nombres.",
      "Al final, mirá tus respuestas y leé la historia de cada obra.",
    ],
    faq: [
      price(PEINTRE_COST_PER_GAME),
      {
        q: "¿Hay que saber de arte?",
        a: "No. La serie de obras maestras reúne cuadros que todos vimos alguna vez, y cada respuesta trae una explicación: se aprende jugando.",
      },
      {
        q: "¿Cuántos XP se pueden ganar?",
        a: `${PEINTRE_XP_BASE} XP por terminar la partida y ${PEINTRE_XP_PERFECT_BONUS} más si acertás todo.`,
      },
    ],
  },
  "puzzle-du-jour": {
    intro:
      "Escribí un tema, como «Tokio de noche» o «un zorro en la nieve», y la IA crea una imagen única para que la armes pieza por pieza.",
    steps: [
      "Elegí el tema de tu imagen, o usá una de nuestras ideas.",
      `Elegí la dificultad: ${pieces("easy")}, ${pieces("medium")} o ${pieces("hard")} piezas.`,
      "Arrastrá cada pieza a su lugar, o tocá la pieza y después el hueco.",
    ],
    faq: [
      price(
        NEURON_UNLOCK_COSTS.puzzleDuJour,
        `Con Pro podés crear hasta ${PUZZLE_DU_JOUR_DAILY_LIMIT} por día sin gastar Neuronas.`
      ),
      {
        q: "¿Puedo pedir cualquier tema?",
        a: "Casi: las imágenes son aptas para toda la familia. Si un tema no se acepta, podés probar con otro sin perder nada.",
      },
      {
        q: "¿Se puede jugar en el teléfono?",
        a: "Sí, en el navegador y sin instalar nada.",
      },
    ],
  },
  morpion: {
    intro:
      "El clásico de alinear tres símbolos, contra una IA con tres niveles. En el más difícil no comete ningún error.",
    steps: [
      "Elegí la dificultad: fácil, media o difícil.",
      "Poné tus símbolos por turnos con la IA en el tablero de 3 × 3.",
      "Alineá tres, en horizontal, vertical o diagonal, antes que ella.",
    ],
    faq: [
      price(MORPION_COST_PER_GAME),
      {
        q: "¿Se le puede ganar a la IA en difícil?",
        a: "No: juega de forma perfecta y el empate es el mejor resultado posible. En fácil y media se equivoca, y ahí sí podés ganar.",
      },
      {
        q: "¿Cuántos XP da una partida?",
        a: `${MORPION_XP.won} XP por victoria, ${MORPION_XP.draw} por empate y ${MORPION_XP.lost} por derrota.`,
      },
    ],
  },
  akinator: {
    intro: `La IA piensa en un personaje famoso, real o de ficción. Descubrí quién es con ${MAX_QUESTIONS} preguntas como máximo.`,
    steps: [
      "Escribí una pregunta que se responda con sí o no: «¿Está vivo?», «¿Sale en una película?».",
      "Usá cada respuesta para ir descartando opciones.",
      "Cuando creas saber quién es, decí un nombre. Cuidado: tenés un solo intento.",
    ],
    faq: [
      price(AKINATOR_COST_PER_GAME),
      {
        q: "¿Quién hace las preguntas?",
        a: "Vos. Muchos juegos de adivinanzas funcionan al revés; acá la IA guarda el secreto y vos investigás.",
      },
      {
        q: "¿Qué se gana?",
        a: `${AKINATOR_WIN_XP} XP si descubrís al personaje, y más puntos cuantas menos preguntas uses.`,
      },
    ],
  },
  crucigrama: {
    intro:
      "El sistema solar, los dioses griegos, el fútbol: escribí un tema y la IA crea un crucigrama solo para vos.",
    steps: [
      "Escribí el tema que quieras, o usá uno de nuestros ejemplos.",
      `Elegí la dificultad: de ${CRUCIGRAMA_WORD_RANGE.easy[0]} a ${CRUCIGRAMA_WORD_RANGE.hard[1]} palabras según el nivel.`,
      "Completá la cuadrícula con las pistas y comprobá tus respuestas.",
    ],
    faq: [
      price(CRUCIGRAMA_COST_PER_GAME),
      {
        q: "¿Y si me trabo?",
        a: "Podés revelar todas las respuestas. En ese caso la partida termina y no da XP.",
      },
      {
        q: "¿Cuántos XP da un crucigrama?",
        a: `${CRUCIGRAMA_XP.easy} XP en fácil, ${CRUCIGRAMA_XP.medium} en medio y ${CRUCIGRAMA_XP.hard} en difícil.`,
      },
    ],
  },
};

export default content;
