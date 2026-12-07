import type { Metadata } from "next";
import { BackLink } from "@/components/molecules/back-link";
import { PROSE_CONTAINER } from "@/lib/layout";

export const metadata: Metadata = {
  title: "Contact — Kineo",
  description: "Joindre l'équipe Kineo pendant la bêta.",
};

/** The support channels are personal during the beta; the page says so. */
export default function ContactPage() {
  return (
    <div className={PROSE_CONTAINER}>
      <BackLink href="/">Accueil</BackLink>

      <h1 className="mt-6 text-display-sm sm:text-headline">Contact</h1>

      <div className="mt-8 flex flex-col gap-4 text-sm leading-7 text-foreground/85">
        <p>
          Pendant la bêta, l'équipe Kineo accompagne directement chaque cabinet
          et chaque remplaçant inscrit : votre interlocuteur habituel reste le
          canal le plus rapide pour une question ou un signalement.
        </p>
        <p>
          Les canaux définitifs — adresse d'assistance, formulaire dédié —
          seront publiés sur cette page avant l'ouverture de la plateforme.
        </p>
      </div>
    </div>
  );
}
