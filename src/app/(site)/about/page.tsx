import type { Metadata } from "next";
import { BackLink } from "@/components/molecules/back-link";
import { PROSE_CONTAINER } from "@/lib/layout";

export const metadata: Metadata = {
  title: "À propos — Kineo",
  description:
    "Ce que Kineo construit : la mise en relation des cabinets et des remplaçants.",
};

/** The story behind the platform, until the full about page is written. */
export default function AboutPage() {
  return (
    <div className={PROSE_CONTAINER}>
      <BackLink href="/">Accueil</BackLink>

      <h1 className="mt-6 text-display-sm sm:text-headline">
        À propos de Kineo
      </h1>

      <div className="mt-8 flex flex-col gap-4 text-sm leading-7 text-foreground/85">
        <p>
          Kineo met en relation les cabinets médicaux qui cherchent un
          remplaçant et les professionnels de santé disponibles pour un
          remplacement, sans intermédiaire : le cabinet publie son annonce, le
          remplaçant postule, ils échangent directement.
        </p>
        <p>
          La plateforme est en cours de bêta. Nous la construisons à partir des
          retours des premiers cabinets et remplaçants qui l'utilisent, et ce
          document précisera son organisation à mesure qu'elle s'ouvre.
        </p>
        <p>
          Kineo est conçue pour les professionnels de santé français : annonces
          en français, RPPS à l'inscription, données de santé traitées avec les
          précautions qu'exige leur nature.
        </p>
      </div>
    </div>
  );
}
