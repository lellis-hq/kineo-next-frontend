"use client";

import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { errorMessage } from "@/lib/api-errors";
import { isAwaitingDecision } from "@/lib/applications";
import {
  acceptReceivedApplication,
  applicationDecisionErrorMessage,
  cancelPlacementReceivedApplication,
  fetchListingApplications,
  markApplicationViewed,
  type ReceivedApplication,
  type ReceivedApplicationCounts,
  rejectReceivedApplication,
  reopenReceivedApplication,
  shortlistReceivedApplication,
} from "@/lib/listings";

const CANDIDATES_LIMIT = 50;

/** Moves one row's status in the server totals, for an optimistic decision. */
function shiftStatus(
  counts: ReceivedApplicationCounts,
  from: ReceivedApplication["status"],
  to: ReceivedApplication["status"],
): ReceivedApplicationCounts {
  return {
    ...counts,
    [from]: Math.max(0, counts[from] - 1),
    [to]: counts[to] + 1,
  };
}

/**
 * The candidates of the selected listing: their loading, the dossier drawer,
 * and the one-click decisions. A decision moves its row (and the counts) at
 * once, then reconciles with a quiet refetch that never blanks the list; the
 * page's own data refreshes alongside, since a decision moves counts
 * everywhere.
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
  const [counts, setCounts] = useState<ReceivedApplicationCounts | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [drawerId, setDrawerId] = useState<string | null>(null);
  const [busyId, setBusyId] = useState<string | null>(null);
  const [actionError, setActionError] = useState<string | null>(null);

  // One idempotency key per intent, reused until it succeeds.
  const idempotencyKeys = useRef(new Map<string, string>());

  // Overlapping decisions can each trigger a read: only the latest may write.
  const latestRequest = useRef(0);

  /**
   * Re-reads the candidates. `quiet` keeps the current rows and counts on
   * screen while the answer comes back, which is what a decision needs: the
   * optimistic row is already the feedback.
   */
  const refresh = useCallback(
    (options?: { quiet?: boolean }) => {
      const quiet = options?.quiet ?? false;
      const request = ++latestRequest.current;
      if (!listingId) return Promise.resolve();

      if (!quiet) {
        setLoading(true);
        setError(null);
      }

      return fetchListingApplications(listingId, { limit: CANDIDATES_LIMIT })
        .then((data) => {
          if (request !== latestRequest.current) return;
          setCandidates(data.applications);
          setCounts(data.counts);
        })
        .catch((err: unknown) => {
          if (request !== latestRequest.current) return;
          // A quiet refresh keeps the rows: the decision's own error is the
          // one worth showing, not a failed reconciliation.
          if (!quiet) setError(errorMessage(err));
        })
        .finally(() => {
          if (request === latestRequest.current && !quiet) setLoading(false);
        });
    },
    [listingId],
  );

  useEffect(() => {
    idempotencyKeys.current.clear();
    void refresh();
  }, [refresh]);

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

  const decide = useCallback(
    async (
      application: ReceivedApplication,
      nextStatus: ReceivedApplication["status"],
      action: (idempotencyKey: string) => Promise<void>,
    ): Promise<void> => {
      const previousStatus = application.status;
      const key = `${application.id}:${nextStatus}`;
      const idempotencyKey =
        idempotencyKeys.current.get(key) ?? crypto.randomUUID();
      idempotencyKeys.current.set(key, idempotencyKey);
      setBusyId(application.id);
      setActionError(null);

      // Move the row and the totals first: the counts and the list are the
      // feedback. The refetch below only reconciles what the server knows
      // better (accepting also rejects the other active applications).
      setCandidates((current) =>
        current.map((entry) =>
          entry.id === application.id
            ? { ...entry, status: nextStatus }
            : entry,
        ),
      );
      setCounts((current) =>
        current ? shiftStatus(current, previousStatus, nextStatus) : current,
      );

      try {
        await action(idempotencyKey);
        idempotencyKeys.current.delete(key);
        // Accepting settles the whole listing: the backend rejects the other
        // active applications, so mirror that before the refetch lands.
        if (nextStatus === "ACCEPTED") {
          const siblings = candidates.filter(
            (entry) =>
              entry.id !== application.id && isAwaitingDecision(entry.status),
          );
          if (siblings.length > 0) {
            setCandidates((current) =>
              current.map((entry) =>
                entry.id !== application.id && isAwaitingDecision(entry.status)
                  ? { ...entry, status: "REJECTED" }
                  : entry,
              ),
            );
            setCounts((current) =>
              current
                ? siblings.reduce(
                    (counts, entry) =>
                      shiftStatus(counts, entry.status, "REJECTED"),
                    current,
                  )
                : current,
            );
          }
        }
        await refresh({ quiet: true });
        onRefresh();
      } catch (error) {
        setCandidates((current) =>
          current.map((entry) =>
            entry.id === application.id
              ? { ...entry, status: previousStatus }
              : entry,
          ),
        );
        setCounts((current) =>
          current ? shiftStatus(current, nextStatus, previousStatus) : current,
        );
        setActionError(applicationDecisionErrorMessage(error));
      } finally {
        setBusyId(null);
      }
    },
    [candidates, onRefresh, refresh],
  );

  const shortlist = useCallback(
    (application: ReceivedApplication) =>
      decide(application, "SHORTLISTED", (key) =>
        shortlistReceivedApplication(application.id, undefined, key),
      ),
    [decide],
  );

  const accept = useCallback(
    (application: ReceivedApplication) =>
      decide(application, "ACCEPTED", (key) =>
        acceptReceivedApplication(application.id, undefined, key),
      ),
    [decide],
  );

  const reject = useCallback(
    (application: ReceivedApplication, reason?: string) =>
      decide(application, "REJECTED", (key) =>
        rejectReceivedApplication(application.id, reason, undefined, key),
      ),
    [decide],
  );

  const reopen = useCallback(
    (application: ReceivedApplication) =>
      decide(application, "PENDING", (key) =>
        reopenReceivedApplication(application.id, undefined, key),
      ),
    [decide],
  );

  const cancelPlacement = useCallback(
    (application: ReceivedApplication) =>
      decide(application, "PENDING", (key) =>
        cancelPlacementReceivedApplication(
          application.id,
          undefined,
          undefined,
          key,
        ),
      ),
    [decide],
  );

  const closeDossier = useCallback(() => setDrawerId(null), []);

  const drawerApplication = useMemo(
    () =>
      drawerId ? (candidates.find((c) => c.id === drawerId) ?? null) : null,
    [candidates, drawerId],
  );

  return {
    candidates,
    counts,
    loading,
    error,
    refresh,
    busyId,
    actionError,
    drawerApplication,
    openDossier,
    closeDossier,
    shortlist,
    accept,
    reject,
    reopen,
    cancelPlacement,
  };
}
