import 'dotenv/config';

const list = (v: string | undefined, fallback: string[]) =>
  v && v.trim() ? v.split(',').map((s) => s.trim()).filter(Boolean) : fallback;

const num = (v: string | undefined, fallback: number) => {
  const n = Number(v);
  return Number.isFinite(n) && n > 0 ? n : fallback;
};

export const config = {
  port: num(process.env.PORT, 3000),
  isProd: process.env.NODE_ENV === 'production',

  mangadex: {
    apiBase: process.env.MANGADEX_API_BASE || 'https://api.mangadex.org',
    uploadsBase: process.env.MANGADEX_UPLOADS_BASE || 'https://uploads.mangadex.org',
    // MangaDex requires a descriptive, non-spoofed User-Agent.
    userAgent: process.env.MANGADEX_USER_AGENT || 'MangaVerse/1.0 (+https://example.com/contact)',
    // Content ratings shown on the site. Add "erotica" at your own discretion.
    contentRatings: list(process.env.MANGADEX_CONTENT_RATINGS, ['safe', 'suggestive']),
    language: process.env.MANGADEX_LANGUAGE || 'en',
  },

  // MangaDex limit: ~5 req/s per IP overall, 40 req/min on /at-home/server.
  // Stay safely below both.
  rateLimit: {
    apiPerSecond: num(process.env.MANGADEX_REQS_PER_SECOND, 4),
    atHomePerMinute: num(process.env.MANGADEX_ATHOME_PER_MINUTE, 35),
    maxRetries: num(process.env.MANGADEX_MAX_RETRIES, 4),
    baseBackoffMs: num(process.env.MANGADEX_BACKOFF_MS, 500),
  },

  cacheTtl: {
    searchMs: num(process.env.CACHE_SEARCH_TTL_SEC, 300) * 1000,
    mangaMs: num(process.env.CACHE_MANGA_TTL_SEC, 3600) * 1000,
    feedMs: num(process.env.CACHE_FEED_TTL_SEC, 300) * 1000,
    // MangaDex@Home base URLs are valid ~15 min; refresh well before that.
    atHomeMs: num(process.env.CACHE_ATHOME_TTL_SEC, 600) * 1000,
  },

  // Protects *this* server from a single abusive client.
  clientRateLimit: {
    windowMs: 60_000,
    apiMax: num(process.env.CLIENT_API_MAX_PER_MIN, 120),
    imageMax: num(process.env.CLIENT_IMAGE_MAX_PER_MIN, 600),
  },
};

export type Config = typeof config;
