"use client";

import { Drawer } from "@/components/molecules/drawer";
import { InlineAlert } from "@/components/molecules/inline-alert";
import { PendingButton } from "@/components/molecules/pending-button";
import { ListingFormFields } from "@/components/organisms/listing-form-fields";
import { useListingForm } from "@/lib/hooks/use-listing-form";
import type { MyListing } from "@/lib/listings";
import type { MyPractice } from "@/lib/practices";

export interface ListingFormDrawerProps {
  /** `create` starts a draft; `edit` rewrites an existing posting. */
  mode: { kind: "create" } | { kind: "edit"; listing: MyListing };
  practices: MyPractice[];
  onClose: () => void;
  /** The created listing, on create — the caller selects and refreshes. */
  onSaved: (saved?: MyListing) => void;
}

/**
 * The one form behind both « Nouvelle annonce » and « Éditer »: the drawer
 * shell and its footer. The fields and the writes live in their own files.
 */
export function ListingFormDrawer({
  mode,
  practices,
  onClose,
  onSaved,
}: ListingFormDrawerProps) {
  const form = useListingForm({ mode, practices, onSaved });

  return (
    <Drawer
      label={form.existing ? "Modifier l'annonce" : "Nouvelle annonce"}
      onClose={onClose}
      closeDisabled={form.pending}
      className="gap-5"
    >
      <header className="flex items-start justify-between gap-4">
        <div>
          <h2 className="text-headline-md">
            {form.existing ? "Modifier l'annonce" : "Nouvelle annonce"}
          </h2>
          <p className="mt-1 text-sm text-muted">
            {form.existing
              ? "Les changements sont visibles aussitôt enregistrés."
              : "L'annonce est créée en brouillon — publiez-la quand elle est prête."}
          </p>
        </div>
      </header>

      {form.noPractice ? (
        <div className="flex flex-col gap-4">
          <InlineAlert as="p" tone="warning">
            Vous n'avez pas encore de cabinet rattaché à votre profil.
          </InlineAlert>
          <p className="text-sm text-muted">
            Créez votre cabinet depuis votre profil pour pouvoir publier une
            annonce de remplacement.
          </p>
        </div>
      ) : (
        <form
          className="flex flex-col gap-5"
          onSubmit={(event) => {
            event.preventDefault();
            void form.submit();
          }}
        >
          <ListingFormFields mode={mode} practices={practices} form={form} />

          {form.error && (
            <InlineAlert as="p" tone="danger">
              {form.error}
            </InlineAlert>
          )}

          <footer className="flex items-center justify-end gap-3 border-t border-border pt-5">
            <PendingButton
              variant="outline"
              pending={false}
              idleLabel="Annuler"
              onClick={onClose}
              type="button"
            />
            <PendingButton
              variant="primary"
              pending={form.pending}
              idleLabel={form.existing ? "Enregistrer" : "Créer le brouillon"}
              pendingLabel="Enregistrement…"
              type="submit"
            />
          </footer>
        </form>
      )}
    </Drawer>
  );
}
