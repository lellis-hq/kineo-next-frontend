import type { ReactNode } from "react";

/** The editorial list that aligns the rows of one section. */
export function ApplicationList({ children }: { children: ReactNode }) {
  return (
    <div className="divide-y divide-border border-t border-border">
      {children}
    </div>
  );
}
