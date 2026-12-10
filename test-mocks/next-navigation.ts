import { mock } from "bun:test";

/**
 * Replaces `next/navigation` for a spec. Call it before the module under test
 * is imported (a dynamic import is the reliable way), and restore after.
 */
export function mockNextNavigation(
  overrides: {
    push?: (href: string) => void;
    replace?: (href: string) => void;
    refresh?: () => void;
    pathname?: string;
    searchParams?: string;
  } = {},
) {
  const router = {
    push: overrides.push ?? (() => undefined),
    replace: overrides.replace ?? (() => undefined),
    refresh: overrides.refresh ?? (() => undefined),
    back: () => undefined,
    forward: () => undefined,
    prefetch: () => undefined,
  };

  mock.module("next/navigation", () => ({
    useRouter: () => router,
    usePathname: () => overrides.pathname ?? "/",
    useSearchParams: () => new URLSearchParams(overrides.searchParams ?? ""),
    useParams: () => ({}),
  }));

  return router;
}
