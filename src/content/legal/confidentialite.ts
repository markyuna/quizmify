import type { Locale } from "@/i18n/locales";
import type { LegalContent } from "@/components/LegalPage";
import { PUBLIC_CONTACT_EMAIL } from "./publisher";

export const confidentialiteContent: Record<Locale, LegalContent> = {
  fr: {
    title: "Politique de confidentialité",
    updated: "Dernière mise à jour : 27 décembre 2026",
    sections: [
      {
        heading: "1. Responsable du traitement",
        paragraphs: [
          `Marcos Suarez Romero, entrepreneur individuel (SIRET 897 513 065 00010), 2 Rue Pierre Curie, 94270 Le Kremlin-Bicêtre, France — ${PUBLIC_CONTACT_EMAIL} — est responsable du traitement des données personnelles collectées sur Quizmify au sens du Règlement Général sur la Protection des Données (RGPD).`,
        ],
      },
      {
        heading: "2. Données collectées",
        list: "labelled",
        paragraphs: [
          "Données de compte via Google OAuth : nom, adresse email, photo de profil",
          "Données de compte par email : nom, adresse email, mot de passe — le mot de passe n'est jamais stocké en clair, uniquement sous forme hachée (bcrypt), que Quizmify lui-même ne peut pas déchiffrer",
          "Profil : photo de profil que vous importez (hébergée chez Supabase et accessible à toute personne disposant de son lien), résultat du test « Quel animal es-tu ? »",
          "Données d'utilisation : thèmes de quiz, réponses, scores, points d'expérience (XP), niveau, Neurones, historique des parties, questions posées dans le jeu Akinator",
          "Amis et messagerie : liste d'amis, demandes d'amitié, blocages et messages échangés avec vos amis. Si vous signalez un message, une copie de ce message est conservée et transmise pour modération",
          "Données techniques : fuseau horaire (pour envoyer les rappels à une heure raisonnable) et date de votre dernière activité (pour indiquer à vos amis si vous êtes en ligne)",
          "Mesure d'audience : page consultée, site ou campagne d'origine, pays, langue, type d'appareil, navigateur et système, temps d'utilisation de la page et présence ou non d'une interaction, ainsi que certaines étapes franchies (partie sans compte commencée ou terminée, inscription, partie avec compte, paiement lancé), associés à un identifiant technique qui change chaque jour (voir section 6)",
          "Journal des erreurs : lorsqu'une page ou une fonction du Site échoue, le type d'erreur, l'endroit où elle s'est produite et la date — sans adresse IP ni lien avec votre compte, et après suppression automatique des données personnelles repérées dans le message d'erreur",
          "Mini-jeux sans compte : un identifiant de visiteur aléatoire, sans lien avec votre identité, et vos résultats, rattachés à votre compte si vous vous inscrivez ensuite",
          "Formulaire de contact : nom, adresse email et message, transmis par email et non enregistrés dans notre base de données",
          "Données de paiement : identifiant client Stripe et identifiant de session de paiement et, pour les packs de Neurones, le pack acheté, son prix et la date — Quizmify ne stocke jamais vos coordonnées bancaires, qui sont traitées directement par Stripe",
          "Notifications push (uniquement si vous les activez sur un appareil) : l'adresse d'abonnement fournie par votre navigateur et ses clés de chiffrement — supprimées lorsque vous les désactivez depuis la page Mon compte ou supprimez votre compte, ou automatiquement dès que le service de notification indique qu'elles ne sont plus valides (par exemple si vous les désactivez dans les réglages de l'appareil)",
        ],
      },
      {
        heading: "3. Finalités et bases légales",
        list: "plain",
        paragraphs: [
          "Fourniture du service (authentification, génération de quiz, suivi de progression, amis et messagerie) — exécution du contrat (art. 6.1.b RGPD)",
          "Traitement du paiement de l'offre Pro et des packs de Neurones, email de confirmation d'achat et avis de fin d'accès Pro — exécution du contrat (art. 6.1.b RGPD)",
          "Sécurité, détection et correction des erreurs, prévention des abus et traitement des signalements de messages — intérêt légitime (art. 6.1.f RGPD)",
          "Envoi de rappels et de résumés par email (série, défi du jour, résumé hebdomadaire, retour après une absence, Neurones, défis lancés par vos amis, résultats des défis que vous avez créés, messages non lus de vos amis — qui vous a écrit, jamais le contenu) — intérêt légitime (art. 6.1.f RGPD) à vous informer de votre progression ; vous pouvez désactiver chaque type de rappel à tout moment depuis la page Mon compte",
          "Envoi des rappels, des alertes de nouveaux messages (avec le début du message), des défis lancés par vos amis et des résultats de vos défis par notification push — consentement (art. 6.1.a RGPD), retirable à tout moment depuis la page Mon compte ou les réglages de votre appareil",
          "Mesure d'audience et de performance du Site, sous forme de statistiques agrégées (voir section 6) — intérêt légitime (art. 6.1.f RGPD) à améliorer le service",
          "Suivi par l'éditeur de l'utilisation des jeux et des comptes (date d'inscription, dernière activité, nombre de parties, offre), y compris une alerte à l'éditeur lors d'une inscription ou d'un paiement (prénom et initiale) — intérêt légitime (art. 6.1.f RGPD) à comprendre comment le service est utilisé et à l'améliorer",
          "Affichage de l'activité récente de la communauté sur la page d'accueil (voir section 4) — intérêt légitime (art. 6.1.f RGPD) à faire vivre la communauté des joueurs ; vous pouvez vous y opposer à tout moment en désactivant l'option depuis la page Mon compte",
        ],
      },
      {
        heading: "4. Activité visible sur la page d'accueil et défis partagés",
        paragraphs: [
          "La page d'accueil, accessible à tous les visiteurs, affiche un fil des parties terminées récemment sur Quizmify (environ les 3 derniers jours). Pour chaque partie, seuls apparaissent votre prénom suivi de l'initiale de votre nom (par exemple « Marie D. »), le thème du quiz ou le nom du jeu, et le moment approximatif où elle a été jouée. Votre nom complet, votre adresse email et votre photo de profil n'y sont jamais affichés.",
          "Cette option est activée par défaut. Vous pouvez la désactiver à tout moment depuis la page Mon compte (« Apparaître dans l'activité de la communauté ») : vos parties cessent alors d'apparaître dans ce fil, au plus tard dans la minute qui suit.",
          "Défis : si vous partagez un quiz terminé, ou une partie de « Qui est le peintre ? », avec « Défier un ami », toute personne disposant du lien voit votre prénom suivi de l'initiale de votre nom, le thème, les questions et votre score, y compris dans l'aperçu du lien affiché par les messageries et réseaux sociaux. Vous seul voyez qui a relevé le défi : le score et, pour les joueurs connectés, le prénom et l'initiale du nom. Une personne qui joue sans compte peut, si elle le souhaite, indiquer un prénom ou un pseudo : il n'est montré qu'à vous et il est supprimé lorsque vous cessez de partager le défi ou supprimez votre compte. Lorsqu'une personne termine votre défi, une notification ou un email vous indique ce nom et son score ; un message déjà envoyé n'est pas effacé. Vous pouvez aussi envoyer un défi directement à vos amis sur Quizmify : nous enregistrons qui vous avez invité, et votre ami reçoit une notification ou un email avec votre prénom et l'initiale de votre nom, le thème et votre score. L'invitation est supprimée si vous cessez de partager le défi, si vous n'êtes plus amis ou si l'un de vous supprime son compte. Vous pouvez cesser le partage à tout moment depuis la page du défi : le lien ne fonctionne alors plus. Un aperçu déjà envoyé peut rester visible dans l'application où vous l'avez partagé.",
        ],
      },
      {
        heading: "5. Destinataires des données",
        paragraphs: [
          "Vos données peuvent être transmises aux sous-traitants suivants, dans la stricte mesure nécessaire au fonctionnement du service : Google (authentification OAuth), OpenAI (génération des questions de quiz, des réponses du jeu Akinator et des images à partir des thèmes et questions saisis), Stripe (traitement des paiements), Supabase (hébergement de la base de données et des photos de profil), Vercel (hébergement de l'application et statistiques d'audience), Resend (envoi des emails). Si vous activez les notifications push, leur contenu transite, chiffré, par le service de notification de votre navigateur ou appareil (Apple, Google, Microsoft ou Mozilla).",
          "Ces prestataires sont situés hors de l'Union européenne (États-Unis). Les transferts de données sont encadrés par des clauses contractuelles types ou un mécanisme de certification équivalent (Data Privacy Framework).",
        ],
      },
      {
        heading: "6. Cookies et stockage local",
        paragraphs: [
          "Le Site utilise uniquement des cookies nécessaires à son fonctionnement : la session d'authentification (gérée par NextAuth), la langue choisie (1 an), l'identifiant de visiteur des mini-jeux sans compte (30 jours) et, si vous arrivez par un lien d'invitation, le code de parrainage (24 heures).",
          "Le Site enregistre également dans le stockage local de votre navigateur quelques préférences techniques : le thème clair ou sombre, l'heure de votre dernière activité (pour la déconnexion automatique après inactivité) et la fermeture de certains bandeaux. En mode fête, il y conserve aussi vos réponses à la partie en cours, pour la reprendre si la page se recharge, et votre choix d'activer ou de couper le son.",
          "La mesure d'audience et de performance fonctionne sans cookie, au moyen de Vercel Web Analytics et Speed Insights et d'un outil propre à Quizmify, dont les données sont enregistrées dans notre base de données et ne servent qu'à établir des statistiques de fréquentation. Aucun cookie publicitaire ni traceur à des fins publicitaires n'est déposé.",
          "Pour compter les visiteurs, notre outil calcule un identifiant technique à partir de votre adresse IP, de votre navigateur et de la date du jour, à l'aide d'une clé secrète. Cet identifiant change chaque jour et ne permet donc pas de vous suivre d'un jour à l'autre. Votre adresse IP n'est pas enregistrée par cet outil, et ces données ne sont pas reliées à votre compte. L'heure des étapes franchies (comme une inscription) est arrondie à l'heure.",
          "Vous pouvez vous opposer à cette mesure à tout moment avec l'interrupteur en bas de cette page. Votre choix est enregistré dans le stockage local de votre navigateur, et les mesures déjà enregistrées ce jour-là pour votre navigateur sont effacées. Les signaux « Do Not Track » et « Global Privacy Control » de votre navigateur sont également respectés. Cet interrupteur concerne notre outil, et non Vercel Web Analytics.",
        ],
      },
      {
        heading: "7. Durée de conservation",
        paragraphs: [
          `Vos données sont conservées tant que votre compte est actif. Vous pouvez demander leur suppression à tout moment depuis la page Mon compte ou en écrivant à ${PUBLIC_CONTACT_EMAIL}.`,
          "Les données de notre outil de mesure d'audience sont supprimées au bout de 25 mois, et le journal des erreurs au bout de 90 jours.",
          "Si vous demandez à changer votre mot de passe, la date de la demande et une empreinte du lien envoyé (jamais le lien lui-même) sont conservées 7 jours.",
        ],
      },
      {
        heading: "8. Vos droits",
        paragraphs: [
          `Conformément au RGPD, vous disposez d'un droit d'accès, de rectification, d'effacement, de limitation, de portabilité et d'opposition sur vos données. Vous pouvez exercer ces droits en écrivant à ${PUBLIC_CONTACT_EMAIL}. Vous disposez également du droit d'introduire une réclamation auprès de la Commission Nationale de l'Informatique et des Libertés (CNIL) — www.cnil.fr.`,
        ],
      },
      {
        heading: "9. Mineurs",
        paragraphs: [
          "Le Site n'est pas destiné aux personnes de moins de 15 ans sans l'autorisation d'un titulaire de l'autorité parentale.",
        ],
      },
    ],
  },
  en: {
    title: "Privacy Policy",
    updated: "Last updated: December 27, 2026",
    sections: [
      {
        heading: "1. Data controller",
        paragraphs: [
          `Marcos Suarez Romero, sole trader (SIRET 897 513 065 00010), 2 Rue Pierre Curie, 94270 Le Kremlin-Bicêtre, France — ${PUBLIC_CONTACT_EMAIL} — is the controller of personal data collected on Quizmify under the General Data Protection Regulation (GDPR).`,
        ],
      },
      {
        heading: "2. Data collected",
        list: "labelled",
        paragraphs: [
          "Account data via Google OAuth: name, email address, profile picture",
          "Account data via email sign-up: name, email address, password — the password is never stored in plain text, only as a bcrypt hash that Quizmify itself cannot reverse",
          "Profile: a profile picture you upload (hosted by Supabase and viewable by anyone who has its link), your “Which animal are you?” test result",
          "Usage data: quiz topics, answers, scores, experience points (XP), level, Neurons, game history, questions asked in the Akinator game",
          "Friends and messaging: friends list, friend requests, blocks and messages exchanged with your friends. If you report a message, a copy of it is kept and passed on for moderation",
          "Technical data: time zone (to send reminders at a reasonable hour) and the time of your last activity (to show your friends whether you are online)",
          "Audience measurement: page viewed, referring site or campaign, country, language, device type, browser and operating system, time the page was in use and whether there was any interaction, as well as certain steps reached (game without an account started or finished, sign-up, game with an account, payment started), linked to a technical identifier that changes every day (see section 6)",
          "Error log: when a page or feature of the Site fails, the type of error, where it happened and the date — without your IP address or any link to your account, and after automatically removing the personal data detected in the error message",
          "Mini-games without an account: a random visitor ID, not linked to your identity, and your results, which are attached to your account if you sign up later",
          "Contact form: name, email address and message, forwarded by email and not stored in our database",
          "Payment data: Stripe customer ID and checkout session ID and, for Neuron packs, the pack bought, its price and the date — Quizmify never stores your card details, which are processed directly by Stripe",
          "Push notifications (only if you turn them on for a device): the subscription address your browser provides and its encryption keys — deleted when you turn them off from the My Account page or delete your account, or automatically as soon as the notification service reports them as no longer valid (for example if you turn them off in your device settings)",
        ],
      },
      {
        heading: "3. Purposes and legal bases",
        list: "plain",
        paragraphs: [
          "Providing the service (authentication, quiz generation, progress tracking, friends and messaging) — performance of a contract (GDPR art. 6.1.b)",
          "Processing payment for the Pro plan and Neuron packs, purchase confirmation emails and notices that Pro access is ending — performance of a contract (GDPR art. 6.1.b)",
          "Security, finding and fixing errors, abuse prevention and handling of message reports — legitimate interest (GDPR art. 6.1.f)",
          "Sending reminders and summaries by email (streak, Daily Challenge, weekly summary, comeback after an absence, Neurons, challenges your friends send you, results of the challenges you created, unread messages from your friends — who wrote, never the content) — legitimate interest (GDPR art. 6.1.f) in keeping you informed of your progress; you can turn off each type of reminder at any time from the My Account page",
          "Sending reminders, new-message alerts (with the start of the message), challenges from your friends and the results of your challenges as push notifications — consent (GDPR art. 6.1.a), which you can withdraw at any time from the My Account page or your device settings",
          "Measuring the Site's audience and performance as aggregated statistics (see section 6) — legitimate interest (GDPR art. 6.1.f) in improving the service",
          "Review by the publisher of how games and accounts are used (sign-up date, last activity, number of games, plan), including an alert to the publisher on each sign-up or payment (first name and initial) — legitimate interest (GDPR art. 6.1.f) in understanding how the service is used and improving it",
          "Showing recent community activity on the homepage (see section 4) — legitimate interest (GDPR art. 6.1.f) in keeping the player community lively; you can object at any time by turning the option off from the My Account page",
        ],
      },
      {
        heading: "4. Activity shown on the homepage and shared challenges",
        paragraphs: [
          "The homepage, which any visitor can see, shows a feed of games recently finished on Quizmify (roughly the last 3 days). For each game, only your first name followed by your last initial (for example “Marie D.”), the quiz topic or game name, and approximately when it was played are shown. Your full name, email address and profile picture are never displayed there.",
          "This option is on by default. You can turn it off at any time from the My Account page (“Show me in the community activity”): your games then stop appearing in the feed within a minute at most.",
          "Challenges: if you share a finished quiz, or a game of “Who's the painter?”, with “Challenge a friend”, anyone with the link sees your first name followed by your last initial, the topic, the questions and your score, including in the link preview shown by messaging apps and social networks. Only you see who took the challenge: their score and, for signed-in players, their first name and last initial. Someone playing without an account can choose to give a name or nickname: it is shown only to you, and deleted when you stop sharing the challenge or delete your account. When someone finishes your challenge, a notification or email tells you that name and their score; a message already sent isn't erased. You can also send a challenge directly to your friends on Quizmify: we record whom you invited, and your friend gets a notification or email with your first name and last initial, the topic and your score. The invitation is deleted if you stop sharing the challenge, if you are no longer friends or if either of you deletes their account. You can stop sharing at any time from the challenge page, and the link then stops working. A preview already sent may remain visible in the app where you shared it.",
        ],
      },
      {
        heading: "5. Data recipients",
        paragraphs: [
          "Your data may be shared with the following processors, strictly as needed to run the service: Google (OAuth authentication), OpenAI (generation of quiz questions, Akinator game answers and images from the topics and questions you submit), Stripe (payment processing), Supabase (hosting of the database and profile pictures), Vercel (application hosting and audience statistics), Resend (email delivery). If you turn on push notifications, their content passes, encrypted, through your browser's or device's notification service (Apple, Google, Microsoft or Mozilla).",
          "These providers are located outside the European Union (United States). Data transfers are governed by Standard Contractual Clauses or an equivalent certification mechanism (Data Privacy Framework).",
        ],
      },
      {
        heading: "6. Cookies and local storage",
        paragraphs: [
          "The Site only uses cookies needed for it to work: the authentication session (managed by NextAuth), your chosen language (1 year), the visitor ID for mini-games played without an account (30 days) and, if you arrive through an invitation link, the referral code (24 hours).",
          "The Site also saves a few technical preferences in your browser's local storage: light or dark theme, the time of your last activity (for automatic sign-out after inactivity) and which banners you have closed. In party mode it also keeps your answers to the game in progress, to pick it up again if the page reloads, and whether you turned the sound on or off.",
          "Audience and performance measurement works without cookies, using Vercel Web Analytics and Speed Insights and Quizmify's own tool, whose data is stored in our database and used only to produce traffic statistics. No advertising cookies or advertising trackers are used.",
          "To count visitors, our tool computes a technical identifier from your IP address, your browser and the current date, using a secret key. This identifier changes every day, so it cannot be used to follow you from one day to the next. Your IP address is not stored by this tool, and this data is not linked to your account. The time of the steps reached (such as a sign-up) is rounded down to the hour.",
          "You can object to this measurement at any time with the switch at the bottom of this page. Your choice is saved in your browser's local storage, and what was already recorded that day for your browser is erased. Your browser's “Do Not Track” and “Global Privacy Control” signals are also respected. This switch applies to our own tool, not to Vercel Web Analytics.",
        ],
      },
      {
        heading: "7. Retention period",
        paragraphs: [
          `Your data is kept as long as your account is active. You can request its deletion at any time from the My Account page or by writing to ${PUBLIC_CONTACT_EMAIL}.`,
          "Data from our own audience measurement tool is deleted after 25 months, and the error log after 90 days.",
          "If you ask to change your password, the date of the request and a fingerprint of the link we sent (never the link itself) are kept for 7 days.",
        ],
      },
      {
        heading: "8. Your rights",
        paragraphs: [
          `Under the GDPR, you have the right to access, rectify, erase, restrict, port, and object to the processing of your data. You can exercise these rights by writing to ${PUBLIC_CONTACT_EMAIL}. You also have the right to lodge a complaint with the French data protection authority (CNIL) — www.cnil.fr.`,
        ],
      },
      {
        heading: "9. Minors",
        paragraphs: [
          "The Site is not intended for individuals under 15 years old without the authorization of a parent or legal guardian.",
        ],
      },
    ],
  },
  es: {
    title: "Política de privacidad",
    updated: "Última actualización: 27 de diciembre de 2026",
    sections: [
      {
        heading: "1. Responsable del tratamiento",
        paragraphs: [
          `Marcos Suarez Romero, autónomo (SIRET 897 513 065 00010), 2 Rue Pierre Curie, 94270 Le Kremlin-Bicêtre, Francia — ${PUBLIC_CONTACT_EMAIL} — es responsable del tratamiento de los datos personales recopilados en Quizmify conforme al Reglamento General de Protección de Datos (RGPD).`,
        ],
      },
      {
        heading: "2. Datos recopilados",
        list: "labelled",
        paragraphs: [
          "Datos de cuenta vía Google OAuth: nombre, dirección de email, foto de perfil",
          "Datos de cuenta por email: nombre, dirección de email, contraseña — la contraseña nunca se guarda en texto plano, solo como un hash bcrypt que ni siquiera Quizmify puede revertir",
          "Perfil: foto de perfil que subís (alojada en Supabase y visible para cualquiera que tenga su enlace), resultado del test «¿Qué animal eres?»",
          "Datos de uso: temas de quiz, respuestas, puntajes, puntos de experiencia (XP), nivel, Neuronas, historial de partidas, preguntas hechas en el juego Akinator",
          "Amigos y mensajería: lista de amigos, solicitudes de amistad, bloqueos y mensajes intercambiados con tus amigos. Si denunciás un mensaje, se guarda una copia y se envía para moderación",
          "Datos técnicos: zona horaria (para enviar los recordatorios a una hora razonable) y momento de tu última actividad (para mostrarles a tus amigos si estás en línea)",
          "Medición de audiencia: página vista, sitio o campaña de origen, país, idioma, tipo de dispositivo, navegador y sistema, tiempo de uso de la página y si hubo o no interacción, así como algunos pasos alcanzados (partida sin cuenta empezada o terminada, registro, partida con cuenta, pago iniciado), asociados a un identificador técnico que cambia cada día (ver sección 6)",
          "Registro de errores: cuando falla una página o una función del Sitio, el tipo de error, dónde ocurrió y la fecha, sin dirección IP ni relación con tu cuenta, y tras eliminar automáticamente los datos personales detectados en el mensaje de error",
          "Minijuegos sin cuenta: un identificador de visitante aleatorio, sin relación con tu identidad, y tus resultados, que se vinculan a tu cuenta si te registrás después",
          "Formulario de contacto: nombre, dirección de email y mensaje, que se reenvían por email y no se guardan en nuestra base de datos",
          "Datos de pago: ID de cliente de Stripe e ID de sesión de pago y, para los packs de Neuronas, el pack comprado, su precio y la fecha — Quizmify nunca almacena tus datos bancarios, que son procesados directamente por Stripe",
          "Notificaciones push (solo si las activás en un dispositivo): la dirección de suscripción que entrega tu navegador y sus claves de cifrado — se eliminan cuando las desactivás desde la página Mi cuenta o eliminás tu cuenta, o automáticamente en cuanto el servicio de notificaciones indica que ya no son válidas (por ejemplo, si las desactivás en los ajustes del dispositivo)",
        ],
      },
      {
        heading: "3. Finalidades y bases legales",
        list: "plain",
        paragraphs: [
          "Prestación del servicio (autenticación, generación de quiz, seguimiento de progreso, amigos y mensajería) — ejecución del contrato (art. 6.1.b RGPD)",
          "Procesamiento del pago de la oferta Pro y de los packs de Neuronas, email de confirmación de compra y avisos de fin del acceso Pro — ejecución del contrato (art. 6.1.b RGPD)",
          "Seguridad, detección y corrección de errores, prevención de abusos y gestión de denuncias de mensajes — interés legítimo (art. 6.1.f RGPD)",
          "Envío de recordatorios y resúmenes por email (racha, Desafío Diario, resumen semanal, regreso tras una ausencia, Neuronas, retos que te mandan tus amigos, resultados de los retos que creaste, mensajes sin leer de tus amigos — quién te escribió, nunca el contenido) — interés legítimo (art. 6.1.f RGPD) en informarte de tu progreso; podés desactivar cada tipo de recordatorio en cualquier momento desde la página Mi cuenta",
          "Envío de recordatorios, avisos de mensajes nuevos (con el comienzo del mensaje), retos de tus amigos y resultados de tus retos por notificación push — consentimiento (art. 6.1.a RGPD), que podés retirar en cualquier momento desde la página Mi cuenta o los ajustes de tu dispositivo",
          "Medición de la audiencia y del rendimiento del Sitio, en forma de estadísticas agregadas (ver sección 6) — interés legítimo (art. 6.1.f RGPD) en mejorar el servicio",
          "Seguimiento, por parte del editor, del uso de los juegos y de las cuentas (fecha de alta, última actividad, número de partidas, plan), incluido un aviso al editor cuando alguien se registra o paga (nombre e inicial) — interés legítimo (art. 6.1.f RGPD) en entender cómo se usa el servicio y mejorarlo",
          "Visualización de la actividad reciente de la comunidad en la página de inicio (ver sección 4) — interés legítimo (art. 6.1.f RGPD) en dar vida a la comunidad de jugadores; podés oponerte en cualquier momento desactivando la opción desde la página Mi cuenta",
        ],
      },
      {
        heading: "4. Actividad visible en la página de inicio y retos compartidos",
        paragraphs: [
          "La página de inicio, accesible a cualquier visitante, muestra un listado de las partidas terminadas recientemente en Quizmify (aproximadamente los últimos 3 días). De cada partida solo aparecen tu nombre seguido de la inicial de tu apellido (por ejemplo «Marie D.»), el tema del quiz o el nombre del juego, y el momento aproximado en que se jugó. Tu nombre completo, tu dirección de email y tu foto de perfil nunca se muestran ahí.",
          "Esta opción está activada por defecto. Podés desactivarla en cualquier momento desde la página Mi cuenta («Aparecer en la actividad de la comunidad»): tus partidas dejan de aparecer en ese listado en un minuto como máximo.",
          "Retos: si compartís un quiz terminado, o una partida de «¿Quién es el pintor?», con «Desafiá a un amigo», cualquier persona que tenga el enlace ve tu nombre seguido de la inicial de tu apellido, el tema, las preguntas y tu puntuación, también en la vista previa del enlace que muestran las apps de mensajería y las redes sociales. Solo vos ves quién aceptó el reto: la puntuación y, si jugó con su cuenta, el nombre y la inicial del apellido. Quien juega sin cuenta puede escribir, si quiere, un nombre o apodo: solo lo ves vos, y se borra cuando dejás de compartir el reto o eliminás tu cuenta. Cuando alguien termina tu reto, una notificación o un email te dice ese nombre y su puntuación; un mensaje ya enviado no se borra. También podés mandar un reto directamente a tus amigos de Quizmify: guardamos a quién invitaste, y tu amigo recibe una notificación o un email con tu nombre y la inicial de tu apellido, el tema y tu puntuación. La invitación se borra si dejás de compartir el reto, si dejan de ser amigos o si uno de los dos elimina su cuenta. Podés dejar de compartirlo cuando quieras desde la página del reto, y el enlace deja de funcionar. Una vista previa ya enviada puede seguir visible en la app donde la compartiste.",
        ],
      },
      {
        heading: "5. Destinatarios de los datos",
        paragraphs: [
          "Tus datos pueden compartirse con los siguientes proveedores, en la estricta medida necesaria para el funcionamiento del servicio: Google (autenticación OAuth), OpenAI (generación de preguntas de quiz, respuestas del juego Akinator e imágenes a partir de los temas y preguntas que ingresás), Stripe (procesamiento de pagos), Supabase (alojamiento de la base de datos y de las fotos de perfil), Vercel (alojamiento de la aplicación y estadísticas de audiencia), Resend (envío de emails). Si activás las notificaciones push, su contenido pasa, cifrado, por el servicio de notificaciones de tu navegador o dispositivo (Apple, Google, Microsoft o Mozilla).",
          "Estos proveedores están ubicados fuera de la Unión Europea (Estados Unidos). Las transferencias de datos están reguladas por Cláusulas Contractuales Tipo o un mecanismo de certificación equivalente (Data Privacy Framework).",
        ],
      },
      {
        heading: "6. Cookies y almacenamiento local",
        paragraphs: [
          "El Sitio solo utiliza cookies necesarias para su funcionamiento: la sesión de autenticación (gestionada por NextAuth), el idioma elegido (1 año), el identificador de visitante de los minijuegos sin cuenta (30 días) y, si llegás por un enlace de invitación, el código de referido (24 horas).",
          "El Sitio también guarda en el almacenamiento local de tu navegador algunas preferencias técnicas: el tema claro u oscuro, el momento de tu última actividad (para el cierre de sesión automático por inactividad) y qué avisos cerraste. En el modo fiesta guarda también tus respuestas de la partida en curso, para retomarla si la página se recarga, y si activaste o silenciaste el sonido.",
          "La medición de audiencia y rendimiento funciona sin cookies, mediante Vercel Web Analytics y Speed Insights y una herramienta propia de Quizmify, cuyos datos se guardan en nuestra base de datos y solo sirven para elaborar estadísticas de tráfico. No se utilizan cookies publicitarias ni rastreadores con fines publicitarios.",
          "Para contar visitantes, nuestra herramienta calcula un identificador técnico a partir de tu dirección IP, tu navegador y la fecha del día, con una clave secreta. Ese identificador cambia cada día, por lo que no permite seguirte de un día a otro. Esta herramienta no guarda tu dirección IP, y estos datos no se vinculan a tu cuenta. La hora de los pasos alcanzados (como un registro) se redondea a la hora en punto.",
          "Podés oponerte a esta medición en cualquier momento con el interruptor que está al final de esta página. Tu elección se guarda en el almacenamiento local de tu navegador, y se borra lo ya registrado ese día para tu navegador. También se respetan las señales «Do Not Track» y «Global Privacy Control» de tu navegador. Este interruptor se aplica a nuestra herramienta, no a Vercel Web Analytics.",
        ],
      },
      {
        heading: "7. Período de conservación",
        paragraphs: [
          `Tus datos se conservan mientras tu cuenta esté activa. Podés solicitar su eliminación en cualquier momento desde la página Mi cuenta o escribiendo a ${PUBLIC_CONTACT_EMAIL}.`,
          "Los datos de nuestra herramienta de medición de audiencia se eliminan a los 25 meses, y el registro de errores a los 90 días.",
          "Si pedís cambiar tu contraseña, la fecha del pedido y una huella del enlace enviado (nunca el enlace en sí) se conservan 7 días.",
        ],
      },
      {
        heading: "8. Tus derechos",
        paragraphs: [
          `Conforme al RGPD, tenés derecho de acceso, rectificación, supresión, limitación, portabilidad y oposición sobre tus datos. Podés ejercer estos derechos escribiendo a ${PUBLIC_CONTACT_EMAIL}. También tenés derecho a presentar una reclamación ante la autoridad francesa de protección de datos (CNIL) — www.cnil.fr.`,
        ],
      },
      {
        heading: "9. Menores",
        paragraphs: [
          "El Sitio no está destinado a personas menores de 15 años sin la autorización de un titular de la patria potestad.",
        ],
      },
    ],
  },
};
