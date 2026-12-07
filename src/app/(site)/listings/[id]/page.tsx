import type { Metadata } from "next";
import Link from "next/link";
import { type ReactNode, Suspense } from "react";
import { LoadingState } from "@/components/molecules/loading-state";
import { ApplyToListing } from "@/components/organisms/apply-to-listing";
import { BrowseListingDetailView } from "@/components/templates/browse-listing-detail-view";
import { serverTransport } from "@/lib/api-transport.server";
import { fetchListingImages, fetchMyFiles } from "@/lib/files";
import { fetchBrowseListing } from "@/lib/listings";
import { requireExisting } from "@/lib/require-member";
import { fetchServerAuth } from "@/lib/server-auth";
import type { ApiStoredFile } from "@/lib/types/api";

export const metadata: Metadata = {
  title: "Annonce — Kineo",
  description:
    "Détail d'une annonce de remplacement : cabinet, lieu, période, spécialité et description.",
};

/** « 2 places restantes sur 5 », or the uncapped equivalent. */
function capacityLabel(count: number, max?: number) {
  if (!max) {
    return "Candidatures ouvertes";
  }
  const remaining = max - count;
  if (remaining <= 0) {
    return "Toutes les places sont pourvues";
  }
  return `${remaining} place${remaining > 1 ? "s" : ""} restante${remaining > 1 ? "s" : ""} sur ${max}`;
}

/**
 * The card the apply entry lives in, matched to who is reading: no profile
 * gets a link to create one, an installed-practice profile (which the backend
 * refuses) learns why, a failed session read is told to retry. Everything
 * else (own listing, quotas…) is refused by the backend.
 */
function ApplyBand({
  capacity,
  children,
}: {
  capacity: string;
  children: ReactNode;
}) {
  return (
    <section
      aria-label="Candidature"
      className="rounded-card border border-border bg-surface p-6 shadow-[var(--shadow-card)] sm:p-7"
    >
      <h2 className="text-headline-md">Postuler</h2>
      <p className="mt-2 text-sm text-muted">{capacity}</p>
      <div className="mt-5">{children}</div>
    </section>
  );
}

/** The reader's profile CV, newest first; an unreadable list means no CV. */
async function fetchProfileCv(): Promise<ApiStoredFile | null> {
  const files = await fetchMyFiles(serverTransport).catch(() => []);
  const cvs = files
    .filter((file) => file.kind === "CV")
    .sort((a, b) => b.createdAt.localeCompare(a.createdAt));
  return cvs[0] ?? null;
}

function ApplyEntry({
  listingId,
  capacity,
}: {
  listingId: string;
  capacity: string;
}) {
  return (
    <Suspense fallback={null}>
      <ApplyEntryInner listingId={listingId} capacity={capacity} />
    </Suspense>
  );
}

async function ApplyEntryInner({
  listingId,
  capacity,
}: {
  listingId: string;
  capacity: string;
}) {
  const auth = await fetchServerAuth();

  switch (auth.status) {
    case "anonymous":
    case "unavailable":
      // The posting stays readable; only the apply entry needs the session.
      return (
        <ApplyBand capacity={capacity}>
          <p className="text-sm text-muted">
            Impossible de vérifier votre session pour le moment. Rechargez la
            page dans un instant pour postuler.
          </p>
        </ApplyBand>
      );
    case "member":
      if (auth.role === null) {
        return (
          <ApplyBand capacity={capacity}>
            <p className="text-sm text-muted">
              <Link href="/profile/create" className="font-medium">
                Créez votre profil
              </Link>{" "}
              pour postuler à cette annonce.
            </p>
          </ApplyBand>
        );
      }
      if (auth.role === "INSTALLED") {
        return (
          <ApplyBand capacity={capacity}>
            <p className="text-sm text-muted">
              Vous êtes connecté avec un profil de cabinet : seul un profil de
              remplacement peut postuler à une annonce.
            </p>
          </ApplyBand>
        );
      }
      return (
        <ApplyBand capacity={capacity}>
          <ApplyToListing listingId={listingId} cv={await fetchProfileCv()} />
        </ApplyBand>
      );
  }
}

/** The detail of one posting, with an apply entry matched to the reader. */
export default function BrowseListingDetailPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  return (
    <Suspense fallback={<LoadingState label="Chargement de l'annonce" />}>
      <BrowseListingDetailPageInner params={params} />
    </Suspense>
  );
}

async function BrowseListingDetailPageInner({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;
  const [listing, photos] = await Promise.all([
    requireExisting(fetchBrowseListing(id, serverTransport)),
    fetchListingImages(id, serverTransport),
  ]);

  return (
    <BrowseListingDetailView
      listing={listing}
      photos={photos}
      apply={
        <ApplyEntry
          listingId={listing.id}
          capacity={capacityLabel(
            listing.applicationsCount,
            listing.maxApplications,
          )}
        />
      }
    />
  );
}
