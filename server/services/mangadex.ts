import { config } from '../config.ts';
import { CachedLoader, TtlCache } from '../lib/cache.ts';
import { HttpError, assertUuid } from '../lib/errors.ts';
import { MangaDexClient } from '../lib/mangadexClient.ts';
import type {
  ImageQuality,
  MdChapter,
  MdChapterPages,
  MdManga,
  Paged,
} from '../../shared/mangadexTypes.ts';

// ---------- raw MangaDex shapes (only the fields we read) ----------
interface Rel {
  id: string;
  type: string;
  attributes?: Record<string, any>;
}
interface RawManga {
  id: string;
  attributes: Record<string, any>;
  relationships: Rel[];
}
interface RawChapter {
  id: string;
  attributes: Record<string, any>;
  relationships: Rel[];
}
interface ListResponse<T> {
  data: T[];
  total: number;
  limit: number;
  offset: number;
}
interface AtHomeResponse {
  baseUrl: string;
  chapter: { hash: string; data: string[]; dataSaver: string[] };
}

export const FEATURED_TITLES = ['Solo Leveling', 'Jujutsu Kaisen', 'One Piece'];

const pickLocalized = (obj: Record<string, string> | undefined, lang = 'en'): string => {
  if (!obj) return '';
  return obj[lang] ?? obj['en'] ?? Object.values(obj)[0] ?? '';
};

// ---------- normalizers ----------
export function normalizeManga(raw: RawManga): MdManga {
  const a = raw.attributes;
  const cover = raw.relationships.find((r) => r.type === 'cover_art')?.attributes?.fileName as string | undefined;
  const names = (type: string) =>
    raw.relationships.filter((r) => r.type === type && r.attributes?.name).map((r) => r.attributes!.name as string);

  const title = pickLocalized(a.title) || pickLocalized(a.altTitles?.[0]) || 'Untitled';
  const alt: string[] = (a.altTitles ?? []).flatMap((o: Record<string, string>) => Object.values(o));

  return {
    id: raw.id,
    title,
    altTitles: [...new Set(alt)].filter((t) => t !== title),
    description: pickLocalized(a.description),
    tags: (a.tags ?? []).map((t: any) => pickLocalized(t.attributes?.name)).filter(Boolean),
    status: a.status ?? 'unknown',
    contentRating: a.contentRating ?? 'safe',
    year: a.year ?? null,
    originalLanguage: a.originalLanguage ?? null,
    authors: names('author'),
    artists: names('artist'),
    coverUrl: cover ? `/api/mangadex/cover/${raw.id}/${cover}?size=512` : null,
  };
}

export function normalizeChapter(raw: RawChapter): MdChapter {
  const a = raw.attributes;
  return {
    id: raw.id,
    chapter: a.chapter ?? null,
    volume: a.volume ?? null,
    title: a.title || null,
    publishedAt: a.publishAt ?? a.createdAt,
    pages: a.pages ?? 0,
    translatedLanguage: a.translatedLanguage,
    groups: raw.relationships
      .filter((r) => r.type === 'scanlation_group' && r.attributes?.name)
      .map((r) => r.attributes!.name as string),
    externalUrl: a.externalUrl ?? null,
  };
}

// ---------- service ----------
export class MangaDexService {
  private searchCache = new CachedLoader(new TtlCache<Paged<MdManga>>(300));
  private mangaCache = new CachedLoader(new TtlCache<MdManga>(1000));
  private feedCache = new CachedLoader(new TtlCache<Paged<MdChapter>>(500));
  private atHomeCache = new CachedLoader(new TtlCache<AtHomeResponse>(500));
  private featuredCache = new CachedLoader(new TtlCache<MdManga[]>(2));

  constructor(public client = new MangaDexClient()) {}

