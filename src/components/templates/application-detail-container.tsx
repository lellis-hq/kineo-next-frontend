"use client";

import { useCallback, useState } from "react";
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
      handleEntryUpdated(await withdrawApplication(id, reason));
    },
    [id, handleEntryUpdated],
  );

  const restoreWithdrawal = useCallback(async () => {
    handleEntryUpdated(await cancelWithdrawalRequest(id));
  }, [id, handleEntryUpdated]);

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
