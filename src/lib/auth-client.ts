import { createAuthClient } from "better-auth/react";

const frontendURL =
  typeof window !== "undefined"
    ? window.location.origin
    : process.env.NEXT_PUBLIC_FRONTEND_URL || "http://localhost:3001";

export const authClient = createAuthClient({
  baseURL: `${frontendURL}/api/auth`,
  fetchOptions: {
    credentials: "include",
  },
});

export const {
  signIn,
  signUp,
  signOut,
  useSession,
  requestPasswordReset,
  resetPassword,
  sendVerificationEmail,
  verifyEmail,
  deleteUser,
  getSession,
} = authClient;

/**
 * Whether the token's address is already verified. `"unknown"` means the
 * answer could not be had (outage, network cut) — a fact to report, not a
 * "no" to present as the account's state.
 */
export type AlreadyVerified = boolean | "unknown";

export async function checkAlreadyVerified(
  token: string,
): Promise<AlreadyVerified> {
  try {
    const response = await fetch(
      `/api/auth/check-email-verification?token=${encodeURIComponent(token)}`,
    );

    if (!response.ok) {
      return "unknown";
    }

    const data = (await response.json()) as { verified?: boolean };

    return data.verified === true;
  } catch {
    return "unknown";
  }
}
