import {
  type ApplicationEvent,
  applicationEventLabel,
} from "@/lib/applications";
import { formatDateTime } from "@/lib/format";

export function ApplicationHistory({
  events,
  loading,
  error,
}: {
  events: ApplicationEvent[];
  loading: boolean;
  error: string | null;
}) {
  if (loading) {
    return <p className="text-sm text-muted">Chargement de l'historique…</p>;
  }

  if (error) {
    return <p className="text-sm text-muted">{error}</p>;
  }

  if (events.length === 0) {
    return <p className="text-sm text-muted">Aucun événement.</p>;
  }

  return (
    <ol className="flex flex-col">
      {events.map((event) => (
        <li
          key={event.id}
          className="relative flex flex-col gap-0.5 pb-4 pl-5 last:pb-0 before:absolute before:left-0 before:top-1.5 before:size-2 before:rounded-full before:bg-border-strong after:absolute after:left-[0.21875rem] after:top-4 after:h-[calc(100%-1rem)] after:w-px after:bg-border last:after:hidden"
        >
          <span className="text-sm text-foreground">
            {applicationEventLabel(event)}
          </span>
          <span className="text-xs text-muted tabular-nums">
            {formatDateTime(event.createdAt)}
          </span>
          {event.reason &&
            (event.actor === "PRACTICE" || event.actor === "CANDIDATE") && (
              <span className="text-xs text-muted">« {event.reason} »</span>
            )}
        </li>
      ))}
    </ol>
  );
}
