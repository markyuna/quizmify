import type { Locale } from "@/i18n/locales";
import type { LegalContent } from "@/components/LegalPage";

export const confidentialiteContent: Record<Locale, LegalContent> = {
  fr: {
    title: "Politique de confidentialité",
    updated: "Dernière mise à jour : 30 novembre 2026",
    sections: [
      {
        heading: "1. Responsable du traitement",
        paragraphs: [
          "Marcos Suarez Romero, entrepreneur individuel (SIRET 897 513 065 00010), 2 Rue Pierre Curie, 94270 Le Kremlin-Bicêtre, France — marcossuarezr88@gmail.com — est responsable du traitement des données personnelles collectées sur Quizmify au sens du Règlement Général sur la Protection des Données (RGPD).",
        ],
      },
      {
        heading: "2. Données collectées",
        paragraphs: [
          "Données de compte via Google OAuth : nom, adresse email, photo de profil",
          "Données de compte par email : nom, adresse email, mot de passe — le mot de passe n'est jamais stocké en clair, uniquement sous forme hachée (bcrypt), que Quizmify lui-même ne peut pas déchiffrer",
          "Profil : photo de profil que vous importez (hébergée chez Supabase et accessible à toute personne disposant de son lien), résultat du test « Quel animal es-tu ? »",
          "Données d'utilisation : thèmes de quiz, réponses, scores, points d'expérience (XP), niveau, Neurones, historique des parties, questions posées dans le jeu Akinator",
          "Amis et messagerie : liste d'amis, demandes d'amitié, blocages et messages échangés avec vos amis. Si vous signalez un message, une copie de ce message est conservée et transmise pour modération",
          "Données techniques : fuseau horaire (pour envoyer les rappels à une heure raisonnable) et date de votre dernière activité (pour indiquer à vos amis si vous êtes en ligne)",
          "Mini-jeux sans compte : un identifiant de visiteur aléatoire, sans lien avec votre identité, et vos résultats, rattachés à votre compte si vous vous inscrivez ensuite",
          "Formulaire de contact : nom, adresse email et message, transmis par email et non enregistrés dans notre base de données",
          "Données de paiement : identifiant client Stripe et identifiant de session de paiement — Quizmify ne stocke jamais vos coordonnées bancaires, qui sont traitées directement par Stripe",
          "Notifications push (uniquement si vous les activez sur un appareil) : l'adresse d'abonnement fournie par votre navigateur et ses clés de chiffrement — supprimées lorsque vous les désactivez depuis la page Mon compte ou supprimez votre compte, ou automatiquement dès que le service de notification indique qu'elles ne sont plus valides (par exemple si vous les désactivez dans les réglages de l'appareil)",
        ],
      },
      {
        heading: "3. Finalités et bases légales",
        paragraphs: [
          "Fourniture du service (authentification, génération de quiz, suivi de progression, amis et messagerie) — exécution du contrat (art. 6.1.b RGPD)",
          "Traitement du paiement de l'offre Pro et avis de fin d'accès Pro — exécution du contrat (art. 6.1.b RGPD)",
          "Sécurité, prévention des abus et traitement des signalements de messages — intérêt légitime (art. 6.1.f RGPD)",
          "Envoi de rappels et de résumés par email (série, défi du jour, résumé hebdomadaire, retour après une absence, Neurones, messages non lus de vos amis — qui vous a écrit, jamais le contenu) — intérêt légitime (art. 6.1.f RGPD) à vous informer de votre progression ; vous pouvez désactiver chaque type de rappel à tout moment depuis la page Mon compte",
          "Envoi des rappels et des alertes de nouveaux messages (avec le début du message) par notification push — consentement (art. 6.1.a RGPD), retirable à tout moment depuis la page Mon compte ou les réglages de votre appareil",
          "Mesure d'audience et de performance du Site, sous forme de statistiques agrégées (voir section 6) — intérêt légitime (art. 6.1.f RGPD) à améliorer le service",
          "Affichage de l'activité récente de la communauté sur la page d'accueil (voir section 4) — intérêt légitime (art. 6.1.f RGPD) à faire vivre la communauté des joueurs ; vous pouvez vous y opposer à tout moment en désactivant l'option depuis la page Mon compte",
        ],
      },
      {
        heading: "4. Activité visible sur la page d'accueil",
        paragraphs: [
          "La page d'accueil, accessible à tous les visiteurs, affiche un fil des parties terminées récemment sur Quizmify (environ les 3 derniers jours). Pour chaque partie, seuls apparaissent votre prénom suivi de l'initiale de votre nom (par exemple « Marie D. »), le thème du quiz ou le nom du jeu, et le moment approximatif où elle a été jouée. Votre nom complet, votre adresse email et votre photo de profil n'y sont jamais affichés.",
          "Cette option est activée par défaut. Vous pouvez la désactiver à tout moment depuis la page Mon compte (« Apparaître dans l'activité de la communauté ») : vos parties cessent alors d'apparaître dans ce fil, au plus tard dans la minute qui suit.",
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
          "Le Site enregistre également dans le stockage local de votre navigateur quelques préférences techniques : le thème clair ou sombre, l'heure de votre dernière activité (pour la déconnexion automatique après inactivité) et la fermeture de certains bandeaux.",
          "La mesure d'audience et de performance (Vercel Web Analytics et Speed Insights) fonctionne sans cookie et ne produit que des statistiques agrégées (pages consultées, temps de chargement), sans profil individuel. Aucun cookie publicitaire ni traceur à des fins publicitaires n'est déposé.",
        ],
      },
      {
        heading: "7. Durée de conservation",
        paragraphs: [
          "Vos données sont conservées tant que votre compte est actif. Vous pouvez demander leur suppression à tout moment depuis la page Mon compte ou en écrivant à marcossuarezr88@gmail.com.",
        ],
      },
      {
        heading: "8. Vos droits",
        paragraphs: [
          "Conformément au RGPD, vous disposez d'un droit d'accès, de rectification, d'effacement, de limitation, de portabilité et d'opposition sur vos données. Vous pouvez exercer ces droits en écrivant à marcossuarezr88@gmail.com. Vous disposez également du droit d'introduire une réclamation auprès de la Commission Nationale de l'Informatique et des Libertés (CNIL) — www.cnil.fr.",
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
    updated: "Last updated: November 30, 2026",
    sections: [
      {
        heading: "1. Data controller",
        paragraphs: [
          "Marcos Suarez Romero, sole trader (SIRET 897 513 065 00010), 2 Rue Pierre Curie, 94270 Le Kremlin-Bicêtre, France — marcossuarezr88@gmail.com — is the controller of personal data collected on Quizmify under the General Data Protection Regulation (GDPR).",
        ],
      },
      {
        heading: "2. Data collected",
        paragraphs: [
          "Account data via Google OAuth: name, email address, profile picture",
          "Account data via email sign-up: name, email address, password — the password is never stored in plain text, only as a bcrypt hash that Quizmify itself cannot reverse",
          "Profile: a profile picture you upload (hosted by Supabase and viewable by anyone who has its link), your “Which animal are you?” test result",
          "Usage data: quiz topics, answers, scores, experience points (XP), level, Neurons, game history, questions asked in the Akinator game",
          "Friends and messaging: friends list, friend requests, blocks and messages exchanged with your friends. If you report a message, a copy of it is kept and passed on for moderation",
          "Technical data: time zone (to send reminders at a reasonable hour) and the time of your last activity (to show your friends whether you are online)",
          "Mini-games without an account: a random visitor ID, not linked to your identity, and your results, which are attached to your account if you sign up later",
          "Contact form: name, email address and message, forwarded by email and not stored in our database",
          "Payment data: Stripe customer ID and checkout session ID — Quizmify never stores your card details, which are processed directly by Stripe",
          "Push notifications (only if you turn them on for a device): the subscription address your browser provides and its encryption keys — deleted when you turn them off from the My Account page or delete your account, or automatically as soon as the notification service reports them as no longer valid (for example if you turn them off in your device settings)",
        ],
      },
      {
        heading: "3. Purposes and legal bases",
        paragraphs: [
          "Providing the service (authentication, quiz generation, progress tracking, friends and messaging) — performance of a contract (GDPR art. 6.1.b)",
          "Processing payment for the Pro plan and notices that Pro access is ending — performance of a contract (GDPR art. 6.1.b)",
          "Security, abuse prevention and handling of message reports — legitimate interest (GDPR art. 6.1.f)",
          "Sending reminders and summaries by email (streak, Daily Challenge, weekly summary, comeback after an absence, Neurons, unread messages from your friends — who wrote, never the content) — legitimate interest (GDPR art. 6.1.f) in keeping you informed of your progress; you can turn off each type of reminder at any time from the My Account page",
          "Sending reminders and new-message alerts (with the start of the message) as push notifications — consent (GDPR art. 6.1.a), which you can withdraw at any time from the My Account page or your device settings",
          "Measuring the Site's audience and performance as aggregated statistics (see section 6) — legitimate interest (GDPR art. 6.1.f) in improving the service",
          "Showing recent community activity on the homepage (see section 4) — legitimate interest (GDPR art. 6.1.f) in keeping the player community lively; you can object at any time by turning the option off from the My Account page",
        ],
      },
      {
        heading: "4. Activity shown on the homepage",
        paragraphs: [
          "The homepage, which any visitor can see, shows a feed of games recently finished on Quizmify (roughly the last 3 days). For each game, only your first name followed by your last initial (for example “Marie D.”), the quiz topic or game name, and approximately when it was played are shown. Your full name, email address and profile picture are never displayed there.",
          "This option is on by default. You can turn it off at any time from the My Account page (“Show me in the community activity”): your games then stop appearing in the feed within a minute at most.",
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
          "The Site also saves a few technical preferences in your browser's local storage: light or dark theme, the time of your last activity (for automatic sign-out after inactivity) and which banners you have closed.",
          "Audience and performance measurement (Vercel Web Analytics and Speed Insights) works without cookies and only produces aggregated statistics (pages viewed, loading times), with no individual profile. No advertising cookies or advertising trackers are used.",
        ],
      },
      {
        heading: "7. Retention period",
        paragraphs: [
          "Your data is kept as long as your account is active. You can request its deletion at any time from the My Account page or by writing to marcossuarezr88@gmail.com.",
        ],
      },
      {
        heading: "8. Your rights",
        paragraphs: [
          "Under the GDPR, you have the right to access, rectify, erase, restrict, port, and object to the processing of your data. You can exercise these rights by writing to marcossuarezr88@gmail.com. You also have the right to lodge a complaint with the French data protection authority (CNIL) — www.cnil.fr.",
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
    updated: "Última actualización: 30 de noviembre de 2026",
    sections: [
      {
        heading: "1. Responsable del tratamiento",
        paragraphs: [
          "Marcos Suarez Romero, autónomo (SIRET 897 513 065 00010), 2 Rue Pierre Curie, 94270 Le Kremlin-Bicêtre, Francia — marcossuarezr88@gmail.com — es responsable del tratamiento de los datos personales recopilados en Quizmify conforme al Reglamento General de Protección de Datos (RGPD).",
        ],
      },
      {
        heading: "2. Datos recopilados",
        paragraphs: [
          "Datos de cuenta vía Google OAuth: nombre, dirección de email, foto de perfil",
          "Datos de cuenta por email: nombre, dirección de email, contraseña — la contraseña nunca se guarda en texto plano, solo como un hash bcrypt que ni siquiera Quizmify puede revertir",
          "Perfil: foto de perfil que subís (alojada en Supabase y visible para cualquiera que tenga su enlace), resultado del test «¿Qué animal eres?»",
          "Datos de uso: temas de quiz, respuestas, puntajes, puntos de experiencia (XP), nivel, Neuronas, historial de partidas, preguntas hechas en el juego Akinator",
          "Amigos y mensajería: lista de amigos, solicitudes de amistad, bloqueos y mensajes intercambiados con tus amigos. Si denunciás un mensaje, se guarda una copia y se envía para moderación",
          "Datos técnicos: zona horaria (para enviar los recordatorios a una hora razonable) y momento de tu última actividad (para mostrarles a tus amigos si estás en línea)",
          "Minijuegos sin cuenta: un identificador de visitante aleatorio, sin relación con tu identidad, y tus resultados, que se vinculan a tu cuenta si te registrás después",
          "Formulario de contacto: nombre, dirección de email y mensaje, que se reenvían por email y no se guardan en nuestra base de datos",
          "Datos de pago: ID de cliente de Stripe e ID de sesión de pago — Quizmify nunca almacena tus datos bancarios, que son procesados directamente por Stripe",
          "Notificaciones push (solo si las activás en un dispositivo): la dirección de suscripción que entrega tu navegador y sus claves de cifrado — se eliminan cuando las desactivás desde la página Mi cuenta o eliminás tu cuenta, o automáticamente en cuanto el servicio de notificaciones indica que ya no son válidas (por ejemplo, si las desactivás en los ajustes del dispositivo)",
        ],
      },
      {
        heading: "3. Finalidades y bases legales",
        paragraphs: [
          "Prestación del servicio (autenticación, generación de quiz, seguimiento de progreso, amigos y mensajería) — ejecución del contrato (art. 6.1.b RGPD)",
          "Procesamiento del pago de la oferta Pro y avisos de fin del acceso Pro — ejecución del contrato (art. 6.1.b RGPD)",
          "Seguridad, prevención de abusos y gestión de denuncias de mensajes — interés legítimo (art. 6.1.f RGPD)",
          "Envío de recordatorios y resúmenes por email (racha, Desafío Diario, resumen semanal, regreso tras una ausencia, Neuronas, mensajes sin leer de tus amigos — quién te escribió, nunca el contenido) — interés legítimo (art. 6.1.f RGPD) en informarte de tu progreso; podés desactivar cada tipo de recordatorio en cualquier momento desde la página Mi cuenta",
          "Envío de recordatorios y avisos de mensajes nuevos (con el comienzo del mensaje) por notificación push — consentimiento (art. 6.1.a RGPD), que podés retirar en cualquier momento desde la página Mi cuenta o los ajustes de tu dispositivo",
          "Medición de la audiencia y del rendimiento del Sitio, en forma de estadísticas agregadas (ver sección 6) — interés legítimo (art. 6.1.f RGPD) en mejorar el servicio",
          "Visualización de la actividad reciente de la comunidad en la página de inicio (ver sección 4) — interés legítimo (art. 6.1.f RGPD) en dar vida a la comunidad de jugadores; podés oponerte en cualquier momento desactivando la opción desde la página Mi cuenta",
        ],
      },
      {
        heading: "4. Actividad visible en la página de inicio",
        paragraphs: [
          "La página de inicio, accesible a cualquier visitante, muestra un listado de las partidas terminadas recientemente en Quizmify (aproximadamente los últimos 3 días). De cada partida solo aparecen tu nombre seguido de la inicial de tu apellido (por ejemplo «Marie D.»), el tema del quiz o el nombre del juego, y el momento aproximado en que se jugó. Tu nombre completo, tu dirección de email y tu foto de perfil nunca se muestran ahí.",
          "Esta opción está activada por defecto. Podés desactivarla en cualquier momento desde la página Mi cuenta («Aparecer en la actividad de la comunidad»): tus partidas dejan de aparecer en ese listado en un minuto como máximo.",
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
          "El Sitio también guarda en el almacenamiento local de tu navegador algunas preferencias técnicas: el tema claro u oscuro, el momento de tu última actividad (para el cierre de sesión automático por inactividad) y qué avisos cerraste.",
          "La medición de audiencia y rendimiento (Vercel Web Analytics y Speed Insights) funciona sin cookies y solo genera estadísticas agregadas (páginas vistas, tiempos de carga), sin perfiles individuales. No se utilizan cookies publicitarias ni rastreadores con fines publicitarios.",
        ],
      },
      {
        heading: "7. Período de conservación",
        paragraphs: [
          "Tus datos se conservan mientras tu cuenta esté activa. Podés solicitar su eliminación en cualquier momento desde la página Mi cuenta o escribiendo a marcossuarezr88@gmail.com.",
        ],
      },
      {
        heading: "8. Tus derechos",
        paragraphs: [
          "Conforme al RGPD, tenés derecho de acceso, rectificación, supresión, limitación, portabilidad y oposición sobre tus datos. Podés ejercer estos derechos escribiendo a marcossuarezr88@gmail.com. También tenés derecho a presentar una reclamación ante la autoridad francesa de protección de datos (CNIL) — www.cnil.fr.",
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
