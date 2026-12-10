"use client";

import { type KeyboardEvent, useCallback, useState } from "react";

/**
 * The results table's roving tab stop: one row is in the tab order at a time,
 * the arrow keys move it between rows, and Enter runs the row's own action.
 * Rows are found by `data-listing-id` inside the same `tbody`.
 */
export function useTableRowFocus() {
  const [focusedId, setFocusedId] = useState<string | null>(null);

  const tabIndexFor = useCallback(
    (id: string, index: number) =>
      focusedId === null ? (index === 0 ? 0 : -1) : focusedId === id ? 0 : -1,
    [focusedId],
  );

  const onRowFocus = useCallback((id: string) => setFocusedId(id), []);

  const onRowKeyDown = useCallback(
    (event: KeyboardEvent<HTMLElement>, onEnter: () => void) => {
      if (event.key === "Enter") {
        event.preventDefault();
        onEnter();
        return;
      }
      if (event.key !== "ArrowDown" && event.key !== "ArrowUp") {
        return;
      }
      event.preventDefault();
      const rows = event.currentTarget
        .closest("tbody")
        ?.querySelectorAll<HTMLElement>("tr[data-listing-id]");
      if (!rows) return;
      const current = Array.prototype.indexOf.call(rows, event.currentTarget);
      rows[current + (event.key === "ArrowDown" ? 1 : -1)]?.focus();
    },
    [],
  );

  return { tabIndexFor, onRowFocus, onRowKeyDown };
}
