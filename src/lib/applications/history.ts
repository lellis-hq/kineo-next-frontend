import type { ApplicationEvent } from "./contracts";

const STATUS_LABELS = {
  PENDING: "Candidature reçue",
  SHORTLISTED: "Présélectionnée",
  ACCEPTED: "Acceptée",
  REJECTED: "Refusée",
  WITHDRAWN: "Retirée",
} as const;

export function applicationEventLabel(event: ApplicationEvent): string {
  if (event.toStatus === "PENDING" && event.fromStatus !== null) {
    return "Remise en attente";
  }
  return STATUS_LABELS[event.toStatus];
}
