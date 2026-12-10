/**
 * The fluid gutters: 16px on a phone, growing with the viewport, capped at
 * 96px on very wide screens. Shared so every band breathes in step.
 */
export const SITE_GUTTERS = "px-[clamp(1.5rem,4.5vw,6rem)]";

/**
 * The shell's ceiling, tuned so common screens never see it: at 1440px the
 * fluid gutters already hold the content under 1680px, and a 1920px monitor
 * gives up only about 60px a side. Only very wide screens stop stretching
 * and centre, so no band reads as a line across a huge display.
 */
export const SITE_WIDTH = "max-w-[105rem]";

/** Member console page shell — listings, applications, profile. */
export const PAGE_CONTAINER =
  "mx-auto w-full max-w-7xl px-4 py-8 sm:px-6 sm:py-10";

/**
 * A landing section: the site's own geometry (`SITE_SHELL`, declared below),
 * so the sections line up with the header and the footer.
 */
export const MARKETING_SECTION = "py-16 sm:py-24";

/** Prose shell for the legal pages: narrower, for reading. */
export const PROSE_CONTAINER =
  "mx-auto w-full max-w-3xl px-4 py-10 sm:px-6 sm:py-14";

export const STRIP_CONTAINER = `mx-auto flex w-full flex-wrap items-center justify-between gap-3 ${SITE_WIDTH} ${SITE_GUTTERS} pt-4`;

/** Back link to the parent screen — the top of every detail page. */
export const BACK_LINK =
  "inline-flex items-center gap-2 text-sm font-medium text-muted transition-colors hover:text-foreground";

/**
 * The horizontal geometry shared by the header, the content and the footer, so
 * the three bands line up. Fully fluid: no width cap, the content takes every
 * pixel between the gutters on any screen.
 */
export const SITE_SHELL = `mx-auto w-full ${SITE_WIDTH} ${SITE_GUTTERS}`;

/** Header height, mobile: same band the skeleton reserves so nothing moves on hydration. */
export const HEADER_HEIGHT = "h-[calc(3.75rem+env(safe-area-inset-top))]";

/** Header height, small and up. */
export const HEADER_HEIGHT_SM = "sm:h-[calc(4rem+env(safe-area-inset-top))]";

/** The sticky header band; shared by the header and its skeleton. */
export const HEADER_BAR = "sticky top-0 z-40 bg-background/95 backdrop-blur";

/** The header's row inside the band, at the site's own geometry. */
export const HEADER_ROW = `flex ${HEADER_HEIGHT} items-center justify-between gap-2 pt-[env(safe-area-inset-top)] ${HEADER_HEIGHT_SM} sm:gap-6`;

/**
 * A console board that fills the viewport from `lg`: the page doesn't scroll,
 * its panels do. Shared by the browse feed and the practice board.
 */
export const BOARD_SHELL = `${SITE_SHELL} flex flex-col gap-4 py-4 lg:h-full lg:min-h-0 lg:flex-1 lg:gap-3 lg:py-3`;

/** The board's two columns: a summary rail, then the content beside it. */
export const BOARD_GRID =
  "grid gap-3 lg:min-h-0 lg:flex-1 lg:grid-cols-[22.5rem_minmax(0,1fr)] lg:gap-3";

/** The rail column: below the content on a phone, scrolling on its own from `lg`. */
export const BOARD_RAIL =
  "scrollbar-quiet order-2 lg:order-1 lg:flex lg:min-h-0 lg:flex-col lg:overflow-y-auto lg:pr-1";

/** The content column of a board. */
export const BOARD_MAIN =
  "order-1 flex min-w-0 flex-col gap-3 lg:order-2 lg:min-h-0 lg:flex-1";

/**
 * A control floating on the map. Opaque, no `backdrop-blur`: a blur over the
 * WebGL canvas is recomputed every frame and makes panning stutter.
 */
export const MAP_PILL =
  "xl:border-0 xl:bg-white xl:text-map-ink xl:shadow-[0_2px_10px_rgb(22_21_15/0.18)] xl:hover:bg-white xl:hover:text-map-ink";

/**
 * A recessed box for a message that belongs to the flow rather than to the
 * chrome: an empty state, a note under a form, a hint inside a card.
 */
export const SOFT_PANEL = "rounded-control border border-border bg-surface-2";

/** Centred text inside a `SOFT_PANEL`. */
export const SOFT_PANEL_BODY = "px-4 py-6 text-center text-sm text-muted";
