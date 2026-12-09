"use client";

import { useState } from "react";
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
  const [reason, setReason] = useState("");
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
            <div className="flex flex-col gap-2">
              <span className="text-xs text-muted">
                Motif du refus (facultatif, partagé avec le candidat)
              </span>
              <textarea
                value={reason}
                onChange={(event) => setReason(event.target.value)}
                rows={2}
                maxLength={500}
                aria-label="Motif du refus"
                placeholder="Ex. : profil déjà pourvu sur cette période."
                className="field-input resize-none text-sm"
              />
              <div className="flex flex-wrap items-center justify-end gap-2">
                <PendingButton
                  variant="ghost"
                  pending={false}
                  disabled={busy}
                  idleLabel="Annuler"
                  className="px-3.5 py-1.5 text-xs"
                  onClick={() => {
                    setRejecting(false);
                    setReason("");
                  }}
                />
                <PendingButton
                  variant="danger"
                  pending={pendingAction === "reject"}
                  disabled={busy}
                  idleLabel="Confirmer le refus"
                  pendingLabel="Refus…"
                  className="px-4 py-1.5 text-xs"
                  onClick={() => onReject(reason.trim() || undefined)}
                />
              </div>
            </div>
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
        open={confirming === "accept"}
        title="Accepter ce candidat ?"
        description="L'annonce sera marquée comme pourvue et les autres candidatures en cours seront automatiquement refusées. Vous pourrez annuler cette acceptation depuis le dossier tant que l'annonce le permet."
        confirmLabel="Accepter le candidat"
        pendingLabel="Acceptation…"
        pending={pendingAction === "accept"}
        onConfirm={() => {
          setConfirming(null);
          onAccept();
        }}
        onCancel={() => setConfirming(null)}
      />

      <ConfirmDialog
        open={confirming === "cancelPlacement"}
        title="Annuler l'acceptation ?"
        description="Le candidat ne sera plus considéré comme retenu. L'annonce repassera en cours et les candidatures refusées automatiquement pourront être réactivées."
        confirmLabel="Annuler l'acceptation"
        pendingLabel="Annulation…"
        pending={pendingAction === "cancelPlacement"}
        tone="danger"
        onConfirm={() => {
          setConfirming(null);
          onCancelPlacement();
        }}
        onCancel={() => setConfirming(null)}
      />
    </div>
  );
}
