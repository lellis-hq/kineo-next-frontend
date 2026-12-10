import type { ComponentProps, ReactNode } from "react";
import { ListingsFacetsRail } from "@/components/organisms/listings-facets-rail";
import { ListingsResultsPanel } from "@/components/organisms/listings-results-panel";
import { ListingsToolbarCard } from "@/components/organisms/listings-toolbar-card";
import { BoardShell } from "@/components/templates/board-shell";
import { plural } from "@/lib/format";
import type { BrowseLayout } from "@/lib/listings";

// Read off the sections themselves, so the layout's props can't drift.
// `children` is omitted: the map is the layout's slot.
type ResultsProps = ComponentProps<typeof ListingsResultsPanel>;
type ToolbarProps = Omit<
  ComponentProps<typeof ListingsToolbarCard>,
  "children"
>;
type RailProps = ComponentProps<typeof ListingsFacetsRail>;

export interface ListingsViewProps {
  rail: RailProps;
  results: ResultsProps;
  toolbar: ToolbarProps;
  /** A slot because it can only be rendered in a browser. */
  map: ReactNode;
  layout: BrowseLayout;
  /** The matching total and whether any filter narrows it, for the header. */
  total: number;
  filtered: boolean;
}

/**
 * The browse screen's layout. The filter bar shows in every layout (it holds
 * the layout switch), so the card can show the bar without the map
 * (`hideMap`).
 */
export function ListingsView({
  rail,
  results,
  toolbar,
  map,
  layout,
  total,
  filtered,
}: ListingsViewProps) {
  const showMap = layout !== "list";
  const showList = layout !== "map";

  return (
    <BoardShell
      header={
        <header className="flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
          <div className="flex flex-col gap-1.5">
            <h1 className="text-balance text-display-sm sm:text-display">
              Annonces
            </h1>
            <p className="text-sm text-muted">
              {total} annonce{plural(total)}{" "}
              {filtered
                ? "correspondent à vos filtres"
                : "de remplacement à découvrir"}
            </p>
          </div>
        </header>
      }
      rail={<ListingsFacetsRail {...rail} />}
    >
      {/* Map and results share the column 4:5; both may shrink. */}
      <ListingsToolbarCard {...toolbar} hideMap={!showMap}>
        {map}
      </ListingsToolbarCard>

      {showList && <ListingsResultsPanel {...results} />}
    </BoardShell>
  );
}
