import { Chip } from "@/components/atoms/chip";
import { CrosshairIcon } from "@/components/atoms/icons";
import { cn } from "@/lib/cn";
import { MAP_PILL } from "@/lib/layout";

/** The browser-geolocation action; `overlay` dresses it as a white map pill. */
export function LocateChip({
  onLocate,
  overlay = false,
}: {
  onLocate: () => void;
  overlay?: boolean;
}) {
  return (
    <Chip
      size="md"
      aria-label="Rechercher autour de moi"
      className={cn("shrink-0 whitespace-nowrap", overlay && MAP_PILL)}
      onClick={onLocate}
    >
      <CrosshairIcon className="mr-1 inline-block size-3.5 align-[-0.15em]" />
      Autour de moi
    </Chip>
  );
}
