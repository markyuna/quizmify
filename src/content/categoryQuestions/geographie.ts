import type { SampleQuestion } from "./types";

export const geographieQuestions: SampleQuestion[] = [
  {
    answer: 3,
    fr: {
      question: "Quelle est la capitale de l'Australie ?",
      options: ["Sydney", "Melbourne", "Perth", "Canberra"],
      why: "Canberra a été créée pour départager Sydney et Melbourne, les deux plus grandes villes du pays, qui voulaient toutes deux être la capitale.",
    },
    es: {
      question: "¿Cuál es la capital de Australia?",
      options: ["Sídney", "Melbourne", "Perth", "Canberra"],
      why: "Canberra se creó como solución intermedia entre Sídney y Melbourne, las dos ciudades más grandes, que querían ser la capital.",
    },
    en: {
      question: "What is the capital of Australia?",
      options: ["Sydney", "Melbourne", "Perth", "Canberra"],
      why: "Canberra was created as a compromise between Sydney and Melbourne, the two largest cities, which both wanted to be the capital.",
    },
  },
  {
    answer: 0,
    fr: {
      question: "Quel est le plus grand océan du monde ?",
      options: ["L'océan Pacifique", "L'océan Atlantique", "L'océan Indien", "L'océan Arctique"],
      why: "Le Pacifique couvre à lui seul environ un tiers de la surface de la Terre, plus que tous les continents réunis.",
    },
    es: {
      question: "¿Cuál es el océano más grande del mundo?",
      options: ["El océano Pacífico", "El océano Atlántico", "El océano Índico", "El océano Ártico"],
      why: "El Pacífico cubre por sí solo cerca de un tercio de la superficie de la Tierra, más que todos los continentes juntos.",
    },
    en: {
      question: "What is the largest ocean in the world?",
      options: ["The Pacific Ocean", "The Atlantic Ocean", "The Indian Ocean", "The Arctic Ocean"],
      why: "The Pacific alone covers about a third of the Earth's surface, more than all the continents combined.",
    },
  },
  {
    answer: 2,
    fr: {
      question: "Quel est le plus grand pays du monde par sa superficie ?",
      options: ["Le Canada", "La Chine", "La Russie", "Les États-Unis"],
      why: "La Russie s'étend sur environ 17 millions de km² et 11 fuseaux horaires, entre l'Europe et l'Asie.",
    },
    es: {
      question: "¿Cuál es el país más grande del mundo por superficie?",
      options: ["Canadá", "China", "Rusia", "Estados Unidos"],
      why: "Rusia ocupa unos 17 millones de km² y 11 husos horarios, entre Europa y Asia.",
    },
    en: {
      question: "What is the largest country in the world by area?",
      options: ["Canada", "China", "Russia", "The United States"],
      why: "Russia covers about 17 million km² and 11 time zones, across Europe and Asia.",
    },
  },
  {
    answer: 1,
    fr: {
      question: "Entre quels pays se trouve l'Everest ?",
      options: ["L'Inde et le Pakistan", "Le Népal et la Chine", "Le Bhoutan et l'Inde", "Le Népal et l'Inde"],
      why: "La frontière passe par le sommet, à environ 8 849 mètres d'altitude. C'est le point le plus haut du monde au-dessus du niveau de la mer.",
    },
    es: {
      question: "¿Entre qué países se encuentra el Everest?",
      options: ["India y Pakistán", "Nepal y China", "Bután e India", "Nepal e India"],
      why: "La frontera pasa por la cima, a unos 8849 metros de altura. Es el punto más alto del mundo sobre el nivel del mar.",
    },
    en: {
      question: "Mount Everest lies between which two countries?",
      options: ["India and Pakistan", "Nepal and China", "Bhutan and India", "Nepal and India"],
      why: "The border runs across the summit, at about 8,849 metres. It is the highest point in the world above sea level.",
    },
  },
  {
    answer: 3,
    fr: {
      question: "Quel fleuve traverse Vienne, Bratislava, Budapest et Belgrade ?",
      options: ["Le Rhin", "L'Elbe", "La Volga", "Le Danube"],
      why: "Le Danube est le fleuve qui traverse le plus de capitales au monde. Il se jette dans la mer Noire.",
    },
    es: {
      question: "¿Qué río atraviesa Viena, Bratislava, Budapest y Belgrado?",
      options: ["El Rin", "El Elba", "El Volga", "El Danubio"],
      why: "El Danubio es el río que atraviesa más capitales del mundo. Desemboca en el mar Negro.",
    },
    en: {
      question: "Which river flows through Vienna, Bratislava, Budapest and Belgrade?",
      options: ["The Rhine", "The Elbe", "The Volga", "The Danube"],
      why: "The Danube flows through more capital cities than any other river in the world. It ends in the Black Sea.",
    },
  },
  {
    answer: 0,
    fr: {
      question: "Quelle est la capitale du Canada ?",
      options: ["Ottawa", "Toronto", "Montréal", "Vancouver"],
      why: "Ottawa se trouve en Ontario, à la limite du Québec. Toronto est la plus grande ville du pays, mais pas sa capitale.",
    },
    es: {
      question: "¿Cuál es la capital de Canadá?",
      options: ["Ottawa", "Toronto", "Montreal", "Vancouver"],
      why: "Ottawa está en Ontario, en el límite con Quebec. Toronto es la ciudad más grande del país, pero no la capital.",
    },
    en: {
      question: "What is the capital of Canada?",
      options: ["Ottawa", "Toronto", "Montreal", "Vancouver"],
      why: "Ottawa is in Ontario, right by the border with Quebec. Toronto is the largest city, but not the capital.",
    },
  },
  {
    answer: 1,
    fr: {
      question: "Quel est le plus grand désert chaud du monde ?",
      options: ["Le Kalahari", "Le Sahara", "Le désert d'Arabie", "Le désert de Gobi"],
      why: "Le Sahara couvre environ 9 millions de km². Si l'on compte les déserts froids, le plus grand est l'Antarctique.",
    },
    es: {
      question: "¿Cuál es el desierto cálido más grande del mundo?",
      options: ["El Kalahari", "El Sahara", "El desierto de Arabia", "El desierto de Gobi"],
      why: "El Sahara cubre unos 9 millones de km². Si se cuentan los desiertos fríos, el más grande es la Antártida.",
    },
    en: {
      question: "What is the largest hot desert in the world?",
      options: ["The Kalahari", "The Sahara", "The Arabian Desert", "The Gobi Desert"],
      why: "The Sahara covers about 9 million km². If you count cold deserts, the largest is Antarctica.",
    },
  },
  {
    answer: 2,
    fr: {
      question: "Quel est le plus petit État du monde ?",
      options: ["Monaco", "Saint-Marin", "Le Vatican", "Le Liechtenstein"],
      why: "Le Vatican, entouré par la ville de Rome, occupe moins d'un demi-kilomètre carré.",
    },
    es: {
      question: "¿Cuál es el Estado más pequeño del mundo?",
      options: ["Mónaco", "San Marino", "El Vaticano", "Liechtenstein"],
      why: "El Vaticano, rodeado por la ciudad de Roma, ocupa menos de medio kilómetro cuadrado.",
    },
    en: {
      question: "What is the smallest country in the world?",
      options: ["Monaco", "San Marino", "Vatican City", "Liechtenstein"],
      why: "Vatican City, surrounded by the city of Rome, covers less than half a square kilometre.",
    },
  },
  {
    answer: 1,
    fr: {
      question: "Quel détroit sépare l'Espagne du Maroc ?",
      options: ["Le Bosphore", "Le détroit de Gibraltar", "Le détroit de Béring", "Le détroit de Magellan"],
      why: "Au plus étroit, le détroit de Gibraltar mesure environ 14 km. Il relie l'Atlantique à la Méditerranée.",
    },
    es: {
      question: "¿Qué estrecho separa España de Marruecos?",
      options: ["El Bósforo", "El estrecho de Gibraltar", "El estrecho de Bering", "El estrecho de Magallanes"],
      why: "En su punto más angosto, el estrecho de Gibraltar mide unos 14 km. Une el Atlántico con el Mediterráneo.",
    },
    en: {
      question: "Which strait separates Spain from Morocco?",
      options: ["The Bosphorus", "The Strait of Gibraltar", "The Bering Strait", "The Strait of Magellan"],
      why: "At its narrowest, the Strait of Gibraltar is about 14 km wide. It links the Atlantic to the Mediterranean.",
    },
  },
  {
    answer: 3,
    fr: {
      question: "Quel est le lac le plus profond du monde ?",
      options: ["Le lac Supérieur", "Le lac Victoria", "Le lac Titicaca", "Le lac Baïkal"],
      why: "Le lac Baïkal, en Sibérie, dépasse 1 600 mètres de profondeur et contient environ un cinquième de l'eau douce liquide de surface de la planète.",
    },
    es: {
      question: "¿Cuál es el lago más profundo del mundo?",
      options: ["El lago Superior", "El lago Victoria", "El lago Titicaca", "El lago Baikal"],
      why: "El lago Baikal, en Siberia, supera los 1600 metros de profundidad y contiene cerca de una quinta parte del agua dulce líquida de la superficie del planeta.",
    },
    en: {
      question: "What is the deepest lake in the world?",
      options: ["Lake Superior", "Lake Victoria", "Lake Titicaca", "Lake Baikal"],
      why: "Lake Baikal, in Siberia, is more than 1,600 metres deep and holds about a fifth of the world's liquid fresh surface water.",
    },
  },
];
