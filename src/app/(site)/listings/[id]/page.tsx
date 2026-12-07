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

/**
 * The card the apply entry lives in, matched to who is reading: no profile
 * gets a link to create one, an installed-practice profile (which the backend
 * refuses) gets nothing. The listing is members-only, so `anonymous` means the
 * session read failed on its own. Everything else (own listing, quotas…) is
 * refused by the backend.
 */
function ApplyBand({ children }: { children: ReactNode }) {
  return (
    <section
      aria-label="Candidature"
      className="mt-12 rounded-card border border-border bg-surface p-6 shadow-[var(--shadow-card)] sm:mt-14 sm:p-8"
    >
      <h2 className="text-headline-md">Postuler</h2>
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

function ApplyEntry({ listingId }: { listingId: string }) {
  return (
    <Suspense fallback={null}>
      <ApplyEntryInner listingId={listingId} />
    </Suspense>
  );
}

async function ApplyEntryInner({ listingId }: { listingId: string }) {
  const auth = await fetchServerAuth();

  switch (auth.status) {
    case "anonymous":
      return null;
    case "unavailable":
      // The posting stays readable; only the apply entry needs the session.
      return (
        <ApplyBand>
          <p className="text-sm text-muted">
            Impossible de vérifier votre session pour le moment. Rechargez la
            page dans un instant pour postuler.
          </p>
        </ApplyBand>
      );
    case "member":
      if (auth.role === null) {
        return (
          <ApplyBand>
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
        return null;
      }
      return (
        <ApplyBand>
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
      apply={<ApplyEntry listingId={listing.id} />}
    />
  );
}
