"use client";

import { useRouter, useSearchParams } from "next/navigation";
import { useState } from "react";
import {
  type ResetPasswordStage,
  ResetPasswordView,
} from "@/components/templates/reset-password-view";
import { resetPassword } from "@/lib/auth-client";
import {
  AUTH_UNREACHABLE_MESSAGE,
  mapResetPasswordError,
} from "@/lib/auth-errors";
import {
  isValidPasswordLength,
  PASSWORD_LENGTH_MESSAGE,
} from "@/lib/auth-validation";
import { useAsyncSubmit } from "@/lib/hooks/use-async-submit";

/** A thrown call is a network cut; a returned failure object maps itself. */
function toMessage(err: unknown): string {
  if (err instanceof Error) {
    return AUTH_UNREACHABLE_MESSAGE;
  }
  return mapResetPasswordError(
    err as {
      code?: string | null;
      message?: string | null;
    },
  );
}

/**
 * Orchestrator for /reset-password. The mismatch check runs before the length
 * check: two different passwords is the thing to report.
 */
export function ResetPasswordContainer() {
  const router = useRouter();
  const token = useSearchParams().get("token") ?? "";
  const { error, run, fail } = useAsyncSubmit(toMessage);
  const [done, setDone] = useState(false);

  // No token always wins over a stale success flag.
  const stage: ResetPasswordStage = !token
    ? "invalid-link"
    : done
      ? "done"
      : "form";

  async function handleSubmit(formData: FormData) {
    const newPassword = formData.get("password") as string;
    const confirm = formData.get("confirm") as string;

    if (newPassword !== confirm) {
      fail("Les deux mots de passe ne sont pas identiques.");
      return;
    }
    // Client-side mirror of the backend policy (8–128 chars, same as signup).
    if (!isValidPasswordLength(newPassword)) {
      fail(PASSWORD_LENGTH_MESSAGE);
      return;
    }

    await run(async () => {
      const { error: failure } = await resetPassword({ newPassword, token });

      if (failure) {
        throw failure;
      }

      setDone(true);
    });
  }

  return (
    <ResetPasswordView
      stage={stage}
      error={error}
      onSubmit={handleSubmit}
      onSignIn={() => router.push("/signin")}
    />
  );
}
