"use client";

import { useRouter } from "next/navigation";
import { type RefObject, useRef, useState } from "react";
import { ApiError } from "@/lib/api-client";
import { applyErrorMessage, applyToListing } from "@/lib/applications";
import {
  attachCvToApplication,
  CV_MAX_BYTES,
  cvAttachErrorMessage,
  fileErrorMessage,
  formatSize,
  uploadProfileCv,
} from "@/lib/files";
import { useAsyncSubmit } from "@/lib/hooks/use-async-submit";
import { signInOnExpiredSession } from "@/lib/session-redirect";

/** `sent` is terminal: nothing un-applies. */
export type ApplyState = "closed" | "open" | "sent";

/** Upload failures need the file wording; the rest, the application's. */
function submitErrorMessage(error: unknown) {
  if (
    error instanceof ApiError &&
    (error.status === 413 || error.status === 415)
  ) {
    return fileErrorMessage(error);
  }
  return applyErrorMessage(error);
}

/**
 * The apply flow's writes and local state: the CV pick, the message draft, the
 * upload-then-apply sequence, and the warning a failed CV attach leaves behind.
 */
export function useApplyToListing({ listingId }: { listingId: string }) {
  const router = useRouter();
  const input = useRef<HTMLInputElement>(null);
  const [state, setState] = useState<ApplyState>("closed");
  const [draft, setDraft] = useState("");
  const [pickedCv, setPickedCv] = useState<File | null>(null);
  const [pickError, setPickError] = useState("");
  const [cvWarning, setCvWarning] = useState("");
  const {
    pending: sending,
    error,
    run,
  } = useAsyncSubmit((err) =>
    signInOnExpiredSession(err, router) ? null : submitErrorMessage(err),
  );

  function pick(files: FileList | null) {
    setPickError("");
    const chosen = files?.[0];
    if (!chosen) return;
    if (chosen.type !== "application/pdf" && !chosen.name.endsWith(".pdf")) {
      setPickError("Seuls les fichiers PDF sont acceptés.");
      return;
    }
    if (chosen.size > CV_MAX_BYTES) {
      setPickError(`Le CV doit faire moins de ${formatSize(CV_MAX_BYTES)}.`);
      return;
    }
    setPickedCv(chosen);
  }

  async function submit() {
    const trimmed = draft.trim();
    let created = false;
    await run(async () => {
      if (pickedCv) {
        await uploadProfileCv(pickedCv);
        setPickedCv(null);
        if (input.current) input.current.value = "";
      }
      const application = await applyToListing(listingId, trimmed || undefined);
      created = true;
      try {
        await attachCvToApplication(application.id);
      } catch (error) {
        // The application is saved; a missing CV is a warning, not a refusal.
        setCvWarning(cvAttachErrorMessage(error));
      }
    });
    if (created) setState("sent");
  }

  return {
    state,
    open: () => setState("open"),
    close: () => setState("closed"),
    draft,
    setDraft,
    pickedCv,
    setPickedCv,
    pickError,
    cvWarning,
    sending,
    error,
    input: input as RefObject<HTMLInputElement | null>,
    pick,
    submit,
  };
}
