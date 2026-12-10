/**
 * Listings domain — public surface (`@/lib/listings`). The practice side
 * first, then the browse feed.
 */

export { type ActiveFilter, activeFilters } from "./active-filters";
export type {
  FacetsRail,
  ListingStatusRow,
  MyListingsRailData,
  SpecialtyRailRow,
} from "./adapters";
export {
  adaptFacetsRail,
  adaptMyListingsRail,
  countForFilter,
  countRecruitingListings,
  formatCapacity,
  formatListingAge,
  listingFilterBuckets,
  listingStatusRows,
  RECEIVED_DECISION_LABELS,
  receivedDecisionLabel,
  recruitingCount,
  rejectionReasonLabel,
  SPECIALTY_RAIL_ROWS,
  specialtyLabel,
} from "./adapters";
export {
  APPLICATION_DECISION_CODES,
  applicationDecisionErrorMessage,
} from "./application-decision-errors";
export { DEFAULT_BROWSE_LIMIT } from "./browse-contracts";
export type { CandidateActionFlags } from "./candidate-actions";
export { candidateActionFlags } from "./candidate-actions";
export type { CandidateFilter } from "./candidate-filters";
export {
  CANDIDATE_FILTERS,
  candidateFilterCounts,
  filterCandidates,
  isNewCandidate,
} from "./candidate-filters";
export type {
  ApplicationApplicant,
  ListingApplicationsData,
  ListingMessage,
  ListingStatusCounts,
  ListingStatusMeta,
  ListingsFilter,
  ListingsFilterOption,
  MyListing,
  ReceivedApplication,
  ReceivedApplicationCounts,
} from "./contracts";
export {
  CANCELABLE_LISTING_STATUSES,
  CLOSABLE_LISTING_STATUSES,
  LISTING_FILTERS,
  LISTING_STATUS_META,
  LISTING_STATUS_ORDER,
  RECRUITING_STATUSES,
} from "./contracts";
export {
  ACTION_SUCCESS,
  LISTING_TRANSITION_CODES,
  listingActionErrorMessage,
} from "./listing-errors";
export type { PilotageSortKey } from "./pilotage";
export {
  PILOTAGE_SORT_OPTIONS,
  searchListings,
  sortPilotageListings,
} from "./pilotage";
export type {
  CreateListingValues,
  ListingActionKind,
  MyListingsData,
  UpdateListingValues,
} from "./service";
export {
  acceptReceivedApplication,
  cancelListing,
  cancelPlacementReceivedApplication,
  closeListing,
  createListing,
  deleteListing,
  fetchListingApplications,
  fetchMyListing,
  fetchMyListings,
  LISTING_APPLICATIONS_PAGE_SIZE,
  markApplicationViewed,
  publishListing,
  rejectReceivedApplication,
  reopenReceivedApplication,
  shortlistReceivedApplication,
  updateListing,
} from "./service";

/* Browse feed — the replacement doctor's side (`/listings`). */

export {
  adaptBrowseListing,
  adaptBrowseListingDetail,
  adaptBrowseListings,
  adaptBrowsePlaces,
  adaptFacets,
  emptyBrowsePlaces,
  emptyFacets,
  pagePoints,
} from "./browse-adapters";
export { listingBadge } from "./browse-badges";
export type {
  BrowseFacets,
  BrowseFilters,
  BrowseFormFilters,
  BrowseHorizon,
  BrowseLayout,
  BrowseListing,
  BrowseListingDetail,
  BrowseListingsData,
  BrowseSelection,
  BrowseView,
  HorizonBounds,
  ListingLocation,
  MapPlace,
  MapPlaceListing,
  MapPoint,
  SpecialtyFacet,
  StartWeekFacet,
} from "./browse-contracts";
export {
  BROWSE_MAP_ID,
  type BrowsePlacesData,
  type BrowseSort,
  EMPTY_BROWSE_FILTERS,
} from "./browse-contracts";
export {
  horizonBounds,
  horizonBoundsFor,
  horizonForBounds,
} from "./browse-horizon";
export {
  BROWSE_PAGE_SIZE,
  fetchBrowseListing,
  fetchBrowseListings,
  fetchBrowsePlaces,
  fetchFacets,
  fetchListingPageOf,
  type ListingPageOfResult,
} from "./browse-service";
export {
  browsePageClamp,
  browseViewFromParams,
  browseViewToParams,
  DEFAULT_BROWSE_VIEW,
  isDefaultBrowseView,
  narrowsCollection,
  readLayout,
  toBrowseView,
} from "./browse-url";
export type { ListingSpotlight } from "./spotlight";
export { spotlightClass } from "./spotlight";
export type { ListingsTableHandle } from "./table-handle";
