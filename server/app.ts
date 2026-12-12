import express, { type NextFunction, type Request, type Response } from 'express';
import { config } from './config.ts';
import { HttpError } from './lib/errors.ts';
import { ClientLimiter } from './lib/rateLimiter.ts';
import { createMangaDexRouter } from './routes/mangadex.ts';
import { mangadex, type MangaDexService } from './services/mangadex.ts';

export function createApp(svc: MangaDexService = mangadex) {
  const app = express();
  app.disable('x-powered-by');
  app.set('trust proxy', 1);

  // Basic security headers (no extra dependency).
  app.use((_req, res, next) => {
    res.set({
      'X-Content-Type-Options': 'nosniff',
      'Referrer-Policy': 'strict-origin-when-cross-origin',
      'X-Frame-Options': 'SAMEORIGIN',
    });
    next();
  });

  // Protect this server (and indirectly our MangaDex quota) from a single noisy client.
  const apiLimiter = new ClientLimiter(config.clientRateLimit.apiMax, config.clientRateLimit.windowMs);
  const imageLimiter = new ClientLimiter(config.clientRateLimit.imageMax, config.clientRateLimit.windowMs);
  app.use('/api', (req: Request, res: Response, next: NextFunction) => {
    const isImage = /\/(page\/\d+|cover\/)/.test(req.path);
    const verdict = (isImage ? imageLimiter : apiLimiter).check(`${isImage ? 'i' : 'a'}:${req.ip}`);
    if (!verdict.ok) {
      res.set('Retry-After', String(verdict.retryAfterSec));
      return next(new HttpError(429, 'Too many requests, slow down', 'rate_limited', verdict.retryAfterSec));
    }
    next();
  });

  app.get('/api/health', (_req, res) => {
    res.json({ ok: true });
  });
  app.use('/api/mangadex', createMangaDexRouter(svc));
  app.use('/api', (_req, _res, next) => next(new HttpError(404, 'Unknown API route', 'not_found')));

  // Central error handler: consistent JSON, no stack traces / upstream internals.
  app.use((err: unknown, _req: Request, res: Response, _next: NextFunction) => {
    if (res.headersSent) return res.destroy();
    const e = err instanceof HttpError ? err : new HttpError(500, 'Internal server error', 'internal');
    if (!(err instanceof HttpError)) console.error('[api] unexpected error:', err);
    if (e.retryAfterSec) res.set('Retry-After', String(e.retryAfterSec));
    res.status(e.status).json({ error: { code: e.code, message: e.message, retryAfterSec: e.retryAfterSec } });
  });

  return app;
}
