"use client";

import { useState } from "react";
import {
  SignUpConfirmationView,
  SignUpView,
} from "@/components/templates/signup-view";
import { signUp } from "@/lib/auth-client";
import { AUTH_UNREACHABLE_MESSAGE, mapSignUpError } from "@/lib/auth-errors";
import {
  EMAIL_ERROR_MESSAGE,
  EMAIL_MAX_LENGTH,
  isValidName,
  isValidPasswordLength,
  NAME_ERROR_MESSAGE,
  normalizeEmail,
  PASSWORD_LENGTH_MESSAGE,
} from "@/lib/auth-validation";
import { useAsyncSubmit } from "@/lib/hooks/use-async-submit";
import { useResendVerification } from "@/lib/hooks/use-resend-verification";

/** A thrown call is a network cut; a returned failure object maps itself. */
function toMessage(err: unknown): string {
  if (err instanceof Error) {
    return AUTH_UNREACHABLE_MESSAGE;
  }
  return mapSignUpError(err as { code?: string; message?: string }).message;
}

/** Orchestrator for /signup — the form, then the "check your mailbox" screen. */
export function SignUpContainer({ prefillEmail }: { prefillEmail?: string }) {
  const { error, run, fail } = useAsyncSubmit(toMessage);
  const [existingAccount, setExistingAccount] = useState(false);
  const [passwordLength, setPasswordLength] = useState(0);
  const [confirmationEmail, setConfirmationEmail] = useState<string | null>(
    null,
  );
  const { status: resend, resend: resendEmail } =
    useResendVerification(confirmationEmail);

  async function handleSubmit(formData: FormData) {
    setExistingAccount(false);
    const name = formData.get("name") as string;
    const email = normalizeEmail(formData.get("email") as string);
    const password = formData.get("password") as string;

    // Mirrors the backend's `before` hook rules.
    if (!isValidName(name)) {
      fail(NAME_ERROR_MESSAGE);
      return;
    }
    if (email.length > EMAIL_MAX_LENGTH) {
      fail(EMAIL_ERROR_MESSAGE);
      return;
    }
    if (!isValidPasswordLength(password)) {
      fail(PASSWORD_LENGTH_MESSAGE);
      return;
    }

    await run(async () => {
      const { error: failure } = await signUp.email({
        name: name.trim(),
        email,
        password,
        callbackURL: "/",
      });

      if (failure) {
        const mapped = mapSignUpError(failure);
        if (mapped.existingAccount) {
          setExistingAccount(true);
        }
        throw failure;
      }

      setConfirmationEmail(email);
    });
  }

  if (confirmationEmail) {
    return (
      <SignUpConfirmationView
        email={confirmationEmail}
        resendStatus={resend}
        onResend={resendEmail}
      />
    );
  }

  return (
    <SignUpView
      prefillEmail={prefillEmail}
      passwordLength={passwordLength}
      error={error}
      existingAccount={existingAccount}
      onSubmit={handleSubmit}
      onPasswordInput={setPasswordLength}
    />
  );
}
