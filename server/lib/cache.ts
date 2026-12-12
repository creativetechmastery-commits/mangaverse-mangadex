interface Entry<T> {
  value: T;
  expires: number;
}

/** Small in-memory TTL cache with a size cap (oldest-first eviction). */
export class TtlCache<T> {
  private store = new Map<string, Entry<T>>();
  constructor(private maxEntries = 500) {}

  get(key: string): T | undefined {
    const hit = this.store.get(key);
    if (!hit) return undefined;
    if (hit.expires <= Date.now()) {
      this.store.delete(key);
      return undefined;
    }
    return hit.value;
  }

  set(key: string, value: T, ttlMs: number) {
    if (this.store.size >= this.maxEntries) {
      const oldest = this.store.keys().next().value;
      if (oldest !== undefined) this.store.delete(oldest);
    }
    this.store.delete(key);
    this.store.set(key, { value, expires: Date.now() + ttlMs });
  }

  delete(key: string) {
    this.store.delete(key);
  }

  clear() {
    this.store.clear();
  }

  get size() {
    return this.store.size;
  }
}

/**
 * Cache + in-flight de-duplication: concurrent callers asking for the same
 * key share one upstream request.
 */
export class CachedLoader<T> {
  private inflight = new Map<string, Promise<T>>();
  constructor(private cache: TtlCache<T>) {}

  async load(key: string, ttlMs: number, fetcher: () => Promise<T>): Promise<T> {
    const cached = this.cache.get(key);
    if (cached !== undefined) return cached;
    const pending = this.inflight.get(key);
    if (pending) return pending;

    const p = fetcher()
      .then((v) => {
        this.cache.set(key, v, ttlMs);
        return v;
      })
      .finally(() => this.inflight.delete(key));
    this.inflight.set(key, p);
    return p;
  }

  invalidate(key: string) {
    this.cache.delete(key);
  }

  /** Seed the cache with a value obtained elsewhere. */
  prime(key: string, value: T, ttlMs: number) {
    this.cache.set(key, value, ttlMs);
  }
}
