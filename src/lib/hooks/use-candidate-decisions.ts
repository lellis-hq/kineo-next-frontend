"use client";

import { useCallback, useEffect, useMemo, useState } from "react";
import { errorMessage } from "@/lib/api-errors";
import {
  acceptReceivedApplication,
  fetchListingApplications,
  markApplicationViewed,
  type ReceivedApplication,
  rejectReceivedApplication,
  shortlistReceivedApplication,
} from "@/lib/listings";

const CANDIDATES_LIMIT = 50;

/**
 * The candidates of the selected listing: their loading, the dossier drawer,
 * and the one-click decisions. Each decision refreshes the page's own data
 * when it lands, since accepting or rejecting one moves the counts everywhere.
 */
export function useCandidateDecisions({
  listingId,
  onRefresh,
}: {
  listingId: string | null;
  /** Re-reads what a decision invalidated, beyond the candidates themselves. */
  onRefresh: () => void;
}) {
  const [candidates, setCandidates] = useState<ReceivedApplication[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [drawerId, setDrawerId] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);
  const [actionError, setActionError] = useState<string | null>(null);

  const refresh = useCallback(() => {
    if (!listingId) return;
    let cancelled = false;
    setLoading(true);
    setError(null);
    fetchListingApplications(listingId, { limit: CANDIDATES_LIMIT })
      .then((data) => {
        if (!cancelled) setCandidates(data.applications);
      })
      .catch((err: unknown) => {
        if (!cancelled) setError(errorMessage(err));
      })
      .finally(() => {
        if (!cancelled) setLoading(false);
      });
    return () => {
      cancelled = true;
    };
  }, [listingId]);

  useEffect(() => refresh(), [refresh]);

  const openDossier = useCallback((application: ReceivedApplication) => {
    setDrawerId(application.id);
    if (application.viewed) return;
    markApplicationViewed(application.id)
      .then(() => {
        setCandidates((current) =>
          current.map((entry) =>
            entry.id === application.id ? { ...entry, viewed: true } : entry,
          ),
        );
      })
      .catch(() => undefined);
  }, []);

  const runDecision = useCallback(
    async (action: () => Promise<void>): Promise<void> => {
      setBusy(true);
      setActionError(null);
      try {
        await action();
        refresh();
        onRefresh();
      } catch (error) {
        setActionError(errorMessage(error));
      } finally {
        setBusy(false);
      }
    },
    [onRefresh, refresh],
  );

  const shortlist = useCallback(
    (application: ReceivedApplication) =>
      runDecision(() => shortlistReceivedApplication(application.id)),
    [runDecision],
  );

  const accept = useCallback(
    (application: ReceivedApplication) =>
      runDecision(() => acceptReceivedApplication(application.id)),
    [runDecision],
  );

  const reject = useCallback(
    (application: ReceivedApplication) =>
      runDecision(() => rejectReceivedApplication(application.id, undefined)),
    [runDecision],
  );

  const closeDossier = useCallback(() => setDrawerId(null), []);

  const drawerApplication = useMemo(
    () =>
      drawerId ? (candidates.find((c) => c.id === drawerId) ?? null) : null,
    [candidates, drawerId],
  );

  return {
    candidates,
    loading,
    error,
    refresh,
    busy,
    actionError,
    drawerApplication,
    openDossier,
    closeDossier,
    shortlist,
    accept,
    reject,
  };
}
