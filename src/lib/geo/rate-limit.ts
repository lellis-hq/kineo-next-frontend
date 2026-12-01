/**
 * A fixed-window rate limiter for the public geo endpoints. They relay to
 * IGN's Géoplateforme, whose terms let it rate-limit or block callers — an
 * unthrottled relay would put this deployment's own IP in the firing line.
 *
 * The window lives in this process's memory: exact for the single-container
 * self-hosting this app targets, approximate for a multi-instance deployment
 * (each instance gets its own budget). A shared store can replace it once the
 * deployment grows that far.
 */
const WINDOW_MS = 60_000;
const MAX_REQUESTS = 30;
/** Beyond this many tracked keys, stale ones are dropped on the next write. */
const MAX_TRACKED_KEYS = 10_000;

const buckets = new Map<string, number[]>();

export function allowGeoRequest(key: string, now = Date.now()): boolean {
  const fresh = (buckets.get(key) ?? []).filter((at) => now - at < WINDOW_MS);
  if (fresh.length >= MAX_REQUESTS) {
    buckets.set(key, fresh);
    return false;
  }

  if (buckets.size > MAX_TRACKED_KEYS) {
    for (const [tracked, at] of buckets) {
      if (at.every((stamp) => now - stamp >= WINDOW_MS))
        buckets.delete(tracked);
    }
  }

  fresh.push(now);
  buckets.set(key, fresh);
  return true;
}

/** The limiter's key for a request: the calling address, proxied or direct. */
export function geoRequestKey(forwardedFor: string | null): string {
  const first = forwardedFor?.split(",")[0]?.trim();
  return first || "unknown";
}

/** Clears every window — the specs' way to start from an empty table. */
export function resetGeoLimits(): void {
  buckets.clear();
}
