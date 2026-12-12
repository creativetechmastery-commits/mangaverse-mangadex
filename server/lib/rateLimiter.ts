/**
 * Sliding-window limiter for *outgoing* MangaDex calls.
 * `acquire()` resolves when a slot is free, queueing callers in FIFO order.
 */
export class SlidingWindowLimiter {
  private stamps: number[] = [];
  private queue: Array<() => void> = [];
  private timer: NodeJS.Timeout | null = null;

  constructor(
    private max: number,
    private windowMs: number,
    private now: () => number = Date.now,
  ) {}

  acquire(): Promise<void> {
    return new Promise((resolve) => {
      this.queue.push(resolve);
      this.pump();
    });
  }

  private pump() {
    if (this.timer) return;
    const t = this.now();
    this.stamps = this.stamps.filter((s) => t - s < this.windowMs);

    while (this.queue.length && this.stamps.length < this.max) {
      this.stamps.push(t);
      this.queue.shift()!();
    }

    if (this.queue.length) {
      const wait = Math.max(5, this.windowMs - (t - this.stamps[0]));
      this.timer = setTimeout(() => {
        this.timer = null;
        this.pump();
      }, wait);
    }
  }
}

/** Fixed-window per-client limiter for *incoming* requests (Express middleware helper). */
export class ClientLimiter {
  private hits = new Map<string, { count: number; resetAt: number }>();

  constructor(private max: number, private windowMs: number) {
    setInterval(() => {
      const t = Date.now();
      for (const [k, v] of this.hits) if (v.resetAt <= t) this.hits.delete(k);
    }, windowMs).unref();
  }

  check(key: string): { ok: boolean; retryAfterSec: number } {
    const t = Date.now();
    const cur = this.hits.get(key);
    if (!cur || cur.resetAt <= t) {
      this.hits.set(key, { count: 1, resetAt: t + this.windowMs });
      return { ok: true, retryAfterSec: 0 };
    }
    cur.count += 1;
    return { ok: cur.count <= this.max, retryAfterSec: Math.ceil((cur.resetAt - t) / 1000) };
  }
}
