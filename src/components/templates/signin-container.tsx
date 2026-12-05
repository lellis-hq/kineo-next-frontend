"use client";

import { useRouter, useSearchParams } from "next/navigation";
import { SignInView } from "@/components/templates/signin-view";
import { signIn } from "@/lib/auth-client";
import {
  AUTH_SERVICE_UNAVAILABLE_MESSAGE,
  isAuthServiceUnavailable,
  mapNetworkSignInError,
  mapSignInError,
} from "@/lib/auth-errors";
import { normalizeEmail } from "@/lib/auth-validation";
import { useAsyncSubmit } from "@/lib/hooks/use-async-submit";
import { safeInternalPath } from "@/lib/safe-redirect";

/**
 * A thrown call is a network cut (`mapNetworkSignInError`); a returned
 * failure object is a rejected credential or an outage.
 */
function toMessage(err: unknown): string {
  if (err instanceof Error) {
    return mapNetworkSignInError(err);
  }
  return isAuthServiceUnavailable(err as { status?: number })
    ? AUTH_SERVICE_UNAVAILABLE_MESSAGE
    : mapSignInError(err as { code?: string; message?: string });
}

/**
 * Orchestrator for /signin. A returned error object may be a rejected
 * credential or an outage (`isAuthServiceUnavailable`); a thrown call is a
 * network cut. Each is worded differently. `returnTo` — set by the proxy and
 * the session-expiry redirects — is where a successful sign-in lands.
 */
export function SignInContainer() {
  const router = useRouter();
  const destination = safeInternalPath(useSearchParams().get("returnTo"));
  const { error, run } = useAsyncSubmit(toMessage);

  async function handleSubmit(formData: FormData) {
    const email = normalizeEmail(formData.get("email") as string);
    const password = formData.get("password") as string;

    await run(async () => {
      const { error: failure } = await signIn.email({
        email,
        password,
        callbackURL: destination,
      });

      if (failure) {
        throw failure;
      }

      router.push(destination);
      router.refresh();
    });
  }

  return <SignInView error={error} onSubmit={handleSubmit} />;
}
