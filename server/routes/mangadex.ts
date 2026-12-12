import { Router, type Request, type Response, type NextFunction } from 'express';
import { Readable } from 'node:stream';
import type { MangaDexService } from '../services/mangadex.ts';
import { HttpError } from '../lib/errors.ts';
import type { ImageQuality } from '../../shared/mangadexTypes.ts';

const asyncH =
  (fn: (req: Request, res: Response) => Promise<void>) =>
  (req: Request, res: Response, next: NextFunction) =>
    fn(req, res).catch(next);

const intParam = (v: unknown, fallback: number) => {
  const n = Number.parseInt(String(v ?? ''), 10);
  return Number.isFinite(n) ? n : fallback;
};

const parseQuality = (v: unknown): ImageQuality => {
  if (v === undefined || v === 'data' || v === 'original') return 'data';
  if (v === 'data-saver' || v === 'dataSaver') return 'data-saver';
  throw new HttpError(400, 'quality must be "data" or "data-saver"', 'bad_request');
};

export function createMangaDexRouter(svc: MangaDexService) {
  const r = Router();

  // Search: /api/mangadex/search?title=Solo%20Leveling&limit=20
  r.get('/search', asyncH(async (req, res) => {
    const title = String(req.query.title ?? '').slice(0, 200);
    res.set('Cache-Control', 'public, max-age=60');
    res.json(await svc.searchManga(title, intParam(req.query.limit, 20), intParam(req.query.offset, 0)));
  }));

  // Home page featured titles
  r.get('/featured', asyncH(async (_req, res) => {
    res.set('Cache-Control', 'public, max-age=300');
    res.json({ items: await svc.getFeatured() });
  }));

  r.get('/manga/:mangaId', asyncH(async (req, res) => {
    res.set('Cache-Control', 'public, max-age=300');
    res.json(await svc.getMangaById(req.params.mangaId));
  }));

  r.get('/manga/:mangaId/chapters', asyncH(async (req, res) => {
    res.set('Cache-Control', 'public, max-age=60');
    res.json(
      await svc.getMangaChapters(req.params.mangaId, {
        limit: intParam(req.query.limit, 100),
        offset: intParam(req.query.offset, 0),
        order: req.query.order === 'asc' ? 'asc' : 'desc',
      }),
    );
  }));

  // Page list for a chapter (proxy URLs only)
  r.get('/chapter/:chapterId', asyncH(async (req, res) => {
    res.set('Cache-Control', 'no-store');
    res.json(await svc.getChapterImages(req.params.chapterId, parseQuality(req.query.quality)));
  }));

  // Image proxy: /api/mangadex/chapter/:chapterId/page/:pageNumber?quality=data|data-saver
  r.get('/chapter/:chapterId/page/:pageNumber', asyncH(async (req, res) => {
    const quality = parseQuality(req.query.quality);
    const page = await svc.fetchChapterPage(req.params.chapterId, Number(req.params.pageNumber), quality);

    res.status(200);
    res.set({
      'Content-Type': page.contentType,
      'Cache-Control': 'public, max-age=86400, immutable',
      'X-Content-Type-Options': 'nosniff',
    });
    const len = page.response.headers.get('content-length');
    if (len) res.set('Content-Length', len);

    let bytes = 0;
    const stream = Readable.fromWeb(page.response.body as any);
    stream.on('data', (c: Buffer) => (bytes += c.length));
    stream.on('end', () => page.report(true, bytes));
    stream.on('error', () => {
      page.report(false, bytes);
      res.destroy();
    });
    res.on('close', () => stream.destroy());
    stream.pipe(res);
  }));

  // Cover proxy: /api/mangadex/cover/:mangaId/:fileName?size=256|512|original
  r.get('/cover/:mangaId/:fileName', asyncH(async (req, res) => {
    const upstream = await svc.fetchCover(req.params.mangaId, req.params.fileName, String(req.query.size ?? '512'));
    res.set({
      'Content-Type': upstream.headers.get('content-type') ?? 'image/jpeg',
      'Cache-Control': 'public, max-age=604800, immutable',
      'X-Content-Type-Options': 'nosniff',
    });
    const stream = Readable.fromWeb(upstream.body as any);
    stream.on('error', () => res.destroy());
    res.on('close', () => stream.destroy());
    stream.pipe(res);
  }));

  return r;
}
