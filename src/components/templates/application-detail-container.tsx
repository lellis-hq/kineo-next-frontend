"use client";

import { useCallback, useRef, useState } from "react";
import { ErrorState } from "@/components/molecules/error-state";
import { ApplicationDetailView } from "@/components/templates/application-detail-view";
import {
  type ApplicationEntry,
  cancelWithdrawal as cancelWithdrawalRequest,
  fetchApplicationDetail,
  updateApplicationMessage,
  withdrawApplication,
} from "@/lib/applications";
import { useApplicationEvents } from "@/lib/hooks/use-application-events";

/**
 * Orchestrator for /applications/[id]. Refetches after a write when the
 * backend doesn't echo the updated row.
 */
export function ApplicationDetailContainer({
  id,
  initialApplication,
}: {
  id: string;
  initialApplication: ApplicationEntry;
}) {
  const [application, setApplication] =
    useState<ApplicationEntry>(initialApplication);
  const [error, setError] = useState<unknown>(null);
  // One idempotency key per intent, reused until the request succeeds.
  const idempotencyKeys = useRef(new Map<string, string>());
  const keyFor = useCallback((intent: string) => {
    const existing = idempotencyKeys.current.get(intent);
    if (existing) return existing;
    const key = crypto.randomUUID();
    idempotencyKeys.current.set(intent, key);
    return key;
  }, []);
  const {
    events,
    loading: eventsLoading,
    error: eventsError,
  } = useApplicationEvents(application.id, application.status);

  const load = useCallback(() => {
    setError(null);
    fetchApplicationDetail(id)
      .then((entry) => setApplication(entry))
      .catch(setError);
  }, [id]);

  // Instant update when the API echoes the entry, refetch otherwise.
  const handleEntryUpdated = useCallback(
    (updated: ApplicationEntry | null) => {
      if (updated) {
        setApplication(updated);
      } else {
        load();
      }
    },
    [load],
  );

  const saveMessage = useCallback(
    async (message: string) => {
      handleEntryUpdated(await updateApplicationMessage(id, message));
    },
    [id, handleEntryUpdated],
  );

  const withdraw = useCallback(
    async (reason: string) => {
      const key = keyFor("withdraw");
      handleEntryUpdated(await withdrawApplication(id, reason, undefined, key));
      idempotencyKeys.current.delete("withdraw");
    },
    [id, handleEntryUpdated, keyFor],
  );

  const restoreWithdrawal = useCallback(async () => {
    const key = keyFor("cancel-withdrawal");
    handleEntryUpdated(await cancelWithdrawalRequest(id, undefined, key));
    idempotencyKeys.current.delete("cancel-withdrawal");
  }, [id, handleEntryUpdated, keyFor]);

  if (error) {
    return <ErrorState error={error} onRetry={load} />;
  }

  return (
    <ApplicationDetailView
      application={application}
      events={events}
      eventsLoading={eventsLoading}
      eventsError={eventsError}
      onSaveMessage={saveMessage}
      onWithdraw={withdraw}
      onCancelWithdrawal={restoreWithdrawal}
    />
  );
}
