"use client";

import { AlertIcon, CloseIcon } from "@/components/atoms/icons";
import { FormActions } from "@/components/molecules/form-actions";
import { cn } from "@/lib/cn";
import { plural } from "@/lib/format";

export type ListingAction = "close" | "cancel";

const ACTION_COPY: Record<
  ListingAction,
  { title: string; confirm: string; intro: string }
> = {
  close: {
    title: "Clôturer l'annonce",
    confirm: "Clôturer",
    intro:
      "L'annonce ne recevra plus de candidature. Les candidats qui n'ont pas encore répondu verront leur candidature passer en refus, avec la mention qu'aucun remplaçant n'a été retenu.",
  },
  cancel: {
    title: "Annuler l'annonce",
    confirm: "Annuler l'annonce",
    intro:
      "L'annonce disparaît de la plateforme sans qu'un remplacement ait été trouvé. Les candidats en attente verront leur candidature passer en refus.",
  },
};

/** The confirmation of a terminal action, stating how many candidates it ends. */
export function ListingActionConfirm({
  action,
  activeCount,
  acting,
  onConfirm,
  onBack,
  className,
}: {
  action: ListingAction;
  activeCount: number;
  acting?: boolean;
  onConfirm: () => void;
  onBack: () => void;
  className?: string;
}) {
  const copy = ACTION_COPY[action];

  return (
    <div
      className={cn(
        "rounded-card border border-danger/30 bg-danger/5 px-5 py-4 sm:px-6",
        className,
      )}
    >
      <div className="flex flex-col gap-4 lg:flex-row lg:items-center lg:justify-between lg:gap-8">
        <div className="min-w-0">
          <p className="flex items-center gap-2 text-sm font-medium text-danger">
            <AlertIcon className="size-4 shrink-0" />
            {copy.title}
          </p>
          <p className="mt-1.5 max-w-3xl text-sm leading-relaxed text-muted">
            {copy.intro}{" "}
            <span className="font-medium text-foreground">
              {activeCount} candidature{plural(activeCount)} en cours{" "}
              {activeCount > 1 ? "seront terminées" : "sera terminée"}.
            </span>
          </p>
        </div>

        <FormActions
          className="mt-0 shrink-0"
          type="button"
          variant="danger"
          pending={acting === true}
          submitLabel={`Confirmer : ${copy.confirm.toLowerCase()}`}
          onSubmit={onConfirm}
          onCancel={onBack}
          cancelIcon={<CloseIcon className="h-4 w-4" />}
          cancelLabel="Revenir en arrière"
        />
      </div>
    </div>
  );
}
