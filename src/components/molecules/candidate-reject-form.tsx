"use client";

import { useState } from "react";
import { PendingButton } from "@/components/molecules/pending-button";

/** The optional reason a candidate is rejected with, before the write. */
export function CandidateRejectReasonForm({
  busy,
  pending,
  onCancel,
  onConfirm,
}: {
  busy: boolean;
  pending: boolean;
  onCancel: () => void;
  onConfirm: (reason?: string) => void;
}) {
  const [reason, setReason] = useState("");

  return (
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
          onClick={onCancel}
        />
        <PendingButton
          variant="danger"
          pending={pending}
          disabled={busy}
          idleLabel="Confirmer le refus"
          pendingLabel="Refus…"
          className="px-4 py-1.5 text-xs"
          onClick={() => onConfirm(reason.trim() || undefined)}
        />
      </div>
    </div>
  );
}
