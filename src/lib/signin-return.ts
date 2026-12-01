/**
 * The `/signin` URL that preserves where the reader was. `requireMember` and
 * its client twin build it before bouncing an expired session; the sign-in
 * view reads it back. The candidate goes through `safeInternalPath`, so an
 * external value degrades to the plain `/signin`.
 */
import { safeInternalPath } from "./safe-redirect";

export function signinPath(returnTo?: string | null): string {
  const target = safeInternalPath(returnTo);
  if (target === "/") return "/signin";
  return `/signin?returnTo=${encodeURIComponent(target)}`;
}
