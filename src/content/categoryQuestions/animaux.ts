import type { SampleQuestion } from "./types";

export const animauxQuestions: SampleQuestion[] = [
  {
    answer: 2,
    fr: {
      question: "Quel est l'animal terrestre le plus rapide ?",
      options: ["Le lion", "L'antilope", "Le guépard", "Le lévrier"],
      why: "Le guépard peut approcher ou dépasser 100 km/h, mais seulement sur quelques centaines de mètres.",
    },
    es: {
      question: "¿Cuál es el animal terrestre más rápido?",
      options: ["El león", "El antílope", "El guepardo", "El galgo"],
      why: "El guepardo puede rondar o superar los 100 km/h, pero solo durante unos cientos de metros.",
    },
    en: {
      question: "What is the fastest land animal?",
      options: ["The lion", "The antelope", "The cheetah", "The greyhound"],
      why: "A cheetah can reach around 100 km/h (over 60 mph) or more, but only for a few hundred metres.",
    },
  },
  {
    answer: 0,
    fr: {
      question: "Quel est le plus grand animal vivant aujourd'hui ?",
      options: ["La baleine bleue", "L'éléphant d'Afrique", "Le requin-baleine", "Le calmar géant"],
      why: "La baleine bleue peut atteindre environ 30 mètres et peser plus de 100 tonnes.",
    },
    es: {
      question: "¿Cuál es el animal más grande que existe hoy?",
      options: ["La ballena azul", "El elefante africano", "El tiburón ballena", "El calamar gigante"],
      why: "La ballena azul puede medir unos 30 metros y pesar más de 100 toneladas.",
    },
    en: {
      question: "What is the largest animal alive today?",
      options: ["The blue whale", "The African elephant", "The whale shark", "The giant squid"],
      why: "A blue whale can grow to about 30 metres long and weigh more than 100 tonnes.",
    },
  },
  {
    answer: 3,
    fr: {
      question: "Combien de cœurs possède une pieuvre ?",
      options: ["Un", "Deux", "Huit", "Trois"],
      why: "Deux cœurs envoient le sang vers les branchies et le troisième vers le reste du corps. Son sang est bleu, car il contient du cuivre.",
    },
    es: {
      question: "¿Cuántos corazones tiene un pulpo?",
      options: ["Uno", "Dos", "Ocho", "Tres"],
      why: "Dos corazones envían la sangre a las branquias y el tercero, al resto del cuerpo. Su sangre es azul porque contiene cobre.",
    },
    en: {
      question: "How many hearts does an octopus have?",
      options: ["One", "Two", "Eight", "Three"],
      why: "Two hearts pump blood to the gills and the third to the rest of the body. Its blood is blue because it contains copper.",
    },
  },
  {
    answer: 1,
    fr: {
      question: "Quel est le seul mammifère capable de voler réellement ?",
      options: ["L'écureuil volant", "La chauve-souris", "Le phalanger volant", "Le colugo"],
      why: "Les trois autres planent d'un arbre à l'autre, alors que la chauve-souris bat des ailes comme un oiseau.",
    },
    es: {
      question: "¿Cuál es el único mamífero capaz de volar de verdad?",
      options: ["La ardilla voladora", "El murciélago", "El petauro del azúcar", "El colugo"],
      why: "Los otros tres planean de un árbol a otro; el murciélago, en cambio, bate las alas como un pájaro.",
    },
    en: {
      question: "What is the only mammal capable of true flight?",
      options: ["The flying squirrel", "The bat", "The sugar glider", "The colugo"],
      why: "The other three glide from tree to tree, while bats flap their wings as birds do.",
    },
  },
  {
    answer: 0,
    fr: {
      question: "Quel oiseau pond les plus gros œufs ?",
      options: ["L'autruche", "L'aigle royal", "L'émeu", "Le cygne"],
      why: "Un œuf d'autruche pèse en moyenne près de 1,5 kg, soit plus de 20 œufs de poule.",
    },
    es: {
      question: "¿Qué ave pone los huevos más grandes?",
      options: ["El avestruz", "El águila real", "El emú", "El cisne"],
      why: "Un huevo de avestruz pesa en promedio cerca de 1,5 kg, más que 20 huevos de gallina.",
    },
    en: {
      question: "Which bird lays the largest eggs?",
      options: ["The ostrich", "The golden eagle", "The emu", "The swan"],
      why: "An ostrich egg weighs nearly 1.5 kg on average, more than 20 hen's eggs.",
    },
  },
  {
    answer: 2,
    fr: {
      question: "Combien de pattes a une araignée ?",
      options: ["Six", "Sept", "Huit", "Dix"],
      why: "Les araignées ont huit pattes : ce sont des arachnides. Les insectes en ont six.",
    },
    es: {
      question: "¿Cuántas patas tiene una araña?",
      options: ["Seis", "Siete", "Ocho", "Diez"],
      why: "Las arañas tienen ocho patas: son arácnidos. Los insectos tienen seis.",
    },
    en: {
      question: "How many legs does a spider have?",
      options: ["Six", "Seven", "Eight", "Ten"],
      why: "Spiders have eight legs: they are arachnids. Insects have six.",
    },
  },
  {
    answer: 1,
    fr: {
      question: "À quel groupe d'animaux appartient le dauphin ?",
      options: ["Les poissons", "Les mammifères", "Les amphibiens", "Les reptiles"],
      why: "Le dauphin respire de l'air avec des poumons et allaite ses petits, comme tous les mammifères.",
    },
    es: {
      question: "¿A qué grupo de animales pertenece el delfín?",
      options: ["Los peces", "Los mamíferos", "Los anfibios", "Los reptiles"],
      why: "El delfín respira aire con pulmones y amamanta a sus crías, como todos los mamíferos.",
    },
    en: {
      question: "Which group of animals do dolphins belong to?",
      options: ["Fish", "Mammals", "Amphibians", "Reptiles"],
      why: "Dolphins breathe air with lungs and feed their young with milk, as all mammals do.",
    },
  },
  {
    answer: 3,
    fr: {
      question: "De quoi se nourrit presque exclusivement le panda géant ?",
      options: ["De fruits", "De poissons", "D'eucalyptus", "De bambou"],
      why: "Le bambou est peu nourrissant : le panda passe donc une grande partie de sa journée à manger. L'eucalyptus est l'aliment du koala.",
    },
    es: {
      question: "¿De qué se alimenta casi exclusivamente el panda gigante?",
      options: ["De frutas", "De peces", "De eucalipto", "De bambú"],
      why: "El bambú alimenta poco, así que el panda pasa buena parte del día comiendo. El eucalipto es el alimento del koala.",
    },
    en: {
      question: "What does the giant panda feed on almost exclusively?",
      options: ["Fruit", "Fish", "Eucalyptus", "Bamboo"],
      why: "Bamboo isn't very nutritious, so pandas spend much of the day eating. Eucalyptus is what koalas eat.",
    },
  },
  {
    answer: 0,
    fr: {
      question: "Où vivent presque tous les manchots à l'état sauvage ?",
      options: ["Dans l'hémisphère Sud", "Au pôle Nord", "En Alaska", "Au Groenland"],
      why: "On les trouve en Antarctique, mais aussi en Afrique, en Amérique du Sud et en Océanie. Le pingouin, qui sait voler, vit dans l'Atlantique Nord.",
    },
    es: {
      question: "¿Dónde viven casi todos los pingüinos en estado salvaje?",
      options: ["En el hemisferio sur", "En el Polo Norte", "En Alaska", "En Groenlandia"],
      why: "Viven en la Antártida, pero también en África, Sudamérica y Oceanía. No hay pingüinos en el Polo Norte.",
    },
    en: {
      question: "Where do almost all wild penguins live?",
      options: ["In the Southern Hemisphere", "At the North Pole", "In Alaska", "In Greenland"],
      why: "They live in Antarctica, but also in Africa, South America and Oceania. There are no penguins at the North Pole.",
    },
  },
  {
    answer: 2,
    fr: {
      question: "Quel est l'animal le plus haut du monde ?",
      options: ["L'éléphant", "L'autruche", "La girafe", "Le chameau"],
      why: "Une girafe mâle peut dépasser 5 mètres. Son cou n'a pourtant que sept vertèbres, comme celui des humains.",
    },
    es: {
      question: "¿Cuál es el animal más alto del mundo?",
      options: ["El elefante", "El avestruz", "La jirafa", "El camello"],
      why: "Una jirafa macho puede superar los 5 metros. Aun así, su cuello tiene solo siete vértebras, como el de los humanos.",
    },
    en: {
      question: "What is the tallest animal in the world?",
      options: ["The elephant", "The ostrich", "The giraffe", "The camel"],
      why: "A male giraffe can be more than 5 metres tall. Yet its neck has only seven vertebrae, the same as ours.",
    },
  },
];
