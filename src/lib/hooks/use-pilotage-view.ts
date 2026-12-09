"use client";

import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import {
  type MyListing,
  type PilotageSortKey,
  searchListings,
  sortPilotageListings,
} from "@/lib/listings";

/**
 * The left rail's view state: the search, the sort, the selection and the
 * scroll that follows it on a narrow screen. Kept apart from the writes and
 * the drawers, which the template still orchestrates.
 */
export function usePilotageView(
  listings: MyListing[],
  onSelect?: (id: string | null) => void,
) {
  const [query, setQuery] = useState("");
  const [sortKey, setSortKey] = useState<PilotageSortKey>("recent");
  const [selectedId, setSelectedId] = useState<string | null>(
    listings[0]?.id ?? null,
  );
  const inspectorRef = useRef<HTMLDivElement>(null);
  const followedIdRef = useRef<string | null>(listings[0]?.id ?? null);

  const visibleListings = useMemo(
    () => sortPilotageListings(searchListings(listings, query), sortKey),
    [listings, query, sortKey],
  );

  const selectListing = useCallback(
    (id: string | null) => {
      setSelectedId(id);
      onSelect?.(id);
    },
    [onSelect],
  );

  useEffect(() => {
    if (
      selectedId !== null &&
      visibleListings.some((listing) => listing.id === selectedId)
    ) {
      return;
    }
    selectListing(visibleListings[0]?.id ?? null);
  }, [visibleListings, selectedId, selectListing]);

  useEffect(() => {
    if (!selectedId || followedIdRef.current === selectedId) return;
    followedIdRef.current = selectedId;
    if (window.matchMedia("(min-width: 1024px)").matches) return;
    const reduce = window.matchMedia(
      "(prefers-reduced-motion: reduce)",
    ).matches;
    inspectorRef.current?.scrollIntoView({
      behavior: reduce ? "auto" : "smooth",
      block: "start",
    });
  }, [selectedId]);

  return {
    query,
    setQuery,
    sortKey,
    setSortKey,
    selectedId,
    selectListing,
    visibleListings,
    inspectorRef,
  };
}
