import { config } from '../config.ts';
import { HttpError } from './errors.ts';
import { SlidingWindowLimiter } from './rateLimiter.ts';

export type Query = Record<string, string | number | boolean | Array<string | number> | undefined>;

export function buildQuery(query: Query = {}): string {
  const p = new URLSearchParams();
  for (const [k, v] of Object.entries(query)) {
    if (v === undefined) continue;
    if (Array.isArray(v)) v.forEach((item) => p.append(`${k}[]`, String(item)));
    else p.append(k, String(v));
  }
  const s = p.toString();
  return s ? `?${s}` : '';
}

/** Parse Retry-After (seconds | HTTP date) or MangaDex's X-RateLimit-Retry-After (unix seconds). */
export function retryAfterMs(res: Pick<Response, 'headers'>, now = Date.now()): number | null {
  const ra = res.headers.get('retry-after');
  if (ra) {
    const secs = Number(ra);
    if (Number.isFinite(secs)) return Math.max(0, secs * 1000);
    const date = Date.parse(ra);
    if (!Number.isNaN(date)) return Math.max(0, date - now);
  }
  const mdRa = Number(res.headers.get('x-ratelimit-retry-after'));
  if (Number.isFinite(mdRa) && mdRa > 0) return Math.max(0, mdRa * 1000 - now);
  return null;
}

export interface ClientDeps {
  fetchImpl?: typeof fetch;
  sleep?: (ms: number) => Promise<void>;
  random?: () => number;
}

const MAX_BACKOFF_MS = 30_000;

export class MangaDexClient {
  private general: SlidingWindowLimiter;
  private atHome: SlidingWindowLimiter;
  private fetchImpl: typeof fetch;
  private sleep: (ms: number) => Promise<void>;
  private random: () => number;

  constructor(deps: ClientDeps = {}) {
    this.general = new SlidingWindowLimiter(config.rateLimit.apiPerSecond, 1000);
    this.atHome = new SlidingWindowLimiter(config.rateLimit.atHomePerMinute, 60_000);
    this.fetchImpl = deps.fetchImpl ?? fetch;
    this.sleep = deps.sleep ?? ((ms) => new Promise((r) => setTimeout(r, ms)));
    this.random = deps.random ?? Math.random;
  }

  /** JSON request to the MangaDex API with throttling, 429 handling and retries. */
  async json<T>(path: string, query?: Query, opts: { atHome?: boolean } = {}): Promise<T> {
    const url = `${config.mangadex.apiBase}${path}${buildQuery(query)}`;
    const { maxRetries, baseBackoffMs } = config.rateLimit;
    let lastErr: unknown;

    for (let attempt = 0; attempt <= maxRetries; attempt++) {
      await this.general.acquire();
      if (opts.atHome) await this.atHome.acquire();

      try {
        const res = await this.fetchImpl(url, {
          headers: { 'User-Agent': config.mangadex.userAgent, Accept: 'application/json' },
          signal: AbortSignal.timeout(15_000),
        });

        if (res.ok) return (await res.json()) as T;

        // 429: wait as long as MangaDex asks, otherwise exponential backoff.
        if (res.status === 429 || res.status === 502 || res.status === 503 || res.status === 504) {
          const hinted = retryAfterMs(res);
          const backoff = baseBackoffMs * 2 ** attempt * (0.75 + this.random() * 0.5);
          const wait = Math.min(MAX_BACKOFF_MS, hinted ?? backoff);
          lastErr = new HttpError(
            res.status === 429 ? 429 : 502,
            res.status === 429 ? 'MangaDex rate limit reached' : 'MangaDex is temporarily unavailable',
            res.status === 429 ? 'rate_limited' : 'upstream_unavailable',
            Math.ceil(wait / 1000),
          );
          if (attempt === maxRetries) break;
          await this.sleep(wait);
          continue;
        }

        if (res.status === 404) throw new HttpError(404, 'Not found on MangaDex', 'not_found');
        if (res.status === 400) throw new HttpError(400, 'MangaDex rejected the request', 'bad_request');
        throw new HttpError(502, `MangaDex responded with ${res.status}`, 'upstream_error');
      } catch (err) {
        if (err instanceof HttpError) throw err;
        // Network error / timeout: retry with backoff.
        lastErr = new HttpError(502, 'Could not reach MangaDex', 'upstream_unreachable');
        if (attempt === maxRetries) break;
        await this.sleep(baseBackoffMs * 2 ** attempt * (0.75 + this.random() * 0.5));
      }
    }
    throw lastErr instanceof HttpError ? lastErr : new HttpError(502, 'MangaDex request failed');
  }

  /** Raw GET for image bytes (MangaDex@Home / uploads hosts are not API-rate-limited). */
  rawGet(url: string, timeoutMs = 20_000): Promise<Response> {
    return this.fetchImpl(url, {
      headers: { 'User-Agent': config.mangadex.userAgent },
      signal: AbortSignal.timeout(timeoutMs),
    });
  }

  /** MangaDex asks clients to report MD@H image outcomes. Fire-and-forget. */
  reportImage(info: { url: string; success: boolean; bytes: number; duration: number; cached: boolean }) {
    this.fetchImpl(`${config.mangadex.apiBase}/report`, {
      method: 'POST',
      headers: { 'User-Agent': config.mangadex.userAgent, 'Content-Type': 'application/json' },
      body: JSON.stringify(info),
      signal: AbortSignal.timeout(5_000),
    }).catch(() => {});
  }
}
