import type { ReactNode } from "react";

/** The editorial list that aligns the rows of one section. */
export function ApplicationList({ children }: { children: ReactNode }) {
  return <div className="flex flex-col gap-2">{children}</div>;
}
