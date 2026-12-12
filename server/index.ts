import express from 'express';
import path from 'node:path';
import { config } from './config.ts';
import { createApp } from './app.ts';

async function main() {
  const app = createApp();

  if (config.isProd) {
    const dist = path.resolve(process.cwd(), 'dist');
    app.use(express.static(dist, { maxAge: '1h', index: false }));
    app.get('*', (_req, res) => res.sendFile(path.join(dist, 'index.html')));
  } else {
    // Dev: serve the Vite app from the same origin so /api needs no CORS or proxy.
    const { createServer } = await import('vite');
    const vite = await createServer({ server: { middlewareMode: true }, appType: 'spa' });
    app.use(vite.middlewares);
  }

  app.listen(config.port, '0.0.0.0', () => {
    console.log(`MangaVerse running on http://localhost:${config.port} (${config.isProd ? 'production' : 'development'})`);
  });
}

main().catch((err) => {
  console.error(err);
  process.exit(1);
});