  /** GET /manga?title=...&limit=20 */
  async searchManga(title: string, limit = 20, offset = 0): Promise<Paged<MdManga>> {
    const q = title.trim();
    if (!q) throw new HttpError(400, 'Missing search term', 'bad_request');
    limit = Math.min(Math.max(limit, 1), 50);
    offset = Math.max(offset, 0);
    const key = `${q.toLowerCase()}|${limit}|${offset}`;

    return this.searchCache.load(key, config.cacheTtl.searchMs, async () => {
      const res = await this.client.json<ListResponse<RawManga>>('/manga', {
        title: q,
        limit,
        offset,
        'order[relevance]': 'desc',
        'includes': ['cover_art', 'author', 'artist'],
        contentRating: config.mangadex.contentRatings,
        availableTranslatedLanguage: [config.mangadex.language],
      });
      // Seed the detail cache: search results already carry everything we show.
      const items = res.data.map(normalizeManga);
      items.forEach((m) => this.mangaCache.prime(m.id, m, config.cacheTtl.mangaMs));
      return { items, total: res.total, limit: res.limit, offset: res.offset };
    });
  }

  /** GET /manga/{id} */
  async getMangaById(mangaId: string): Promise<MdManga> {
    const id = assertUuid(mangaId, 'manga id');
    return this.mangaCache.load(id, config.cacheTtl.mangaMs, async () => {
      const res = await this.client.json<{ data: RawManga }>(`/manga/${id}`, {
        includes: ['cover_art', 'author', 'artist'],
      });
      return normalizeManga(res.data);
    });
  }

  /** GET /manga/{id}/feed?translatedLanguage[]=en&limit=100 */
  async getMangaChapters(
    mangaId: string,
    opts: { limit?: number; offset?: number; order?: 'asc' | 'desc' } = {},
  ): Promise<Paged<MdChapter>> {
    const id = assertUuid(mangaId, 'manga id');
    const limit = Math.min(Math.max(opts.limit ?? 100, 1), 500);
    const offset = Math.max(opts.offset ?? 0, 0);
    const order = opts.order === 'asc' ? 'asc' : 'desc';
    const key = `${id}|${limit}|${offset}|${order}`;

    return this.feedCache.load(key, config.cacheTtl.feedMs, async () => {
      const res = await this.client.json<ListResponse<RawChapter>>(`/manga/${id}/feed`, {
        translatedLanguage: [config.mangadex.language],
        limit,
        offset,
        'order[volume]': order,
        'order[chapter]': order,
        includes: ['scanlation_group'],
        contentRating: config.mangadex.contentRatings,
        includeExternalUrl: 1,
        includeEmptyPages: 1,
      });
      return { items: res.data.map(normalizeChapter), total: res.total, limit: res.limit, offset: res.offset };
    });
  }

  /** GET /at-home/server/{chapterId} — cached; `force` drops a stale entry first. */
  private getAtHome(chapterId: string, force = false): Promise<AtHomeResponse> {
    if (force) this.atHomeCache.invalidate(chapterId);
    return this.atHomeCache.load(chapterId, config.cacheTtl.atHomeMs, () =>
      this.client.json<AtHomeResponse>(`/at-home/server/${chapterId}`, undefined, { atHome: true }),
    );
  }

  /** Page list for the reader, as same-origin proxy URLs. */
  async getChapterImages(chapterId: string, quality: ImageQuality = 'data'): Promise<MdChapterPages> {
    const id = assertUuid(chapterId, 'chapter id');
    const info = await this.getAtHome(id);
    const files = quality === 'data-saver' ? info.chapter.dataSaver : info.chapter.data;
    return {
      chapterId: id,
      quality,
      pageCount: files.length,
      pages: files.map((_, i) => `/api/mangadex/chapter/${id}/page/${i + 1}?quality=${quality}`),
    };
  }

