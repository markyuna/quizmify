import type { Locale } from "@/i18n/locales";
import type { LegalContent } from "@/components/LegalPage";
import { NEURON_PACK_REFUND_DAYS, NEURON_PACKAGES, NEURON_PACKAGE_KEYS } from "@/lib/neurons/shop";
import { formatPrice } from "@/lib/proPrice";
import { PUZZLE_DU_JOUR_DAILY_LIMIT } from "@/lib/puzzleDuJour";
import { STREAK_PROTECTIONS_PER_MONTH } from "@/lib/streak";
import { FREE_LEVEL_CAP } from "@/lib/stripe";
import { PUBLIC_CONTACT_EMAIL, PUBLIC_CONTACT_PHONE } from "./publisher";

/** "100 Neurones pour 0,99 €, 250 Neurones pour…": the very prices the shop charges. */
function packList(locale: Locale, describe: (neurons: number, price: string) => string): string {
  const packs = NEURON_PACKAGE_KEYS.map((key) => {
    const { neurons, amountCents } = NEURON_PACKAGES[key];
    return describe(neurons, formatPrice({ amountCents, currency: "EUR" }, locale));
  });
  return new Intl.ListFormat(locale).format(packs);
}

export const cguCgvContent: Record<Locale, LegalContent> = {
  fr: {
    title: "Conditions générales d'utilisation et de vente",
    updated: "Dernière mise à jour : 27 décembre 2026",
    sections: [
      {
        heading: "1. Objet",
        paragraphs: [
          `Les présentes conditions générales d'utilisation et de vente (« CGU/CGV ») régissent l'accès et l'utilisation du service Quizmify, édité par Marcos Suarez Romero, entrepreneur individuel (SIRET 897 513 065 00010, 2 Rue Pierre Curie, 94270 Le Kremlin-Bicêtre, France, ${PUBLIC_CONTACT_EMAIL}, ${PUBLIC_CONTACT_PHONE}), ainsi que la vente de l'offre payante Pro et des packs de Neurones. Elles s'appliquent à tout utilisateur du Site.`,
        ],
      },
      {
        heading: "2. Description du service",
        paragraphs: [
          "Quizmify permet à un utilisateur connecté, avec Google ou avec une adresse email et un mot de passe, de générer des quiz à choix multiples sur un thème de son choix, à l'aide d'un modèle d'intelligence artificielle. Les questions sont générées automatiquement et peuvent contenir des erreurs ; Quizmify ne garantit pas leur exactitude.",
          "Le Site propose aussi d'autres jeux, dont certains sont accessibles sans compte. Plusieurs coûtent des Neurones, la monnaie virtuelle du Site, que l'utilisateur gagne en jouant ou peut acheter.",
        ],
      },
      {
        heading: "3. Offres et prix",
        paragraphs: [
          `L'offre Free est gratuite et permet de jouer sans limite jusqu'au niveau ${FREE_LEVEL_CAP} de progression.`,
          `L'offre Pro est un paiement unique de 5,99 €, sans abonnement ni reconduction. Elle donne accès à une progression de niveau illimitée, à une partie gratuite par jour dans chaque jeu qui coûte des Neurones, à la création de puzzles du jour (${PUZZLE_DU_JOUR_DAILY_LIMIT} par jour au maximum), au mode puzzle dans les quiz, aux quiz et certificats en PDF, à la protection de la série (${STREAK_PROTECTIONS_PER_MONTH} fois par mois au maximum) et aux aspects d'avatar exclusifs. Un accès Pro temporaire peut aussi être offert, par exemple grâce au parrainage.`,
          `Les packs de Neurones sont des achats ponctuels : ${packList("fr", (n, price) => `${n} Neurones pour ${price}`)}. Les Neurones ne servent qu'à jouer sur Quizmify : ils ne peuvent être ni échangés contre de l'argent, ni transférés à un autre compte.`,
          "Les prix indiqués sont les montants totaux à payer.",
        ],
      },
      {
        heading: "4. Paiement",
        paragraphs: [
          "Le paiement de l'offre Pro et des packs de Neurones est traité par Stripe. Quizmify ne collecte ni ne stocke aucune donnée de carte bancaire. Dès confirmation du paiement par Stripe, l'offre Pro est activée ou les Neurones sont ajoutés au compte automatiquement, et un email récapitule l'achat.",
        ],
      },
      {
        heading: "5. Droit de rétractation",
        paragraphs: [
          "Offre Pro : conformément à l'article L221-28, 13° du Code de la consommation, le droit de rétractation de 14 jours ne s'applique pas à la fourniture d'un contenu numérique non fourni sur un support matériel dont l'exécution a commencé après accord préalable exprès du consommateur et renoncement exprès à son droit de rétractation. En cochant la case de confirmation avant de procéder au paiement, l'utilisateur reconnaît que l'accès au service Pro est immédiat et renonce expressément à son droit de rétractation.",
          `Packs de Neurones : l'utilisateur dispose de ${NEURON_PACK_REFUND_DAYS} jours à compter de l'achat pour se rétracter, sans avoir à donner de motif, tant qu'aucun Neurone du pack n'a été dépensé. Les Neurones qu'il possédait avant l'achat sont considérés comme dépensés en premier. En cochant la case de confirmation avant le paiement, il demande à recevoir ses Neurones immédiatement et reconnaît perdre son droit de rétractation dès qu'il en dépense.`,
          `Pour se rétracter, le plus simple est le bouton « Me rétracter de cet achat » dans l'historique des Neurones : le remboursement est lancé et les Neurones du pack sont retirés aussitôt. Il est aussi possible de répondre à l'email de confirmation de l'achat ou d'écrire à ${PUBLIC_CONTACT_EMAIL}, par exemple avec ce modèle : « Je vous notifie ma rétractation du contrat portant sur le pack de [nombre] Neurones, acheté le [date]. Nom : [nom]. Email du compte : [email]. Date : [date]. »`,
        ],
      },
      {
        heading: "6. Politique de remboursement",
        paragraphs: [
          `Offre Pro : indépendamment de la renonciation ci-dessus, Quizmify offre à titre commercial une garantie de remboursement de 7 jours à compter de l'achat. Pour en bénéficier, contactez ${PUBLIC_CONTACT_EMAIL} en indiquant l'email associé à votre compte.`,
          "Packs de Neurones : en dehors du cas prévu à la section 5, ils ne sont pas remboursables.",
          "Le remboursement est effectué par le même moyen de paiement que l'achat, au plus tard 14 jours après la demande. L'accès Pro ou les Neurones correspondants sont alors retirés du compte.",
          "Cette section ne limite pas les garanties légales dont bénéficie le consommateur.",
        ],
      },
      {
        heading: "7. Responsabilité",
        paragraphs: [
          "Le service est fourni « en l'état ». Quizmify ne saurait être tenu responsable des erreurs contenues dans les questions générées par intelligence artificielle, ni des interruptions temporaires du service liées à ses prestataires techniques (Vercel, Supabase, OpenAI, Stripe, Google).",
        ],
      },
      {
        heading: "8. Résiliation",
        paragraphs: [
          "L'utilisateur peut supprimer son compte à tout moment depuis la page Mon compte. Cette action est définitive et entraîne la suppression de l'ensemble de ses données (parties, réponses, progression). Le statut Pro et les Neurones restants sont perdus, sans remboursement en dehors des cas prévus aux sections 5 et 6.",
        ],
      },
      {
        heading: "9. Droit applicable",
        paragraphs: [
          "Les présentes CGU/CGV sont soumises au droit français. En cas de litige, et à défaut de résolution amiable, les tribunaux français compétents seront seuls saisis.",
        ],
      },
    ],
  },
  en: {
    title: "Terms of Use & Sale",
    updated: "Last updated: December 27, 2026",
    sections: [
      {
        heading: "1. Purpose",
        paragraphs: [
          `These Terms of Use & Sale ("Terms") govern access to and use of the Quizmify service, published by Marcos Suarez Romero, sole trader (SIRET 897 513 065 00010, 2 Rue Pierre Curie, 94270 Le Kremlin-Bicêtre, France, ${PUBLIC_CONTACT_EMAIL}, ${PUBLIC_CONTACT_PHONE}), as well as the sale of the paid Pro plan and of Neuron packs. They apply to all users of the Site.`,
        ],
      },
      {
        heading: "2. Service description",
        paragraphs: [
          "Quizmify allows a user signed in with Google, or with an email address and a password, to generate multiple-choice quizzes on a topic of their choice, using an AI model. Questions are generated automatically and may contain errors; Quizmify does not guarantee their accuracy.",
          "The Site also offers other games, some of them available without an account. Several cost Neurons, the Site's virtual currency, which the user earns by playing or can buy.",
        ],
      },
      {
        heading: "3. Plans and pricing",
        paragraphs: [
          `The Free plan is free and allows unlimited play up to level ${FREE_LEVEL_CAP} progression.`,
          `The Pro plan is a one-time payment of €5.99, with no subscription or renewal. It gives access to unlimited level progression, one free game a day in each game that costs Neurons, the creation of daily puzzles (${PUZZLE_DU_JOUR_DAILY_LIMIT} a day at most), puzzle mode in quizzes, quizzes and certificates as PDFs, streak protection (${STREAK_PROTECTIONS_PER_MONTH} times a month at most) and exclusive avatar looks. Temporary Pro access may also be offered, for example through referrals.`,
          `Neuron packs are one-time purchases: ${packList("en", (n, price) => `${n} Neurons for ${price}`)}. Neurons can only be used to play on Quizmify: they can be neither exchanged for money nor transferred to another account.`,
          "The prices shown are the total amounts to pay.",
        ],
      },
      {
        heading: "4. Payment",
        paragraphs: [
          "Payment for the Pro plan and for Neuron packs is processed by Stripe. Quizmify does not collect or store any card data. Once Stripe confirms the payment, the Pro plan is activated or the Neurons are added to the account automatically, and an email sums up the purchase.",
        ],
      },
      {
        heading: "5. Right of withdrawal",
        paragraphs: [
          "Pro plan: under Article L221-28, 13° of the French Consumer Code, the 14-day right of withdrawal does not apply to digital content not supplied on a physical medium whose performance has begun after the consumer's prior express agreement and express waiver of their right of withdrawal. By checking the confirmation box before proceeding to payment, the user acknowledges that access to the Pro service is immediate and expressly waives their right of withdrawal.",
          `Neuron packs: the user has ${NEURON_PACK_REFUND_DAYS} days from the purchase to withdraw, without giving any reason, as long as none of the pack's Neurons has been spent. Neurons owned before the purchase count as spent first. By checking the confirmation box before payment, the user asks to receive their Neurons immediately and acknowledges losing their right of withdrawal as soon as they spend any of them.`,
          `To withdraw, the simplest way is the “Withdraw from this purchase” button in the Neuron history: the refund is started and the pack's Neurons are removed at once. You can also reply to the purchase confirmation email or write to ${PUBLIC_CONTACT_EMAIL}, for example with this template: “I hereby give notice that I withdraw from my contract for the pack of [number] Neurons, bought on [date]. Name: [name]. Account email: [email]. Date: [date].”`,
        ],
      },
      {
        heading: "6. Refund policy",
        paragraphs: [
          `Pro plan: regardless of the waiver above, Quizmify offers a voluntary 7-day money-back guarantee from the date of purchase. To use it, contact ${PUBLIC_CONTACT_EMAIL} with the email associated with your account.`,
          "Neuron packs: outside the case described in Section 5, they are non-refundable.",
          "Refunds are made to the payment method used for the purchase, no later than 14 days after the request. The Pro access or the Neurons concerned are then removed from the account.",
          "This section does not limit the consumer's statutory rights.",
        ],
      },
      {
        heading: "7. Liability",
        paragraphs: [
          "The service is provided \"as is.\" Quizmify cannot be held liable for errors in AI-generated questions, nor for temporary service interruptions caused by its technical providers (Vercel, Supabase, OpenAI, Stripe, Google).",
        ],
      },
      {
        heading: "8. Termination",
        paragraphs: [
          "The user may delete their account at any time from the My Account page. This action is permanent and results in the deletion of all their data (games, answers, progress). Pro status and any remaining Neurons are lost, with no refund outside the cases described in Sections 5 and 6.",
        ],
      },
      {
        heading: "9. Governing law",
        paragraphs: [
          "These Terms are governed by French law. In the event of a dispute, and failing an amicable resolution, the competent French courts shall have exclusive jurisdiction.",
        ],
      },
    ],
  },
  es: {
    title: "Términos de uso y venta",
    updated: "Última actualización: 27 de diciembre de 2026",
    sections: [
      {
        heading: "1. Objeto",
        paragraphs: [
          `Los presentes Términos de uso y venta («Términos») regulan el acceso y uso del servicio Quizmify, publicado por Marcos Suarez Romero, autónomo (SIRET 897 513 065 00010, 2 Rue Pierre Curie, 94270 Le Kremlin-Bicêtre, Francia, ${PUBLIC_CONTACT_EMAIL}, ${PUBLIC_CONTACT_PHONE}), así como la venta de la oferta paga Pro y de los packs de Neuronas. Se aplican a todos los usuarios del Sitio.`,
        ],
      },
      {
        heading: "2. Descripción del servicio",
        paragraphs: [
          "Quizmify permite a un usuario conectado, con Google o con un email y una contraseña, generar quizzes de opción múltiple sobre un tema de su elección, mediante un modelo de inteligencia artificial. Las preguntas se generan automáticamente y pueden contener errores; Quizmify no garantiza su exactitud.",
          "El Sitio ofrece también otros juegos, algunos de ellos accesibles sin cuenta. Varios cuestan Neuronas, la moneda virtual del Sitio, que el usuario gana jugando o puede comprar.",
        ],
      },
      {
        heading: "3. Planes y precios",
        paragraphs: [
          `El plan Free es gratuito y permite jugar sin límite hasta el nivel ${FREE_LEVEL_CAP} de progresión.`,
          `El plan Pro es un pago único de 5,99 €, sin suscripción ni renovación. Da acceso a una progresión de nivel ilimitada, a una partida gratis al día en cada juego que cuesta Neuronas, a la creación de puzzles del día (${PUZZLE_DU_JOUR_DAILY_LIMIT} por día como máximo), al modo rompecabezas en los quizzes, a los quizzes y certificados en PDF, a la protección de la racha (${STREAK_PROTECTIONS_PER_MONTH} veces por mes como máximo) y a los aspectos de avatar exclusivos. También puede ofrecerse un acceso Pro temporal, por ejemplo por invitar a amigos.`,
          `Los packs de Neuronas son compras puntuales: ${packList("es", (n, price) => `${n} Neuronas por ${price}`)}. Las Neuronas solo sirven para jugar en Quizmify: no pueden cambiarse por dinero ni transferirse a otra cuenta.`,
          "Los precios indicados son los importes totales a pagar.",
        ],
      },
      {
        heading: "4. Pago",
        paragraphs: [
          "El pago del plan Pro y de los packs de Neuronas es procesado por Stripe. Quizmify no recopila ni almacena datos de tarjetas bancarias. Cuando Stripe confirma el pago, el plan Pro se activa o las Neuronas se agregan a la cuenta automáticamente, y un email resume la compra.",
        ],
      },
      {
        heading: "5. Derecho de retractación",
        paragraphs: [
          "Plan Pro: conforme al artículo L221-28, 13° del Código de Consumo francés, el derecho de retractación de 14 días no se aplica al suministro de contenido digital no proporcionado en un soporte material cuya ejecución haya comenzado tras el acuerdo previo expreso del consumidor y su renuncia expresa a dicho derecho. Al marcar la casilla de confirmación antes de proceder al pago, el usuario reconoce que el acceso al servicio Pro es inmediato y renuncia expresamente a su derecho de retractación.",
          `Packs de Neuronas: el usuario dispone de ${NEURON_PACK_REFUND_DAYS} días desde la compra para retractarse, sin dar ningún motivo, mientras no se haya gastado ninguna Neurona del pack. Las Neuronas que tenía antes de la compra se consideran gastadas primero. Al marcar la casilla de confirmación antes del pago, pide recibir sus Neuronas de inmediato y reconoce que pierde su derecho de retractación en cuanto gasta alguna.`,
          `Para retractarse, lo más simple es el botón «Retractarme de esta compra» en el historial de Neuronas: se lanza el reembolso y las Neuronas del pack se quitan en el acto. También se puede responder al email de confirmación de la compra o escribir a ${PUBLIC_CONTACT_EMAIL}, por ejemplo con este modelo: «Les comunico que me retracto del contrato del pack de [número] Neuronas, comprado el [fecha]. Nombre: [nombre]. Email de la cuenta: [email]. Fecha: [fecha].»`,
        ],
      },
      {
        heading: "6. Política de reembolso",
        paragraphs: [
          `Plan Pro: independientemente de la renuncia anterior, Quizmify ofrece de forma voluntaria una garantía de reembolso de 7 días desde la compra. Para utilizarla, contactá a ${PUBLIC_CONTACT_EMAIL} indicando el email asociado a tu cuenta.`,
          "Packs de Neuronas: fuera del caso previsto en la sección 5, no son reembolsables.",
          "El reembolso se hace por el mismo medio de pago que la compra, a más tardar 14 días después de la solicitud. El acceso Pro o las Neuronas correspondientes se retiran entonces de la cuenta.",
          "Esta sección no limita las garantías legales del consumidor.",
        ],
      },
      {
        heading: "7. Responsabilidad",
        paragraphs: [
          "El servicio se ofrece «tal cual». Quizmify no podrá ser responsabilizado por errores en las preguntas generadas por inteligencia artificial, ni por interrupciones temporales del servicio relacionadas con sus proveedores técnicos (Vercel, Supabase, OpenAI, Stripe, Google).",
        ],
      },
      {
        heading: "8. Cancelación",
        paragraphs: [
          "El usuario puede eliminar su cuenta en cualquier momento desde la página Mi cuenta. Esta acción es definitiva y provoca la eliminación de todos sus datos (partidas, respuestas, progreso). El estado Pro y las Neuronas restantes se pierden, sin reembolso fuera de los casos previstos en las secciones 5 y 6.",
        ],
      },
      {
        heading: "9. Ley aplicable",
        paragraphs: [
          "Estos Términos se rigen por la ley francesa. En caso de disputa, y a falta de resolución amistosa, los tribunales franceses competentes tendrán jurisdicción exclusiva.",
        ],
      },
    ],
  },
};
