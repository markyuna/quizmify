import type { Locale } from "@/i18n/locales";
import type { LegalContent } from "@/components/LegalPage";
import { PUBLIC_CONTACT_EMAIL } from "./publisher";

export const cguCgvContent: Record<Locale, LegalContent> = {
  fr: {
    title: "Conditions générales d'utilisation et de vente",
    updated: "Dernière mise à jour : 27 décembre 2026",
    sections: [
      {
        heading: "1. Objet",
        paragraphs: [
          "Les présentes conditions générales d'utilisation et de vente (« CGU/CGV ») régissent l'accès et l'utilisation du service Quizmify, édité par Marcos Suarez Romero, entrepreneur individuel (SIRET 897 513 065 00010), ainsi que la vente de l'offre payante Pro. Elles s'appliquent à tout utilisateur du Site.",
        ],
      },
      {
        heading: "2. Description du service",
        paragraphs: [
          "Quizmify permet à un utilisateur connecté via Google de générer des quiz à choix multiples sur un thème de son choix, à l'aide d'un modèle d'intelligence artificielle. Les questions sont générées automatiquement et peuvent contenir des erreurs ; Quizmify ne garantit pas leur exactitude.",
        ],
      },
      {
        heading: "3. Offres et prix",
        paragraphs: [
          "L'offre Free est gratuite et permet de jouer sans limite jusqu'au niveau 2 de progression. L'offre Pro est un paiement unique de 5,99 €, sans abonnement ni reconduction, donnant accès à une progression de niveau illimitée.",
        ],
      },
      {
        heading: "4. Paiement",
        paragraphs: [
          "Le paiement de l'offre Pro est traité par Stripe. Quizmify ne collecte ni ne stocke aucune donnée de carte bancaire. Le compte est activé automatiquement dès confirmation du paiement par Stripe.",
        ],
      },
      {
        heading: "5. Droit de rétractation",
        paragraphs: [
          "Conformément à l'article L221-28, 13° du Code de la consommation, le droit de rétractation de 14 jours ne s'applique pas à la fourniture d'un contenu numérique non fourni sur un support matériel dont l'exécution a commencé après accord préalable exprès du consommateur et renoncement exprès à son droit de rétractation. En cochant la case de confirmation avant de procéder au paiement, l'utilisateur reconnaît que l'accès au service Pro est immédiat et renonce expressément à son droit de rétractation.",
        ],
      },
      {
        heading: "6. Politique de remboursement",
        paragraphs: [
          `Indépendamment de la renonciation ci-dessus, Quizmify offre à titre commercial une garantie de remboursement de 7 jours à compter de l'achat. Pour en bénéficier, contactez ${PUBLIC_CONTACT_EMAIL} en indiquant l'email associé à votre compte.`,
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
          "L'utilisateur peut supprimer son compte à tout moment depuis la page Mon compte. Cette action est définitive et entraîne la suppression de l'ensemble de ses données (parties, réponses, progression). Le statut Pro déjà acquis n'ouvre pas droit à remboursement au-delà du délai mentionné à l'article 6.",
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
          "These Terms of Use & Sale (\"Terms\") govern access to and use of the Quizmify service, published by Marcos Suarez Romero, sole trader (SIRET 897 513 065 00010), as well as the sale of the paid Pro plan. They apply to all users of the Site.",
        ],
      },
      {
        heading: "2. Service description",
        paragraphs: [
          "Quizmify allows a user signed in with Google to generate multiple-choice quizzes on a topic of their choice, using an AI model. Questions are generated automatically and may contain errors; Quizmify does not guarantee their accuracy.",
        ],
      },
      {
        heading: "3. Plans and pricing",
        paragraphs: [
          "The Free plan is free and allows unlimited play up to level 2 progression. The Pro plan is a one-time payment of €5.99, with no subscription or renewal, granting access to unlimited level progression.",
        ],
      },
      {
        heading: "4. Payment",
        paragraphs: [
          "Payment for the Pro plan is processed by Stripe. Quizmify does not collect or store any card data. The account is activated automatically once payment is confirmed by Stripe.",
        ],
      },
      {
        heading: "5. Right of withdrawal",
        paragraphs: [
          "Under Article L221-28, 13° of the French Consumer Code, the 14-day right of withdrawal does not apply to digital content not supplied on a physical medium whose performance has begun after the consumer's prior express agreement and express waiver of their right of withdrawal. By checking the confirmation box before proceeding to payment, the user acknowledges that access to the Pro service is immediate and expressly waives their right of withdrawal.",
        ],
      },
      {
        heading: "6. Refund policy",
        paragraphs: [
          `Regardless of the waiver above, Quizmify offers a voluntary 7-day money-back guarantee from the date of purchase. To use it, contact ${PUBLIC_CONTACT_EMAIL} with the email associated with your account.`,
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
          "The user may delete their account at any time from the My Account page. This action is permanent and results in the deletion of all their data (games, answers, progress). Pro status already acquired does not entitle the user to a refund beyond the period mentioned in Section 6.",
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
          "Los presentes Términos de uso y venta («Términos») regulan el acceso y uso del servicio Quizmify, publicado por Marcos Suarez Romero, autónomo (SIRET 897 513 065 00010), así como la venta de la oferta paga Pro. Se aplican a todos los usuarios del Sitio.",
        ],
      },
      {
        heading: "2. Descripción del servicio",
        paragraphs: [
          "Quizmify permite a un usuario conectado con Google generar quizzes de opción múltiple sobre un tema de su elección, mediante un modelo de inteligencia artificial. Las preguntas se generan automáticamente y pueden contener errores; Quizmify no garantiza su exactitud.",
        ],
      },
      {
        heading: "3. Planes y precios",
        paragraphs: [
          "El plan Free es gratuito y permite jugar sin límite hasta el nivel 2 de progresión. El plan Pro es un pago único de 5,99 €, sin suscripción ni renovación, que otorga acceso a progresión de nivel ilimitada.",
        ],
      },
      {
        heading: "4. Pago",
        paragraphs: [
          "El pago del plan Pro es procesado por Stripe. Quizmify no recopila ni almacena datos de tarjetas bancarias. La cuenta se activa automáticamente al confirmarse el pago por parte de Stripe.",
        ],
      },
      {
        heading: "5. Derecho de retractación",
        paragraphs: [
          "Conforme al artículo L221-28, 13° del Código de Consumo francés, el derecho de retractación de 14 días no se aplica al suministro de contenido digital no proporcionado en un soporte material cuya ejecución haya comenzado tras el acuerdo previo expreso del consumidor y su renuncia expresa a dicho derecho. Al marcar la casilla de confirmación antes de proceder al pago, el usuario reconoce que el acceso al servicio Pro es inmediato y renuncia expresamente a su derecho de retractación.",
        ],
      },
      {
        heading: "6. Política de reembolso",
        paragraphs: [
          `Independientemente de la renuncia anterior, Quizmify ofrece de forma voluntaria una garantía de reembolso de 7 días desde la compra. Para utilizarla, contactá a ${PUBLIC_CONTACT_EMAIL} indicando el email asociado a tu cuenta.`,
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
          "El usuario puede eliminar su cuenta en cualquier momento desde la página Mi cuenta. Esta acción es definitiva y provoca la eliminación de todos sus datos (partidas, respuestas, progreso). El estado Pro ya adquirido no da derecho a reembolso más allá del plazo mencionado en la sección 6.",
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
