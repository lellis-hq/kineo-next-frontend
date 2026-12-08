import type { Metadata } from "next";
import { BackLink } from "@/components/molecules/back-link";
import { PROSE_CONTAINER } from "@/lib/layout";

export const metadata: Metadata = {
  title: "Tarifs — Kineo",
  description:
    "La tarification de Kineo, présentée avant l'ouverture de la plateforme.",
};

/** The pricing is still being decided; the page states that, honestly. */
export default function PricingPage() {
  return (
    <div className={PROSE_CONTAINER}>
      <BackLink href="/">Accueil</BackLink>

      <h1 className="mt-6 text-display-sm sm:text-headline">Tarifs</h1>

      <div className="mt-8 flex flex-col gap-4 text-sm leading-7 text-foreground/85">
        <p>
          La tarification de Kineo est en cours de définition. Cette page
          présentera le détail des formules pour les cabinets et pour les
          remplaçants avant l'ouverture de la plateforme.
        </p>
        <p>
          Pendant la bêta, l'effort porte sur la qualité du remplacement :
          publier une annonce, postuler, échanger — sans friction. Les décisions
          de tarification suivront, annoncées ici et aux comptes de la bêta
          avant toute application.
        </p>
      </div>
    </div>
  );
}
