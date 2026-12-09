"use client";

import { useEffect, useMemo, useState } from "react";
import { errorMessage } from "@/lib/api-errors";
import {
  type ApplicationEvent,
  fetchApplicationEvents,
} from "@/lib/applications";

export function useApplicationEvents(
  applicationId: string,
  refreshKey?: string,
) {
  const [events, setEvents] = useState<ApplicationEvent[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const request = useMemo(
    () => ({ applicationId, refreshKey }),
    [applicationId, refreshKey],
  );

  useEffect(() => {
    let cancelled = false;
    setLoading(true);
    setError(null);
    fetchApplicationEvents(request.applicationId)
      .then((loaded) => {
        if (!cancelled) setEvents(loaded);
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
  }, [request]);

  return { events, loading, error };
}
