# MangaVerse × MangaDex — plan & reference

## Architecture

```
 Browser (React/Vite)                 MangaVerse server (Express)                      MangaDex
 ───────────────────                  ─────────────────────────────────                ────────
 SearchPage / Modal ──┐               /api/mangadex/*  (routes)                        api.mangadex.org
 FeaturedManga        ├─ same origin─▶   │ validate ids/params (UUID, enum, int)         ├─ /manga
 MdMangaDetailModal   │  JSON + images   ▼                                              ├─ /manga/{id}
 MdReaderModal ◀──────┘               services/mangadex.ts                              ├─ /manga/{id}/feed
   <img src="/api/…/page/N">             │ TTL cache + in-flight de-dupe                 └─ /at-home/server/{chapterId}
                                         ▼                                             MangaDex@Home node(s)
                                      lib/mangadexClient.ts                              └─ {baseUrl}/{data|data-saver}/{hash}/{file}
                                         │ throttle (4/s, 35/min at-home)              uploads.mangadex.org
                                         │ 429 → Retry-After / exp. backoff              └─ /covers/{mangaId}/{file}
                                         ▼ retry 5xx / network errors
```

The browser only ever talks to our origin. It never receives a MangaDex image URL or an MD@H base URL.

## Folder structure

```
server/
  index.ts              boot: Express + (dev) Vite middleware / (prod) static dist
  app.ts                security headers, per-client rate limit, error handler
  config.ts             env → typed config
  routes/mangadex.ts    HTTP routes + image streaming
  services/mangadex.ts  searchManga, getMangaById, getMangaChapters, getChapterImages, fetchChapterPage, fetchCover, getFeatured
  lib/mangadexClient.ts HTTP client: throttling, 429 backoff, MD@H reports
  lib/cache.ts          TtlCache + CachedLoader (de-dupe)
  lib/rateLimiter.ts    SlidingWindowLimiter (outgoing), ClientLimiter (incoming)
  __tests__/            node:test suite (mocked MangaDex)
shared/mangadexTypes.ts DTOs shared by server and frontend
src/api/mangadex.ts     typed fetch client for our API
src/hooks/useAsync.ts   useAsync (abortable), useDebouncedValue
src/components/mangadex/ MangaCard, FeaturedManga, SearchPage, MdMangaDetailModal, MdReaderModal, States
src/components/SearchModal.tsx  navbar quick search (debounced, MangaDex-backed)
```

## API routes (ours)

| Route | Calls MangaDex | Notes |
|---|---|---|
| `GET /api/mangadex/search?title=&limit=20&offset=` | `GET /manga?title=…&includes[]=cover_art…` | cached 5 min |
| `GET /api/mangadex/featured` | 3× search (Solo Leveling, Jujutsu Kaisen, One Piece) | cached 1 h |
| `GET /api/mangadex/manga/:id` | `GET /manga/{id}` | cached 1 h; seeded by search |
| `GET /api/mangadex/manga/:id/chapters?limit=100&offset=&order=desc\|asc` | `GET /manga/{id}/feed?translatedLanguage[]=en&limit=100` | includes scanlation group credits |
| `GET /api/mangadex/chapter/:id?quality=data\|data-saver` | `GET /at-home/server/{id}` | returns proxy page URLs only |
| `GET /api/mangadex/chapter/:id/page/:n?quality=…` | MD@H image | streamed; 1 refresh+retry on expiry |
| `GET /api/mangadex/cover/:mangaId/:file?size=256\|512\|original` | uploads.mangadex.org | filename whitelisted |

Errors are JSON: `{ "error": { "code", "message", "retryAfterSec?" } }` (`bad_request` 400, `not_found` 404, `rate_limited` 429, `upstream_*` 502).

## Rate-limit & error strategy

- **Outgoing:** sliding-window queue at 4 req/s (MangaDex ≈5/s) and 35/min for `/at-home/server` (limit 40/min).
- **429 / 502 / 503 / 504:** wait for `Retry-After` / `X-RateLimit-Retry-After` if sent, else 0.5 s × 2ⁿ ±25 % jitter (cap 30 s), up to 4 retries, then surface `rate_limited` with `Retry-After` to the browser.
- **Caching** keeps most browsing off the API; concurrent identical requests share one upstream call.
- **Expired at-home URLs:** a 403/404/410/5xx or network failure on a page drops the cached at-home entry, requests a fresh server and retries once. Failures/successes on MD@H nodes are reported to `POST /report`, as MangaDex requests.
- **Incoming:** per-IP limits (API 120/min, images 600/min) protect the proxy.
- **Frontend:** skeletons while loading, empty states, error cards with Retry, per-page image retry, abortable requests.

## Compliance

Credit line in footer, detail modal and end of every chapter; scanlation group shown on each chapter; link back to the MangaDex title page; no ads/paywalls. Official-publisher chapters (`externalUrl`) link out instead of being proxied. For removal requests, act promptly on any from MangaDex or a group, and keep a working contact address in `MANGADEX_USER_AGENT` and on your site.

## Example requests

Upstream (what the server sends):
```
GET https://api.mangadex.org/manga?title=Solo%20Leveling&limit=5
GET https://api.mangadex.org/manga?title=Jujutsu%20Kaisen&limit=5
GET https://api.mangadex.org/manga?title=One%20Piece&limit=5
```
Through MangaVerse:
```
curl 'http://localhost:3000/api/mangadex/search?title=Solo%20Leveling&limit=5'
curl 'http://localhost:3000/api/mangadex/search?title=Jujutsu%20Kaisen&limit=5'
curl 'http://localhost:3000/api/mangadex/search?title=One%20Piece&limit=5'
curl 'http://localhost:3000/api/mangadex/manga/<mangaId>/chapters?limit=100'
curl 'http://localhost:3000/api/mangadex/chapter/<chapterId>?quality=data-saver'
curl -o p1.jpg 'http://localhost:3000/api/mangadex/chapter/<chapterId>/page/1?quality=data'
```

## Run

```
npm install
cp .env.example .env.local   # set MANGADEX_USER_AGENT
npm run dev                  # http://localhost:3000
npm test                     # backend tests (mocked MangaDex)
npm run build && npm start   # production
```
