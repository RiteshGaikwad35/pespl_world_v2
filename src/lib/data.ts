import { use } from "react";

/**
 * Tiny Suspense-friendly data cache (replaces TanStack Query).
 *
 *   const data = useData("home", getHomeData);
 *
 * The first call starts the request and suspends the component; later calls (any component,
 * any route) reuse the same promise. Failed requests are evicted so a retry refetches.
 */
type Entry = { promise: Promise<unknown>; at: number };
const cache = new Map<string, Entry>();
const TTL_MS = 5 * 60_000;

function load<T>(key: string, fetcher: () => Promise<T>): Promise<T> {
  const hit = cache.get(key);
  if (hit && Date.now() - hit.at < TTL_MS) return hit.promise as Promise<T>;
  const promise = fetcher().catch((err: unknown) => {
    cache.delete(key);
    throw err;
  });
  cache.set(key, { promise, at: Date.now() });
  return promise;
}

export function useData<T>(key: string, fetcher: () => Promise<T>): T {
  return use(load(key, fetcher));
}

/** Warm the cache without suspending (e.g. on link hover). Errors are swallowed. */
export function prefetch<T>(key: string, fetcher: () => Promise<T>): void {
  load(key, fetcher).catch(() => undefined);
}

export function clearDataCache(): void {
  cache.clear();
}