  /**
   * Fetch one page image from MangaDex@Home. If the cached server URL has
   * expired or the node fails, ask MangaDex for a fresh server and retry once.
   */
  async fetchChapterPage(chapterId: string, pageNumber: number, quality: ImageQuality) {
    const id = assertUuid(chapterId, 'chapter id');
    if (!Number.isInteger(pageNumber) || pageNumber < 1) throw new HttpError(400, 'Invalid page number', 'bad_request');

    let lastStatus = 0;
    for (let attempt = 0; attempt < 2; attempt++) {
      const info = await this.getAtHome(id, attempt > 0);
      const files = quality === 'data-saver' ? info.chapter.dataSaver : info.chapter.data;
      const file = files[pageNumber - 1];
      if (!file) throw new HttpError(404, 'Page does not exist', 'not_found');

      const url = `${info.baseUrl}/${quality}/${info.chapter.hash}/${file}`;
      const started = Date.now();
      // Only MD@H nodes (not MangaDex's own uploads host) want success/failure reports.
      const reportable = !new URL(info.baseUrl).hostname.endsWith('mangadex.org');

      let res: Response;
      try {
        res = await this.client.rawGet(url);
      } catch {
        if (reportable) this.client.reportImage({ url, success: false, bytes: 0, duration: Date.now() - started, cached: false });
        lastStatus = 0;
        continue; // refresh server list and retry
      }

      if (res.ok && res.body) {
        const contentType = res.headers.get('content-type') ?? '';
        if (!contentType.startsWith('image/')) throw new HttpError(502, 'Unexpected upstream content', 'upstream_error');
        return {
          response: res,
          contentType,
          report: (success: boolean, bytes: number) => {
            if (reportable)
              this.client.reportImage({
                url,
                success,
                bytes,
                duration: Date.now() - started,
                cached: (res.headers.get('x-cache') ?? '').startsWith('HIT'),
              });
          },
        };
      }

      lastStatus = res.status;
      res.body?.cancel().catch(() => {});
      if (reportable) this.client.reportImage({ url, success: false, bytes: 0, duration: Date.now() - started, cached: false });
      // 403/404/410/5xx on an MD@H URL usually means the token or node expired → refresh.
      if (![0, 403, 404, 410].includes(lastStatus) && lastStatus < 500) break;
    }
    throw new HttpError(502, `Page image unavailable (${lastStatus || 'network'})`, 'upstream_error');
  }

  /** Cover image bytes from uploads.mangadex.org (size: 256 | 512 | original). */
  async fetchCover(mangaId: string, fileName: string, size: string) {
    const id = assertUuid(mangaId, 'manga id');
    if (!/^[a-z0-9-]+\.(jpg|jpeg|png|webp|gif)$/i.test(fileName)) throw new HttpError(400, 'Invalid cover file', 'bad_request');
    const suffix = size === '256' || size === '512' ? `.${size}.jpg` : '';
    const res = await this.client.rawGet(`${config.mangadex.uploadsBase}/covers/${id}/${fileName}${suffix}`);
    if (!res.ok || !res.body) {
      res.body?.cancel().catch(() => {});
      throw new HttpError(res.status === 404 ? 404 : 502, 'Cover unavailable', res.status === 404 ? 'not_found' : 'upstream_error');
    }
    return res;
  }

  /** Solo Leveling, Jujutsu Kaisen, One Piece — best match for each title. */
  getFeatured(): Promise<MdManga[]> {
    return this.featuredCache.load('featured', config.cacheTtl.mangaMs, async () => {
      const out: MdManga[] = [];
      for (const title of FEATURED_TITLES) {
        const { items } = await this.searchManga(title, 5);
        const norm = (s: string) => s.toLowerCase().replace(/[^a-z0-9]/g, '');
        const exact = items.find((m) => norm(m.title) === norm(title) || m.altTitles.some((t) => norm(t) === norm(title)));
        const best = exact ?? items[0];
        if (best) out.push(best);
      }
      return out;
    });
  }
}

export const mangadex = new MangaDexService();
