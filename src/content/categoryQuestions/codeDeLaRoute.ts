import type { SampleQuestion } from "./types";

// Only rules and physics that hold nearly everywhere: the page is read from
// countries with different highway codes. Get any change here reviewed.
export const codeDeLaRouteQuestions: SampleQuestion[] = [
  {
    answer: 1,
    fr: {
      question: "Que devez-vous faire devant un panneau rouge octogonal « STOP » ?",
      options: [
        "Ralentir et passer si la voie est libre",
        "Marquer l'arrêt complet, puis céder le passage",
        "Klaxonner avant de passer",
        "Vous arrêter seulement si un véhicule arrive",
      ],
      why: "L'arrêt complet est obligatoire, même si personne n'arrive. Sa forme octogonale permet de le reconnaître même de dos ou couvert de neige.",
    },
    es: {
      question: "¿Qué tenés que hacer ante una señal roja octogonal de «PARE» o «STOP»?",
      options: [
        "Reducir la velocidad y pasar si no viene nadie",
        "Detenerte por completo y ceder el paso",
        "Tocar bocina antes de pasar",
        "Detenerte solo si viene un vehículo",
      ],
      why: "Es obligatorio detenerse por completo, aunque no venga nadie. Su forma octogonal permite reconocerla incluso de atrás o cubierta de nieve.",
    },
    en: {
      question: "What must you do at a red octagonal STOP sign?",
      options: [
        "Slow down and go if the road is clear",
        "Come to a complete stop, then give way",
        "Sound your horn before going",
        "Stop only if a vehicle is coming",
      ],
      why: "A complete stop is required even if nobody is coming. The octagonal shape makes the sign recognisable from behind or when covered in snow.",
    },
  },
  {
    answer: 3,
    fr: {
      question: "Que signifie un panneau triangulaire à bord rouge, pointe vers le bas ?",
      options: ["Danger", "Sens interdit", "Route prioritaire", "Cédez le passage"],
      why: "Il faut laisser passer les véhicules de l'autre route, et s'arrêter si c'est nécessaire.",
    },
    es: {
      question: "¿Qué significa una señal triangular con borde rojo y la punta hacia abajo?",
      options: ["Peligro", "Prohibido el paso", "Camino con prioridad", "Ceda el paso"],
      why: "Hay que dejar pasar a los vehículos de la otra vía y detenerse si hace falta.",
    },
    en: {
      question: "What does a triangular sign with a red border, pointing down, mean?",
      options: ["Danger", "No entry", "Priority road", "Give way (yield)"],
      why: "You must let traffic on the other road go first, and stop if necessary.",
    },
  },
  {
    answer: 0,
    fr: {
      question: "Que signifie un disque rouge avec une barre blanche horizontale ?",
      options: ["Sens interdit", "Stationnement interdit", "Route barrée pour travaux", "Fin de limitation"],
      why: "Vous ne pouvez pas entrer par ce côté : les véhicules peuvent arriver en face.",
    },
    es: {
      question: "¿Qué significa un disco rojo con una barra blanca horizontal?",
      options: ["Prohibido el paso", "Prohibido estacionar", "Camino cerrado por obras", "Fin de una restricción"],
      why: "No podés entrar por ese lado: pueden venir vehículos de frente.",
    },
    en: {
      question: "What does a red disc with a white horizontal bar mean?",
      options: ["No entry", "No parking", "Road closed for works", "End of restriction"],
      why: "You can't enter from this side: vehicles may be coming towards you.",
    },
  },
  {
    answer: 2,
    fr: {
      question: "Une ambulance arrive derrière vous, sirène et feux en marche. Que faites-vous ?",
      options: [
        "J'accélère pour ne pas la gêner",
        "Je freine brusquement sur place",
        "Je lui facilite le passage en toute sécurité",
        "Je la suis de près une fois qu'elle est passée",
      ],
      why: "Il faut la laisser passer en s'écartant avec prudence, sans freiner brusquement ni mettre les autres en danger.",
    },
    es: {
      question: "Viene una ambulancia detrás de vos con la sirena y las luces encendidas. ¿Qué hacés?",
      options: [
        "Acelero para no molestarla",
        "Freno de golpe donde estoy",
        "Le facilito el paso de forma segura",
        "La sigo de cerca cuando me pasa",
      ],
      why: "Hay que dejarla pasar apartándose con cuidado, sin frenar de golpe ni poner en peligro a los demás.",
    },
    en: {
      question: "An ambulance comes up behind you with its siren and lights on. What do you do?",
      options: [
        "Speed up to stay out of its way",
        "Brake hard where you are",
        "Let it through safely",
        "Follow it closely once it has passed",
      ],
      why: "Move aside carefully to let it pass, without braking suddenly or putting others in danger.",
    },
  },
  {
    answer: 3,
    fr: {
      question: "Si votre vitesse double, que devient à peu près la distance de freinage ?",
      options: ["Elle reste la même", "Elle double", "Elle triple", "Elle est multipliée par quatre"],
      why: "La distance de freinage augmente avec le carré de la vitesse : deux fois plus vite, quatre fois plus de distance pour freiner.",
    },
    es: {
      question: "Si tu velocidad se duplica, ¿qué pasa aproximadamente con la distancia de frenado?",
      options: ["Queda igual", "Se duplica", "Se triplica", "Se multiplica por cuatro"],
      why: "La distancia de frenado aumenta con el cuadrado de la velocidad: al doble de velocidad, cuatro veces más distancia para frenar.",
    },
    en: {
      question: "If your speed doubles, roughly what happens to your braking distance?",
      options: ["It stays the same", "It doubles", "It triples", "It becomes four times longer"],
      why: "Braking distance grows with the square of your speed: twice as fast means four times the distance to brake.",
    },
  },
  {
    answer: 1,
    fr: {
      question: "Que devez-vous faire quand la chaussée est mouillée ?",
      options: [
        "Rouler plus vite pour évacuer l'eau",
        "Ralentir et augmenter la distance de sécurité",
        "Dégonfler un peu les pneus",
        "Freiner plus fort et plus tard",
      ],
      why: "Les pneus adhèrent moins sur une route mouillée, donc la voiture met plus de distance à s'arrêter.",
    },
    es: {
      question: "¿Qué tenés que hacer cuando el pavimento está mojado?",
      options: [
        "Ir más rápido para expulsar el agua",
        "Reducir la velocidad y aumentar la distancia de seguridad",
        "Desinflar un poco los neumáticos",
        "Frenar más fuerte y más tarde",
      ],
      why: "Los neumáticos se agarran menos al pavimento mojado, así que el auto necesita más distancia para detenerse.",
    },
    en: {
      question: "What should you do when the road is wet?",
      options: [
        "Drive faster to clear the water",
        "Slow down and leave more distance",
        "Let some air out of the tyres",
        "Brake harder and later",
      ],
      why: "Tyres grip less on a wet road, so the car needs a longer distance to stop.",
    },
  },
  {
    answer: 0,
    fr: {
      question: "Votre voiture fait de l'aquaplaning. Quelle est la bonne réaction ?",
      options: [
        "Lâcher l'accélérateur et tenir le volant droit",
        "Freiner à fond",
        "Donner un grand coup de volant",
        "Accélérer pour retrouver l'adhérence",
      ],
      why: "Les pneus flottent sur l'eau et ne touchent plus la route. Il faut laisser la voiture ralentir sans geste brusque jusqu'à ce qu'ils accrochent.",
    },
    es: {
      question: "Tu auto hace aquaplaning. ¿Cuál es la reacción correcta?",
      options: [
        "Soltar el acelerador y mantener el volante recto",
        "Frenar a fondo",
        "Dar un volantazo",
        "Acelerar para recuperar el agarre",
      ],
      why: "Los neumáticos flotan sobre el agua y dejan de tocar el pavimento. Hay que dejar que el auto pierda velocidad, sin movimientos bruscos, hasta que vuelvan a agarrar.",
    },
    en: {
      question: "Your car starts to aquaplane (hydroplane). What is the right reaction?",
      options: [
        "Ease off the accelerator and hold the wheel straight",
        "Brake as hard as you can",
        "Turn the wheel sharply",
        "Accelerate to regain grip",
      ],
      why: "The tyres are floating on water and no longer touch the road. Let the car slow down, without sudden moves, until they grip again.",
    },
  },
  {
    answer: 2,
    fr: {
      question: "Pourquoi éviter les feux de route (pleins phares) dans le brouillard ?",
      options: [
        "Ils usent la batterie",
        "Ils réchauffent le brouillard",
        "Leur lumière se reflète sur le brouillard et vous éblouit",
        "Ils ne fonctionnent pas quand il fait humide",
      ],
      why: "Les gouttelettes renvoient la lumière vers vous. On utilise les feux de croisement, avec les feux de brouillard si la visibilité est très réduite.",
    },
    es: {
      question: "¿Por qué hay que evitar las luces altas con niebla?",
      options: [
        "Porque gastan la batería",
        "Porque calientan la niebla",
        "Porque la luz se refleja en la niebla y te encandila",
        "Porque no funcionan con humedad",
      ],
      why: "Las gotitas devuelven la luz hacia vos. Se usan las luces bajas, y las antiniebla si la visibilidad es muy reducida.",
    },
    en: {
      question: "Why should you avoid full beam (high beams) in fog?",
      options: [
        "They drain the battery",
        "They heat up the fog",
        "The light reflects off the fog and dazzles you",
        "They don't work in damp weather",
      ],
      why: "The droplets send the light back at you. Use dipped (low) beams, plus fog lights if visibility is very poor.",
    },
  },
  {
    answer: 3,
    fr: {
      question: "Qu'est-ce qui permet d'éliminer l'alcool du sang avant de conduire ?",
      options: ["Un café fort", "Une douche froide", "Un repas copieux", "Seulement le temps"],
      why: "Le foie élimine l'alcool lentement, et rien n'accélère vraiment ce processus. Le plus sûr est de ne pas conduire après avoir bu.",
    },
    es: {
      question: "¿Qué elimina el alcohol de la sangre antes de manejar?",
      options: ["Un café fuerte", "Una ducha fría", "Una comida abundante", "Solo el tiempo"],
      why: "El hígado elimina el alcohol lentamente y nada acelera de verdad ese proceso. Lo más seguro es no manejar después de beber.",
    },
    en: {
      question: "What removes alcohol from your blood before driving?",
      options: ["Strong coffee", "A cold shower", "A big meal", "Only time"],
      why: "The liver breaks alcohol down slowly, and nothing really speeds it up. The safest choice is not to drive after drinking.",
    },
  },
  {
    answer: 1,
    fr: {
      question: "À quoi sert surtout l'appui-tête d'une voiture ?",
      options: [
        "À dormir pendant les longs trajets",
        "À limiter les blessures au cou en cas de choc",
        "À mieux voir dans le rétroviseur",
        "À tenir la ceinture en place",
      ],
      why: "Bien réglé, il empêche la tête de partir en arrière lors d'un choc arrière. Son sommet doit arriver à peu près au niveau du haut du crâne.",
    },
    es: {
      question: "¿Para qué sirve sobre todo el apoyacabezas de un auto?",
      options: [
        "Para dormir en los viajes largos",
        "Para limitar las lesiones de cuello en un choque",
        "Para ver mejor por el espejo retrovisor",
        "Para mantener el cinturón en su lugar",
      ],
      why: "Bien regulado, evita que la cabeza se vaya hacia atrás en un choque trasero. El borde superior tiene que quedar más o menos a la altura de la parte de arriba de la cabeza.",
    },
    en: {
      question: "What is a car's head restraint mainly for?",
      options: [
        "Sleeping on long journeys",
        "Limiting neck injuries in a crash",
        "Improving the view in the mirror",
        "Keeping the seat belt in place",
      ],
      why: "When properly adjusted, it stops your head from snapping back in a rear-end collision. Its top should be roughly level with the top of your head.",
    },
  },
];
