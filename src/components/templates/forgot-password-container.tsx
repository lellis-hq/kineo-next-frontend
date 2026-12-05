"use client";

import { useState } from "react";
import {
  type ForgotPasswordStage,
  ForgotPasswordView,
} from "@/components/templates/forgot-password-view";
import { requestPasswordReset } from "@/lib/auth-client";
import {
  AUTH_SERVICE_UNAVAILABLE_MESSAGE,
  AUTH_UNREACHABLE_MESSAGE,
  authCallFailed,
  isAuthServiceUnavailable,
  isPasswordResetDisabled,
} from "@/lib/auth-errors";
import { useAsyncSubmit } from "@/lib/hooks/use-async-submit";

/** A thrown call is a network cut; a returned failure object is an outage or a one-off rejection. */
function toMessage(err: unknown): string {
  if (err instanceof Error) {
    return AUTH_UNREACHABLE_MESSAGE;
  }
  return isAuthServiceUnavailable(err as { status?: number })
    ? AUTH_SERVICE_UNAVAILABLE_MESSAGE
    : authCallFailed("Envoi");
}

/**
 * Orchestrator for /forgot-password. `sent` never says whether the address
 * exists, so registered addresses don't leak. `not-enabled` means reset is
 * switched off on this instance.
 */
export function ForgotPasswordContainer() {
  const [stage, setStage] = useState<ForgotPasswordStage>("form");
  const { error, run } = useAsyncSubmit(toMessage);

  async function handleSubmit(formData: FormData) {
    const email = formData.get("email") as string;

    await run(async () => {
      const { error: failure } = await requestPasswordReset({
        email,
        redirectTo: "/reset-password",
      });

      if (failure) {
        if (isPasswordResetDisabled(failure)) {
          // Its own screen — nothing about this failure is about the reader.
          setStage("not-enabled");
          return;
        }
        setStage("form");
        throw failure;
      }

      setStage("sent");
    });
  }

  return (
    <ForgotPasswordView stage={stage} error={error} onSubmit={handleSubmit} />
  );
}
