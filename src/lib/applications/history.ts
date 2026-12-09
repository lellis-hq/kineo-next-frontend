import type { ApplicationEvent } from "./contracts";

const STATUS_LABELS = {
  PENDING: "Candidature reçue",
  SHORTLISTED: "Présélectionnée",
  ACCEPTED: "Acceptée",
  REJECTED: "Refusée",
  WITHDRAWN: "Retirée",
} as const;

export function applicationEventLabel(event: ApplicationEvent): string {
  if (event.fromStatus === "REJECTED" && event.toStatus === "PENDING") {
    return "Remise en attente";
  }
  return STATUS_LABELS[event.toStatus];
}
