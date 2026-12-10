"use client";

import { useState } from "react";
import { CandidateRejectReasonForm } from "@/components/molecules/candidate-reject-form";
import { ConfirmDialog } from "@/components/molecules/confirm-dialog";
import { PendingButton } from "@/components/molecules/pending-button";
import { cn } from "@/lib/cn";
import { candidateActionFlags, type ReceivedApplication } from "@/lib/listings";

export type CandidatePendingAction =
  | "reject"
  | "shortlist"
  | "accept"
  | "reopen"
  | "cancelPlacement"
  | null;

/**
 * The decisions one candidate allows, shared by the row and the dossier:
 * reject with its optional reason, shortlist, accept and the two ways back,
 * each behind the backend's `availableActions`, with a confirmation for the
 * irreversible-feeling ones.
 */
export function CandidateDecisionPanel({
  application,
  busy,
  pendingAction = null,
  onShortlist,
  onAccept,
  onReject,
  onReopen,
  onCancelPlacement,
  className,
}: {
  application: ReceivedApplication;
  busy: boolean;
  pendingAction?: CandidatePendingAction;
  onShortlist: () => void;
  onAccept: () => void;
  onReject: (reason?: string) => void;
  onReopen: () => void;
  onCancelPlacement: () => void;
  className?: string;
}) {
  const {
    deciding,
    canShortlist,
    canAccept,
    canReject,
    canReopen,
    canCancelPlacement,
  } = candidateActionFlags(application);
  const [rejecting, setRejecting] = useState(false);
  const [confirming, setConfirming] = useState<
    "accept" | "cancelPlacement" | null
  >(null);

  const hasDecisionActions =
    canShortlist || canAccept || canReject || canReopen;

  return (
    <div className={cn("flex flex-col gap-3", className)}>
      {deciding && (rejecting || hasDecisionActions) && (
        <div className="border-t border-border pt-3">
          {rejecting ? (
            <CandidateRejectReasonForm
              busy={busy}
              pending={pendingAction === "reject"}
              onCancel={() => setRejecting(false)}
              onConfirm={onReject}
            />
          ) : (
            <div className="flex flex-wrap items-center justify-between gap-2">
              <div className="flex flex-wrap items-center gap-2">
                {canReopen && (
                  <PendingButton
                    variant="ghost"
                    pending={pendingAction === "reopen"}
                    disabled={busy}
                    idleLabel="Remettre en attente"
                    pendingLabel="Réouverture…"
                    className="px-3.5 py-1.5 text-xs"
                    onClick={onReopen}
                  />
                )}
              </div>
              <div className="flex flex-wrap items-center gap-2">
                {canReject && (
                  <PendingButton
                    variant="ghost"
                    pending={false}
                    disabled={busy}
                    idleLabel="Décliner"
                    className="px-3.5 py-1.5 text-xs"
                    onClick={() => setRejecting(true)}
                  />
                )}
                {canShortlist && (
                  <PendingButton
                    variant="secondary"
                    pending={pendingAction === "shortlist"}
                    disabled={busy}
                    idleLabel="Retenir"
                    pendingLabel="Présélection…"
                    className="px-4 py-1.5 text-xs"
                    onClick={onShortlist}
                  />
                )}
                {canAccept && (
                  <PendingButton
                    variant="primary"
                    pending={false}
                    disabled={busy}
                    idleLabel={
                      application.status === "PENDING"
                        ? "Accepter"
                        : "Confirmer le remplaçant"
                    }
                    className="px-4 py-1.5 text-xs"
                    onClick={() => setConfirming("accept")}
                  />
                )}
              </div>
            </div>
          )}
        </div>
      )}

      {deciding && !rejecting && !hasDecisionActions && (
        <p className="border-t border-border pt-3 text-xs text-muted">
          Cette annonce n'est plus ouverte : aucune action possible.
        </p>
      )}

      {!deciding && (canReopen || canCancelPlacement) && (
        <div className="flex flex-wrap items-center justify-end gap-2 border-t border-border pt-3">
          {canReopen && (
            <PendingButton
              variant="secondary"
              pending={pendingAction === "reopen"}
              disabled={busy}
              idleLabel="Remettre en attente"
              pendingLabel="Réouverture…"
              className="px-4 py-1.5 text-xs"
              onClick={onReopen}
            />
          )}
          {canCancelPlacement && (
            <PendingButton
              variant="ghost"
              pending={false}
              disabled={busy || pendingAction !== null}
              idleLabel="Annuler l'acceptation"
              className="px-3.5 py-1.5 text-xs"
              onClick={() => setConfirming("cancelPlacement")}
            />
          )}
        </div>
      )}

      <ConfirmDialog
        open={confirming !== null}
        title={
          confirming === "cancelPlacement"
            ? "Annuler l'acceptation ?"
            : "Accepter ce candidat ?"
        }
        description={
          confirming === "cancelPlacement"
            ? "Le candidat ne sera plus considéré comme retenu. L'annonce repassera en cours et les candidatures refusées automatiquement pourront être réactivées."
            : "L'annonce sera marquée comme pourvue et les autres candidatures en cours seront automatiquement refusées. Vous pourrez annuler cette acceptation depuis le dossier tant que l'annonce le permet."
        }
        confirmLabel={
          confirming === "cancelPlacement"
            ? "Annuler l'acceptation"
            : "Accepter le candidat"
        }
        pendingLabel={
          confirming === "cancelPlacement" ? "Annulation…" : "Acceptation…"
        }
        pending={
          confirming === "cancelPlacement"
            ? pendingAction === "cancelPlacement"
            : pendingAction === "accept"
        }
        tone={confirming === "cancelPlacement" ? "danger" : "primary"}
        onConfirm={() => {
          const action = confirming;
          setConfirming(null);
          if (action === "cancelPlacement") onCancelPlacement();
          else if (action === "accept") onAccept();
        }}
        onCancel={() => setConfirming(null)}
      />
    </div>
  );
}
