import { useState } from "react";
import { Avatar } from "@/components/atoms/avatar";
import { Badge } from "@/components/atoms/badge";
import { ConfirmDialog } from "@/components/molecules/confirm-dialog";
import { STATUS_META } from "@/lib/applications";
import {
  candidateActionFlags,
  isNewCandidate,
  type ReceivedApplication,
  receivedDecisionLabel,
  specialtyLabel,
} from "@/lib/listings";

/**
 * One candidate of the inspector, above their quick decisions. The whole card
 * opens the dossier; the name and the footer link are the keyboard-reachable
 * ways in, and the decision buttons stop the propagation.
 */
export function CandidateRow({
  application,
  onOpenDossier,
  onShortlist,
  onAccept,
  onReject,
  onReopen,
  onCancelPlacement,
  busy,
}: {
  application: ReceivedApplication;
  onOpenDossier: () => void;
  onShortlist: () => void;
  onAccept: () => void;
  onReject: (reason?: string) => void;
  onReopen: () => void;
  onCancelPlacement: () => void;
  busy: boolean;
}) {
  const { applicant } = application;
  const {
    deciding,
    canShortlist,
    canAccept,
    canReject,
    canReopen,
    canCancelPlacement,
  } = candidateActionFlags(application);
  const status = STATUS_META[application.status];
  const isNew = isNewCandidate(application);
  const hasDecisionActions =
    canShortlist || canAccept || canReject || canReopen;
  const [rejecting, setRejecting] = useState(false);
  const [reason, setReason] = useState("");
  const [confirming, setConfirming] = useState<
    "accept" | "cancelPlacement" | null
  >(null);

  return (
    <article
      onClick={onOpenDossier}
      onKeyDown={(event) => {
        if (event.target !== event.currentTarget) return;
        if (event.key === "Enter" || event.key === " ") {
          event.preventDefault();
          onOpenDossier();
        }
      }}
      className="flex cursor-pointer flex-col gap-4 rounded-xl border border-border bg-surface-2 p-5 transition-colors hover:border-primary/30 sm:p-6"
    >
      <div className="flex items-start justify-between gap-3">
        <div className="flex min-w-0 items-center gap-3.5">
          <Avatar
            name={applicant.displayName}
            image={applicant.image}
            className={
              isNew
                ? "size-11 shrink-0 border-primary bg-primary text-primary-foreground"
                : "size-11 shrink-0 border-border bg-surface text-foreground"
            }
          />
          <div className="flex min-w-0 flex-col gap-1">
            <div className="flex flex-wrap items-center gap-2">
              <button
                type="button"
                onClick={(event) => {
                  event.stopPropagation();
                  onOpenDossier();
                }}
                className="text-left text-title-md font-medium text-foreground transition-colors hover:text-primary"
              >
                {applicant.displayName}
              </button>
              {isNew && <Badge tone="info">Nouveau</Badge>}
            </div>
            <span className="flex flex-wrap items-center gap-x-2 text-xs text-muted">
              <span>
                {specialtyLabel(applicant.specialty)}
                {applicant.city ? ` · ${applicant.city}` : ""}
              </span>
              {applicant.verified && <span>· RPPS vérifié</span>}
              <span className="tabular-nums">
                · {application.submittedLabel}
              </span>
            </span>
          </div>
        </div>
        {!deciding && (
          <Badge tone={status.badgeTone} className="shrink-0">
            {receivedDecisionLabel(application) ?? status.label}
          </Badge>
        )}
      </div>

      {application.message && (
        <p className="line-clamp-2 leading-relaxed text-sm text-muted">
          «&nbsp;{application.message}&nbsp;»
        </p>
      )}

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
                onClick={(event) => event.stopPropagation()}
                rows={2}
                maxLength={500}
                aria-label="Motif du refus"
                placeholder="Ex. : profil déjà pourvu sur cette période."
                className="field-input resize-none text-sm"
              />
              <div className="flex flex-wrap items-center justify-end gap-2">
                <button
                  type="button"
                  disabled={busy}
                  onClick={(event) => {
                    event.stopPropagation();
                    setRejecting(false);
                    setReason("");
                  }}
                  className="rounded-full px-3.5 py-1.5 text-xs font-medium text-muted transition-colors hover:text-foreground disabled:opacity-50"
                >
                  Annuler
                </button>
                <button
                  type="button"
                  disabled={busy}
                  onClick={(event) => {
                    event.stopPropagation();
                    onReject(reason.trim() || undefined);
                  }}
                  className="rounded-full bg-danger px-4 py-1.5 text-xs font-medium text-danger-foreground transition-colors hover:bg-danger-hover disabled:opacity-50"
                >
                  Confirmer le refus
                </button>
              </div>
            </div>
          ) : (
            <div className="flex flex-wrap items-center justify-between gap-2">
              <div className="flex flex-wrap items-center gap-2">
                {canReopen && (
                  <button
                    type="button"
                    disabled={busy}
                    onClick={(event) => {
                      event.stopPropagation();
                      onReopen();
                    }}
                    className="rounded-full px-3.5 py-1.5 text-xs font-medium text-muted transition-colors hover:text-foreground disabled:opacity-50"
                  >
                    Remettre en attente
                  </button>
                )}
              </div>
              <div className="flex flex-wrap items-center gap-2">
                {canReject && (
                  <button
                    type="button"
                    disabled={busy}
                    onClick={(event) => {
                      event.stopPropagation();
                      setRejecting(true);
                    }}
                    className="rounded-full px-3.5 py-1.5 text-xs font-medium text-muted transition-colors hover:text-foreground disabled:opacity-50"
                  >
                    Décliner
                  </button>
                )}
                {canShortlist && (
                  <button
                    type="button"
                    disabled={busy}
                    onClick={(event) => {
                      event.stopPropagation();
                      onShortlist();
                    }}
                    className="rounded-full border border-border bg-surface px-4 py-1.5 text-xs font-medium text-foreground transition-colors hover:bg-surface-3 disabled:opacity-50"
                  >
                    Retenir
                  </button>
                )}
                {canAccept && (
                  <button
                    type="button"
                    disabled={busy}
                    onClick={(event) => {
                      event.stopPropagation();
                      setConfirming("accept");
                    }}
                    className="rounded-full bg-primary px-4 py-1.5 text-xs font-medium text-primary-foreground transition-colors hover:bg-primary-hover disabled:opacity-50"
                  >
                    Accepter
                  </button>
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

      {!deciding &&
        (application.status === "REJECTED" ||
          application.status === "ACCEPTED") && (
          <div className="flex flex-wrap items-center justify-end gap-2 border-t border-border pt-3">
            {application.status === "REJECTED" && (
              <button
                type="button"
                disabled={busy || !canReopen}
                title={
                  canReopen
                    ? undefined
                    : "Cette annonce n'est plus ouverte : la candidature ne peut plus être remise en attente."
                }
                onClick={(event) => {
                  event.stopPropagation();
                  onReopen();
                }}
                className="rounded-full border border-border bg-surface px-4 py-1.5 text-xs font-medium text-foreground transition-colors hover:bg-surface-3 disabled:opacity-50"
              >
                Remettre en attente
              </button>
            )}
            {application.status === "ACCEPTED" && (
              <button
                type="button"
                disabled={busy || !canCancelPlacement}
                title={
                  canCancelPlacement
                    ? undefined
                    : "Cette annonce n'est plus ouverte : l'acceptation ne peut plus être annulée."
                }
                onClick={(event) => {
                  event.stopPropagation();
                  setConfirming("cancelPlacement");
                }}
                className="rounded-full px-3.5 py-1.5 text-xs font-medium text-muted transition-colors hover:text-foreground disabled:opacity-50"
              >
                Annuler l'acceptation
              </button>
            )}
          </div>
        )}

      <ConfirmDialog
        open={confirming === "accept"}
        title="Accepter ce candidat ?"
        description="L'annonce sera marquée comme pourvue et les autres candidatures en cours seront automatiquement refusées. Vous pourrez annuler cette acceptation depuis le dossier tant que l'annonce le permet."
        confirmLabel="Accepter le candidat"
        pendingLabel="Acceptation…"
        pending={busy}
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
        pending={busy}
        tone="danger"
        onConfirm={() => {
          setConfirming(null);
          onCancelPlacement();
        }}
        onCancel={() => setConfirming(null)}
      />
    </article>
  );
}
