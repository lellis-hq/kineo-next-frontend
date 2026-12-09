import { isAwaitingDecision } from "@/lib/applications";
import type { ApplicationAction } from "@/lib/types/api";
import type { ReceivedApplication } from "./contracts";

export interface CandidateActionFlags {
  deciding: boolean;
  canShortlist: boolean;
  canAccept: boolean;
  canReject: boolean;
  canReopen: boolean;
  canCancelPlacement: boolean;
}

export function candidateActionFlags(
  application: Pick<ReceivedApplication, "status" | "availableActions">,
): CandidateActionFlags {
  const deciding = isAwaitingDecision(application.status);
  const has = (action: ApplicationAction) =>
    application.availableActions.includes(action);

  return {
    deciding,
    canShortlist: deciding && has("SHORTLIST"),
    canAccept: deciding && has("ACCEPT"),
    canReject: deciding && has("REJECT"),
    canReopen: has("REOPEN"),
    canCancelPlacement: has("CANCEL_PLACEMENT"),
  };
}
