import type { Locale } from "@/i18n/locales";

/** Texts of the alerts and weekly report sent to the admins (see emailStrings). */
export const adminStrings: Record<
  Locale,
  {
    open: string;
    serverError: string;
    browserError: string;
    signup: { title: string; body: (name: string | null) => string };
    payment: { title: string; body: (name: string | null) => string };
    packReturn: { title: string; body: (name: string | null, neurons: number, price: string, sent: boolean) => string };
    weekly: {
      subject: (from: string, to: string) => string;
      heading: string;
      compared: string;
      visitors: string;
      guestStart: string;
      guestFinish: string;
      signups: string;
      games: string;
      checkout: string;
      errors: string;
      sources: string;
      direct: string;
      noSources: string;
      topGames: string;
      noGames: string;
      noComparison: string;
      trafficSince: (date: string) => string;
      cta: string;
    };
  }
> = {
  es: {
    open: "Abrir el panel",
    serverError: "Error nuevo en Quizmify",
    browserError: "Error nuevo en el navegador de un visitante",
    signup: { title: "Cuenta nueva", body: (name) => `${name ?? "Alguien"} se registró en Quizmify.` },
    payment: { title: "Pago de Pro", body: (name) => `${name ?? "Alguien"} pagó Quizmify Pro.` },
    packReturn: {
      title: "Pack devuelto",
      body: (name, neurons, price, sent) =>
        `${name ?? "Alguien"} devolvió ${neurons} Neuronas (${price}). ${sent ? "Reembolso enviado." : "Haz el reembolso a mano en Stripe."}`,
    },
    weekly: {
      subject: (from, to) => `Tu semana en Quizmify: ${from} – ${to}`,
      heading: "Resumen de la semana",
      compared: "Entre paréntesis, la semana anterior.",
      visitors: "Visitantes",
      guestStart: "Empezaron una partida sin cuenta",
      guestFinish: "La terminaron",
      signups: "Cuentas nuevas",
      games: "Partidas",
      checkout: "Iniciaron un pago de Pro",
      errors: "Errores",
      sources: "De dónde llegaron",
      direct: "Directo",
      noSources: "No hubo visitas.",
      topGames: "Lo más jugado",
      noGames: "No hubo partidas.",
      noComparison: "sin datos",
      trafficSince: (date) => `Las visitas se miden desde el ${date}.`,
      cta: "Abrir el panel",
    },
  },
  fr: {
    open: "Ouvrir le tableau de bord",
    serverError: "Nouvelle erreur sur Quizmify",
    browserError: "Nouvelle erreur dans le navigateur d'un visiteur",
    signup: { title: "Nouveau compte", body: (name) => `${name ?? "Quelqu'un"} s'est inscrit sur Quizmify.` },
    payment: { title: "Paiement Pro", body: (name) => `${name ?? "Quelqu'un"} a payé Quizmify Pro.` },
    packReturn: {
      title: "Pack retourné",
      body: (name, neurons, price, sent) =>
        `${name ?? "Quelqu'un"} a rendu ${neurons} Neurones (${price}). ${sent ? "Remboursement envoyé." : "Remboursez à la main dans Stripe."}`,
    },
    weekly: {
      subject: (from, to) => `Votre semaine sur Quizmify : ${from} – ${to}`,
      heading: "Résumé de la semaine",
      compared: "Entre parenthèses, la semaine précédente.",
      visitors: "Visiteurs",
      guestStart: "Ont commencé une partie sans compte",
      guestFinish: "L'ont terminée",
      signups: "Nouveaux comptes",
      games: "Parties",
      checkout: "Ont lancé un paiement Pro",
      errors: "Erreurs",
      sources: "D'où ils viennent",
      direct: "Direct",
      noSources: "Aucune visite.",
      topGames: "Les plus joués",
      noGames: "Aucune partie.",
      noComparison: "pas de données",
      trafficSince: (date) => `Les visites sont mesurées depuis le ${date}.`,
      cta: "Ouvrir le tableau de bord",
    },
  },
  en: {
    open: "Open the dashboard",
    serverError: "New error on Quizmify",
    browserError: "New error in a visitor's browser",
    signup: { title: "New account", body: (name) => `${name ?? "Someone"} signed up for Quizmify.` },
    payment: { title: "Pro payment", body: (name) => `${name ?? "Someone"} paid for Quizmify Pro.` },
    packReturn: {
      title: "Pack returned",
      body: (name, neurons, price, sent) =>
        `${name ?? "Someone"} returned ${neurons} Neurons (${price}). ${sent ? "Refund sent." : "Refund it by hand in Stripe."}`,
    },
    weekly: {
      subject: (from, to) => `Your week on Quizmify: ${from} – ${to}`,
      heading: "Your week in numbers",
      compared: "The previous week is in brackets.",
      visitors: "Visitors",
      guestStart: "Started a game without an account",
      guestFinish: "Finished it",
      signups: "New accounts",
      games: "Games",
      checkout: "Started a Pro payment",
      errors: "Errors",
      sources: "Where they came from",
      direct: "Direct",
      noSources: "No visits.",
      topGames: "Most played",
      noGames: "No games.",
      noComparison: "no data",
      trafficSince: (date) => `Visits have been measured since ${date}.`,
      cta: "Open the dashboard",
    },
  },
};
