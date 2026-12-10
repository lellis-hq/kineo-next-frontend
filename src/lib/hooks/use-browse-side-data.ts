"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import { readBrowseCache, writeBrowseCache } from "@/lib/browse-cache";
import type {
  BrowseFacets,
  BrowsePlacesData,
  BrowseView,
} from "@/lib/listings";
import { fetchBrowsePlaces, fetchFacets } from "@/lib/listings";
import { browseQuery } from "@/lib/listings/browse-service";
import { useLatest } from "./use-latest";
import { useRaceGuard } from "./use-race-guard";

/**
 * One read that is not the page: it answers the filters, keeps its last
 * answer on screen when a refresh fails (`stale`), and can be retried.
 *
 * The cache key doubles as the identity of the view, so a read whose filters
 * did not change is served from memory instead of refetched.
 */
function useSideData<T>({
  initial,
  cacheKey,
  seededCacheKey,
  enabled = true,
  load,
}: {
  initial: T;
  /** Full cache key, e.g. `facets:?specialty=…`. */
  cacheKey: string;
  /** The cache key of the first render, whose server payload is `initial`. */
  seededCacheKey: string;
  enabled?: boolean;
  load: (init: RequestInit) => Promise<T | null>;
}): {
  data: T;
  loading: boolean;
  stale: boolean;
  retry: () => void;
} {
  const [data, setData] = useState(initial);
  const [loading, setLoading] = useState(false);
  const [stale, setStale] = useState(false);
  const guard = useRaceGuard();
  const loadRef = useLatest(load);

  /** One read, superseding whatever was in flight. */
  const run = useCallback(() => {
    const { controller, mine } = guard.start();
    setLoading(true);
    loadRef
      .current({ signal: controller.signal })
      .then((loaded) => {
        if (guard.isStale(mine)) return;
        guard.settled();
        if (loaded !== null) {
          writeBrowseCache(cacheKey, loaded);
          setData(loaded);
        }
        setLoading(false);
        setStale(false);
      })
      .catch(() => {
        if (guard.isStale(mine)) return;
        guard.settled();
        // Keep the previous answer: a failed summary is not an empty one.
        setLoading(false);
        setStale(true);
      });
  }, [cacheKey, guard]);

  useEffect(() => {
    guard.revoke();
    if (!enabled) {
      setLoading(false);
      return;
    }

    const cached = readBrowseCache<T>(cacheKey);
    if (cached !== undefined) {
      setData(cached);
      setLoading(false);
      setStale(false);
      return;
    }
    // The server's answer covers the opening key: adopting it avoids the
    // duplicate read (a list-only first render has no seeded places, hence
    // the explicit null test).
    if (cacheKey === seededCacheKey && initial !== null) {
      setData(initial);
      setLoading(false);
      setStale(false);
      return;
    }

    run();
    return () => guard.cancel();
  }, [cacheKey, seededCacheKey, initial, enabled, guard, run]);

  const retry = useCallback(() => run(), [run]);

  return { data, loading, stale, retry };
}

/**
 * Facets answer the *filters*, not the page or the sort. Their key omits
 * both, so turning a page never refetches them.
 */
export function useBrowseFacets(initial: BrowseFacets, view: BrowseView) {
  const key = browseQuery(view, { specialty: undefined });
  const viewRef = useLatest(view);
  const seededKey = useRef(key);
  const { data, loading, stale, retry } = useSideData({
    initial,
    cacheKey: `facets:${key}`,
    seededCacheKey: `facets:${seededKey.current}`,
    load: (init) => fetchFacets(viewRef.current, undefined, init),
  });

  return { facets: data, loading, stale, retry };
}

/** Places answer the filters too, and are skipped entirely without a map. */
export function useBrowsePlaces(
  initial: BrowsePlacesData | null,
  view: BrowseView,
  enabled = true,
) {
  const key = browseQuery(view);
  const viewRef = useLatest(view);
  const seededKey = useRef(key);
  const { data, loading, stale, retry } = useSideData({
    initial,
    cacheKey: `places:${key}`,
    seededCacheKey: `places:${seededKey.current}`,
    enabled,
    load: (init) => fetchBrowsePlaces(viewRef.current, undefined, init),
  });

  return { places: data, loading, stale, retry };
}
