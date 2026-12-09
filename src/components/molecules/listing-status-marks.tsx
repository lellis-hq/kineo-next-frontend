import type { ComponentType, SVGProps } from "react";
import {
  ActivityIcon,
  CheckIcon,
  ClockIcon,
  LayersIcon,
} from "@/components/atoms/icons";
import type { LISTING_STATUS_META } from "@/lib/listings";

/**
 * A mark per listing status. Lives in a molecule rather than in
 * `LISTING_STATUS_META`, which the server imports — the meta table must stay
 * free of React components. Exhaustive by type; a spec checks it too.
 */
export const STATUS_MARKS: Record<
  keyof typeof LISTING_STATUS_META,
  ComponentType<SVGProps<SVGSVGElement>>
> = {
  DRAFT: LayersIcon,
  OPEN: ActivityIcon,
  FILLED: CheckIcon,
  CLOSED: ClockIcon,
  CANCELLED: ClockIcon,
};
