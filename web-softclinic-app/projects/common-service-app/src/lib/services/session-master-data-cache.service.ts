import { Injectable } from "@angular/core";

/**
 * Centralized in-memory cache for master / reference data and default user bootstrap calls.
 *
 * - **Session-scoped** (cleared on logout via `invalidateAll()`).
 * - **No PHI list rows** — use for facilities, user prefs, referrals OData, etc.
 * - **Invalidation**: call `invalidatePrefix('md:v1:userPrefs:')` after user preference
 *   updates; `invalidateAll()` on logout.
 *
 * Same HTTP call (same key) from any screen returns the same cached promise/value
 * until invalidated — reduces duplicate DB/API traffic across the app.
 */
@Injectable({ providedIn: "root" })
export class SessionMasterDataCacheService {
  private readonly store = new Map<
    string,
    { value: unknown; expiresAt: number }
  >();
  private readonly inflight = new Map<string, Promise<unknown>>();

  /**
   * @param ttlMs Default: no expiry this session. Use e.g. 3_600_000 for 1h if needed.
   */
  getOrFetch<T>(
    key: string,
    fetcher: () => Promise<T>,
    ttlMs: number = Number.POSITIVE_INFINITY,
  ): Promise<T> {
    const now = Date.now();
    const hit = this.store.get(key);
    if (hit && hit.expiresAt > now) {
      return Promise.resolve(hit.value as T);
    }
    if (hit) {
      this.store.delete(key);
    }

    let p = this.inflight.get(key);
    if (!p) {
      p = fetcher()
        .then((value) => {
          const expiresAt =
            ttlMs === Number.POSITIVE_INFINITY
              ? Number.MAX_SAFE_INTEGER
              : now + ttlMs;
          this.store.set(key, { value, expiresAt });
          this.inflight.delete(key);
          return value;
        })
        .catch((e) => {
          this.inflight.delete(key);
          throw e;
        });
      this.inflight.set(key, p);
    }
    return p as Promise<T>;
  }

  /** Remove one key or all keys starting with prefix (e.g. `md:v1:userPrefs:`). */
  invalidatePrefix(prefix: string): void {
    for (const k of [...this.store.keys()]) {
      if (k === prefix || k.startsWith(prefix)) {
        this.store.delete(k);
      }
    }
    for (const k of [...this.inflight.keys()]) {
      if (k === prefix || k.startsWith(prefix)) {
        this.inflight.delete(k);
      }
    }
  }

  invalidateAll(): void {
    this.store.clear();
    this.inflight.clear();
  }
}

/** Stable cache keys — include version segment when response shape changes. */
export const MasterDataCacheKeys = {
  facilityUserRole: (userId: string) => `md:v1:facilityRole:${userId}`,
  /** User preferences / system default facility (`/userpreferences/findbymodname` — shared across apps). */
  userPreferences: (userId: string) => `md:v1:userPrefs:${userId}`,
  /**
   * Referrals OData (`/referrals`). Same key from any library shares one session cache entry.
   */
  referralsOData: (
    filter: string,
    selector: string,
    skipDeleted: boolean = true,
  ) =>
    `md:v1:referrals:${skipDeleted ? "1" : "0"}:${encodeURIComponent(filter)}:${encodeURIComponent(selector)}`,
} as const;

/** Prefixes for bulk invalidation. */
export const MasterDataCachePrefixes = {
  all: "md:v1:",
  userPrefs: "md:v1:userPrefs:",
  facilityRole: "md:v1:facilityRole:",
  referrals: "md:v1:referrals:",
} as const;
