import Image from "next/image";
import { CloseIcon } from "@/components/atoms/icons";
import { cn } from "@/lib/cn";

export interface PhotoView {
  id: string;
  url: string;
  originalName: string;
}

/**
 * A quiet grid of listing photos, each removable in place. `unoptimized` is
 * required: the stream route reads the session cookie, and Next's optimizer
 * never forwards headers.
 */
export function PhotoStrip({
  photos,
  onRemove,
  className,
}: {
  photos: readonly PhotoView[];
  onRemove?: (id: string) => void;
  className?: string;
}) {
  return (
    <ul className={cn("grid grid-cols-2 gap-3 sm:grid-cols-4", className)}>
      {photos.map((photo) => (
        <li
          key={photo.id}
          className="relative aspect-[4/3] overflow-hidden rounded-xl border border-border bg-surface-2"
        >
          <Image
            src={photo.url}
            alt={photo.originalName}
            fill
            unoptimized
            sizes="(max-width: 640px) 50vw, 25vw"
            className="object-cover"
          />
          {onRemove && (
            <button
              type="button"
              onClick={() => onRemove(photo.id)}
              aria-label={`Supprimer ${photo.originalName}`}
              className="absolute right-2 top-2 flex size-6 items-center justify-center rounded-full bg-surface/85 text-foreground transition-colors hover:text-danger"
            >
              <CloseIcon aria-hidden="true" className="size-3.5" />
            </button>
          )}
        </li>
      ))}
    </ul>
  );
}
