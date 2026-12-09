"use client";

import { useState } from "react";
import { Avatar } from "@/components/atoms/avatar";
import { Badge } from "@/components/atoms/badge";
import { CheckIcon, FileTextIcon } from "@/components/atoms/icons";
import { ApplicationHistory } from "@/components/molecules/application-history";
import { ConfirmDialog } from "@/components/molecules/confirm-dialog";
import { Drawer } from "@/components/molecules/drawer";
import { PendingButton } from "@/components/molecules/pending-button";
import { isAwaitingDecision, STATUS_META } from "@/lib/applications";
import { applicationCvUrl } from "@/lib/files";
import { formatDate } from "@/lib/format";
import { useApplicationEvents } from "@/lib/hooks/use-application-events";
import { type ReceivedApplication, specialtyLabel } from "@/lib/listings";

/**
 * The candidate's dossier, as a floating drawer over the pilotage view: the
 * identity and its verifications, the full message, the facts the listing
 * answers, the CV, and the decision. Every fact the backend does not carry is
 * simply absent — nothing is invented.
 */
export function CandidateDrawer({
  application,
  listing,
  onClose,
  onShortlist,
  onAccept,
  onReject,
  onReopen,
  onCancelPlacement,
}: {
  application: ReceivedApplication;
  listing: { title: string; dateRange?: string };
  onClose: () => void;
  onShortlist: () => Promise<void>;
  onAccept: () => Promise<void>;
  onReject: (reason?: string) => Promise<void>;
  onReopen: () => Promise<void>;
  onCancelPlacement: () => Promise<void>;
}) {
  const { applicant } = application;
  const status = STATUS_META[application.status];
  const deciding = isAwaitingDecision(application.status);
  const actions = application.availableActions;
  const canReopen = actions.includes("REOPEN");
  const canCancelPlacement = actions.includes("CANCEL_PLACEMENT");
  const hasDecisionActions =
    canReopen ||
    actions.includes("REJECT") ||
    actions.includes("SHORTLIST") ||
    actions.includes("ACCEPT");
  const {
    events,
    loading: eventsLoading,
    error: eventsError,
  } = useApplicationEvents(application.id, application.status);
  const [pendingAction, setPendingAction] = useState<
    "reject" | "shortlist" | "accept" | "reopen" | "cancelPlacement" | null
  >(null);
  const [rejecting, setRejecting] = useState(false);
  const [reason, setReason] = useState("");
  const [confirming, setConfirming] = useState<
    "accept" | "cancelPlacement" | null
  >(null);

  const run = async (
    key: typeof pendingAction,
    action: () => Promise<void>,
  ) => {
    setPendingAction(key);
    try {
      await action();
    } finally {
      setPendingAction(null);
    }
  };

  return (
    <Drawer
      label={`Dossier de ${applicant.displayName}`}
      onClose={onClose}
      className="gap-6"
    >
      <header className="flex items-start justify-between gap-4">
        <div className="flex min-w-0 items-center gap-4">
          <Avatar
            name={applicant.displayName}
            image={applicant.image}
            className="size-12 shrink-0"
          />
          <div className="min-w-0">
            <h2 className="text-balance text-headline-md">
              {applicant.displayName}
            </h2>
            <p className="mt-0.5 text-sm text-muted">
              {specialtyLabel(applicant.specialty)}
              {applicant.city ? ` · ${applicant.city}` : ""}
            </p>
          </div>
        </div>
      </header>

      <div className="flex flex-wrap items-center gap-2">
        {applicant.verified && (
          <Badge tone="success" className="font-medium">
            <CheckIcon aria-hidden="true" className="size-3.5" />
            RPPS vérifié
          </Badge>
        )}
        <Badge tone={status.badgeTone}>{status.label}</Badge>
        <span className="font-data text-xs text-muted tabular-nums">
          {application.submittedLabel}
        </span>
      </div>

      {application.message && (
        <blockquote className="border-y border-border py-6 text-sm leading-relaxed text-foreground/90">
          «&nbsp;{application.message}&nbsp;»
        </blockquote>
      )}

      <dl className="grid grid-cols-2 gap-x-6 gap-y-5">
        <div className="flex flex-col gap-1">
          <dt className="text-xs text-muted">Annonce visée</dt>
          <dd className="text-sm font-medium text-foreground">
            {listing.title}
          </dd>
        </div>
        {listing.dateRange && (
          <div className="flex flex-col gap-1">
            <dt className="text-xs text-muted">Période</dt>
            <dd className="text-sm font-medium text-foreground tabular-nums">
              {listing.dateRange}
            </dd>
          </div>
        )}
        {application.viewedAt && (
          <div className="flex flex-col gap-1">
            <dt className="text-xs text-muted">Consultée le</dt>
            <dd className="text-sm text-foreground tabular-nums">
              {formatDate(application.viewedAt)}
            </dd>
          </div>
        )}
        {application.rejectionReason && (
          <div className="col-span-2 flex flex-col gap-1">
            <dt className="text-xs text-muted">Motif indiqué</dt>
            <dd className="text-sm text-foreground">
              {application.rejectionReason}
            </dd>
          </div>
        )}
      </dl>

      <div className="flex flex-col gap-2">
        <span className="text-xs text-muted">Justificatif</span>
        <a
          href={applicationCvUrl(application.id)}
          target="_blank"
          rel="noreferrer"
          className="inline-flex w-fit items-center gap-2 rounded-full border border-border bg-surface px-3.5 py-2 text-xs font-medium text-foreground transition-colors hover:bg-surface-3"
        >
          <FileTextIcon aria-hidden="true" className="size-4 text-primary" />
          Voir le CV joint
        </a>
      </div>

      <section className="flex flex-col gap-3">
        <h3 className="text-title-md">Historique</h3>
        <ApplicationHistory
          events={events}
          loading={eventsLoading}
          error={eventsError}
        />
      </section>

      {deciding && (rejecting || hasDecisionActions) && (
        <footer className="flex flex-col gap-3 border-t border-border pt-5">
          {rejecting ? (
            <div className="flex flex-col gap-2">
              <span className="text-xs text-muted">
                Motif du refus (facultatif, partagé avec le candidat)
              </span>
              <textarea
                value={reason}
                onChange={(event) => setReason(event.target.value)}
                rows={3}
                maxLength={500}
                aria-label="Motif du refus"
                placeholder="Ex. : profil déjà pourvu sur cette période."
                className="field-input resize-none text-sm"
              />
              <div className="flex flex-wrap items-center justify-end gap-2">
                <PendingButton
                  variant="ghost"
                  pending={false}
                  idleLabel="Annuler"
                  onClick={() => {
                    setRejecting(false);
                    setReason("");
                  }}
                />
                <PendingButton
                  variant="danger"
                  pending={pendingAction === "reject"}
                  idleLabel="Confirmer le refus"
                  pendingLabel="Refus…"
                  onClick={() =>
                    void run("reject", () =>
                      onReject(reason.trim() || undefined),
                    )
                  }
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
                    idleLabel="Remettre en attente"
                    pendingLabel="Réouverture…"
                    onClick={() => void run("reopen", onReopen)}
                  />
                )}
              </div>
              <div className="flex flex-wrap items-center gap-2">
                {actions.includes("REJECT") && (
                  <PendingButton
                    variant="ghost"
                    pending={false}
                    idleLabel="Décliner"
                    onClick={() => setRejecting(true)}
                  />
                )}
                {actions.includes("SHORTLIST") && (
                  <PendingButton
                    variant="secondary"
                    pending={pendingAction === "shortlist"}
                    idleLabel="Retenir"
                    pendingLabel="Présélection…"
                    onClick={() => void run("shortlist", onShortlist)}
                  />
                )}
                {actions.includes("ACCEPT") && (
                  <PendingButton
                    variant="primary"
                    pending={false}
                    idleLabel={
                      application.status === "PENDING"
                        ? "Accepter"
                        : "Confirmer le remplaçant"
                    }
                    onClick={() => setConfirming("accept")}
                  />
                )}
              </div>
            </div>
          )}
        </footer>
      )}
      {deciding && !rejecting && !hasDecisionActions && (
        <p className="border-t border-border pt-5 text-sm text-muted">
          Cette annonce n'est plus ouverte : aucune action possible.
        </p>
      )}
      {!deciding && (canReopen || canCancelPlacement) && (
        <footer className="flex flex-col gap-3 border-t border-border pt-5">
          <p className="text-sm text-muted">
            Dossier clos — la décision est enregistrée.
          </p>
          <div className="flex flex-wrap items-center gap-2">
            {canReopen && (
              <PendingButton
                variant="secondary"
                pending={pendingAction === "reopen"}
                idleLabel="Remettre en attente"
                pendingLabel="Réouverture…"
                onClick={() => void run("reopen", onReopen)}
              />
            )}
            {canCancelPlacement && (
              <PendingButton
                variant="ghost"
                pending={false}
                disabled={pendingAction !== null}
                idleLabel="Annuler l'acceptation"
                onClick={() => setConfirming("cancelPlacement")}
              />
            )}
          </div>
        </footer>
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
          void run("accept", onAccept);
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
          void run("cancelPlacement", onCancelPlacement);
        }}
        onCancel={() => setConfirming(null)}
      />
    </Drawer>
  );
}
