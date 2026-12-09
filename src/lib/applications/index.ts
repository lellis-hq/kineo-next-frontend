/** Applications domain — public surface (`@/lib/applications`). */

export {
  AWAITING_DECISION_STATUSES,
  awaitingDecisionCount,
  byNewestFirst,
  countForBucket,
  countForSituation,
  DECISION_SUMMARIES,
  decisionHeadline,
  decisionSummary,
  isAwaitingDecision,
  LISTING_FALLBACK_TITLE,
  practiceLabel,
  STATUS_HEADLINES,
  STATUS_META,
  WITHDRAWABLE_STATUSES,
} from "./adapters";
export {
  APPLICATION_CREATE_CODES,
  APPLY_SUCCESS,
  applyErrorMessage,
} from "./apply-errors";
export type {
  ApplicationEntry,
  ApplicationEvent,
  ApplicationEventActor,
  ApplicationListingInfo,
  ApplicationsData,
  ApplicationsFilter,
  ApplicationsFilterOption,
  RejectionSituationFilter,
} from "./contracts";
export {
  APPLICATION_FILTERS,
  MESSAGE_MAX_LENGTH,
  MESSAGE_PLACEHOLDER,
  REASON_MAX_LENGTH,
  REJECTION_SITUATIONS,
} from "./contracts";
export { applicationEventLabel } from "./history";
export {
  applicationProgress,
  applicationStatus,
  type ProgressStep,
  type ProgressStepState,
  type ProgressTone,
} from "./progress";
export type { PaginationParams } from "./service";
export {
  APPLICATIONS_PAGE_SIZE,
  applyToListing,
  cancelWithdrawal,
  fetchApplicationDetail,
  fetchApplicationEvents,
  fetchApplicationsData,
  updateApplicationMessage,
  withdrawApplication,
} from "./service";
export type { Section } from "./view-model";
export {
  APPLICATIONS_SORT_OPTIONS,
  type ApplicationsSortKey,
  hasSituation,
  matchRows,
  POSITIVE_PREVIEW_COUNT,
  SECTION_OF,
  sortRows,
  summarySentence,
} from "./view-model";
