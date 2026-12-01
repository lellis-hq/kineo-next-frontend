"use client";

import { useRouter, useSearchParams } from "next/navigation";
import { useState } from "react";
import { SignInView } from "@/components/templates/signin-view";
import { signIn } from "@/lib/auth-client";
import {
  AUTH_SERVICE_UNAVAILABLE_MESSAGE,
  isAuthServiceUnavailable,
  mapNetworkSignInError,
  mapSignInError,
} from "@/lib/auth-errors";
import { normalizeEmail } from "@/lib/auth-validation";
import { safeInternalPath } from "@/lib/safe-redirect";

/**
 * Orchestrator for /signin. A returned error object may be a rejected
 * credential or an outage (`isAuthServiceUnavailable`); a thrown call is a
 * network cut. Each is worded differently. `returnTo` — set by the proxy and
 * the session-expiry redirects — is where a successful sign-in lands.
 */
export function SignInContainer() {
  const router = useRouter();
  const [error, setError] = useState("");
  const destination = safeInternalPath(useSearchParams().get("returnTo"));

  async function handleSubmit(formData: FormData) {
    setError("");
    const email = normalizeEmail(formData.get("email") as string);
    const password = formData.get("password") as string;

    try {
      const { error: failure } = await signIn.email({
        email,
        password,
        callbackURL: destination,
      });

      if (failure) {
        setError(
          isAuthServiceUnavailable(failure)
            ? AUTH_SERVICE_UNAVAILABLE_MESSAGE
            : mapSignInError(failure),
        );
        return;
      }

      router.push(destination);
      router.refresh();
    } catch (err) {
      setError(mapNetworkSignInError(err));
    }
  }

  return <SignInView error={error} onSubmit={handleSubmit} />;
}
