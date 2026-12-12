import { test } from 'node:test';
import assert from 'node:assert/strict';
import type { AddressInfo } from 'node:net';
import { createApp } from '../app.ts';
import { MangaDexClient, retryAfterMs, buildQuery } from '../lib/mangadexClient.ts';
import { MangaDexService } from '../services/mangadex.ts';

const MANGA_ID = '32d76d19-8a05-4db0-9fc2-e0b0648fe9d0';
const CHAPTER_ID = '11111111-2222-4333-8444-555555555555';
const PNG = Buffer.from('89504e470d0a1a0a', 'hex');

const rawManga = {
  id: MANGA_ID,
  attributes: {
    title: { en: 'Solo Leveling' },
    altTitles: [{ ja: '나 혼자만 레벨업' }, { en: 'Only I Level Up' }],
    description: { en: 'A weak hunter levels up.' },
    status: 'completed',
    contentRating: 'suggestive',
    year: 2018,
    originalLanguage: 'ko',
    tags: [{ attributes: { name: { en: 'Action' } } }, { attributes: { name: { en: 'Fantasy' } } }],
  },
  relationships: [
    { id: 'c1', type: 'cover_art', attributes: { fileName: 'abc-123.jpg' } },
    { id: 'a1', type: 'author', attributes: { name: 'Chugong' } },
    { id: 'a2', type: 'artist', attributes: { name: 'DUBU' } },
  ],
};

interface Call { url: string; method: string }

function makeFetch(handler: (url: URL, call: Call, n: number) => Response | Promise<Response>) {
  const calls: Call[] = [];
  const counts = new Map<string, number>();
  const fn = (async (input: any, init?: any) => {
    const url = new URL(String(input));
    const call = { url: url.toString(), method: init?.method ?? 'GET' };
    calls.push(call);
    const k = `${call.method} ${url.origin}${url.pathname}`;
    const n = (counts.get(k) ?? 0) + 1;
    counts.set(k, n);
    return handler(url, call, n);
  }) as typeof fetch;
  return { fn, calls };
}

const json = (body: unknown, status = 200, headers: Record<string, string> = {}) =>
  new Response(JSON.stringify(body), { status, headers: { 'content-type': 'application/json', ...headers } });

const noSleep = { sleep: async () => {}, random: () => 0.5 };

test('buildQuery formats array params as key[]=value', () => {
  assert.equal(
    buildQuery({ title: 'One Piece', limit: 5, translatedLanguage: ['en'] }),
    '?title=One+Piece&limit=5&translatedLanguage%5B%5D=en',
  );
});

test('retryAfterMs reads Retry-After seconds and X-RateLimit-Retry-After timestamps', () => {
  assert.equal(retryAfterMs({ headers: new Headers({ 'retry-after': '3' }) }), 3000);
  assert.equal(retryAfterMs({ headers: new Headers({ 'x-ratelimit-retry-after': '110' }) }, 100_000), 10_000);
  assert.equal(retryAfterMs({ headers: new Headers() }), null);
});

test('searchManga normalizes the response, proxies covers, and caches', async () => {
  const { fn, calls } = makeFetch(() => json({ data: [rawManga], total: 1, limit: 20, offset: 0 }));
  const svc = new MangaDexService(new MangaDexClient({ fetchImpl: fn, ...noSleep }));

  const a = await svc.searchManga('Solo Leveling');
  const b = await svc.searchManga('solo leveling'); // cache hit (case-insensitive)

  assert.equal(calls.length, 1);
  assert.deepEqual(a, b);
  const m = a.items[0];
  assert.equal(m.title, 'Solo Leveling');
  assert.deepEqual(m.altTitles, ['나 혼자만 레벨업', 'Only I Level Up']);
  assert.deepEqual(m.tags, ['Action', 'Fantasy']);
  assert.deepEqual(m.authors, ['Chugong']);
  assert.equal(m.coverUrl, `/api/mangadex/cover/${MANGA_ID}/abc-123.jpg?size=512`);
  assert.ok(!JSON.stringify(a).includes('uploads.mangadex.org'));
  const sent = new URL(calls[0].url);
  assert.equal(sent.searchParams.get('title'), 'Solo Leveling');
  assert.equal(sent.searchParams.get('limit'), '20');
  assert.deepEqual(sent.searchParams.getAll('includes[]'), ['cover_art', 'author', 'artist']);
});

test('search results seed the manga detail cache', async () => {
  const { fn, calls } = makeFetch(() => json({ data: [rawManga], total: 1, limit: 20, offset: 0 }));
  const svc = new MangaDexService(new MangaDexClient({ fetchImpl: fn, ...noSleep }));
  await svc.searchManga('Solo Leveling');
  const m = await svc.getMangaById(MANGA_ID);
  assert.equal(m.title, 'Solo Leveling');
  assert.equal(calls.length, 1);
});

test('429 responses are retried honoring Retry-After, then succeed', async () => {
  const sleeps: number[] = [];
  const { fn, calls } = makeFetch((_u, _c, n) =>
    n < 3 ? json({}, 429, { 'retry-after': '2' }) : json({ data: rawManga }),
  );
  const svc = new MangaDexService(new MangaDexClient({ fetchImpl: fn, sleep: async (ms) => void sleeps.push(ms), random: () => 0.5 }));
  const m = await svc.getMangaById(MANGA_ID);
  assert.equal(m.id, MANGA_ID);
  assert.equal(calls.length, 3);
  assert.deepEqual(sleeps, [2000, 2000]);
});

test('429 without a hint uses exponential backoff and eventually surfaces rate_limited', async () => {
  const sleeps: number[] = [];
  const { fn, calls } = makeFetch(() => json({}, 429));
  const svc = new MangaDexService(new MangaDexClient({ fetchImpl: fn, sleep: async (ms) => void sleeps.push(ms), random: () => 0.5 }));
  await assert.rejects(svc.getMangaById(MANGA_ID), (e: any) => e.status === 429 && e.code === 'rate_limited');
  assert.equal(calls.length, 5); // 1 + 4 retries
  assert.deepEqual(sleeps, [500, 1000, 2000, 4000]);
});

test('invalid ids are rejected before any upstream call', async () => {
  const { fn, calls } = makeFetch(() => json({}));
  const svc = new MangaDexService(new MangaDexClient({ fetchImpl: fn, ...noSleep }));
  await assert.rejects(svc.getMangaById('../../etc/passwd'), (e: any) => e.status === 400);
  await assert.rejects(svc.getChapterImages('nope'), (e: any) => e.status === 400);
  assert.equal(calls.length, 0);
});

test('chapter feed is normalized with scanlation group credits and external URLs', async () => {
  const { fn, calls } = makeFetch(() =>
    json({
      total: 2, limit: 100, offset: 0,
      data: [
        { id: CHAPTER_ID, attributes: { chapter: '12', volume: '2', title: 'Arise', publishAt: '2024-01-02T00:00:00+00:00', pages: 3, translatedLanguage: 'en' },
          relationships: [{ id: 'g', type: 'scanlation_group', attributes: { name: 'Cool Scans' } }] },
        { id: 'a'.repeat(8) + '-aaaa-4aaa-8aaa-' + 'a'.repeat(12), attributes: { chapter: '13', title: '', publishAt: '2024-01-09T00:00:00+00:00', pages: 0, translatedLanguage: 'en', externalUrl: 'https://mangaplus.shueisha.co.jp/viewer/1' }, relationships: [] },
      ],
    }),
  );
  const svc = new MangaDexService(new MangaDexClient({ fetchImpl: fn, ...noSleep }));
  const res = await svc.getMangaChapters(MANGA_ID);
  assert.equal(res.total, 2);
  assert.deepEqual(res.items[0].groups, ['Cool Scans']);
  assert.equal(res.items[0].pages, 3);
  assert.equal(res.items[1].externalUrl, 'https://mangaplus.shueisha.co.jp/viewer/1');
  const sent = new URL(calls[0].url);
  assert.equal(sent.pathname, `/manga/${MANGA_ID}/feed`);
  assert.deepEqual(sent.searchParams.getAll('translatedLanguage[]'), ['en']);
  assert.equal(sent.searchParams.get('limit'), '100');
});

// ---- image proxy through the real Express app ----

function atHomeFixture(baseUrl: string) {
  return {
    baseUrl,
    chapter: { hash: 'hash123', data: ['1-a.png', '2-b.png'], dataSaver: ['1-a.jpg', '2-b.jpg'] },
  };
}

async function withServer(svc: MangaDexService, fn: (base: string) => Promise<void>) {
  const server = createApp(svc).listen(0);
  try {
    await fn(`http://127.0.0.1:${(server.address() as AddressInfo).port}`);
  } finally {
    server.close();
  }
}

test('image proxy streams original and data-saver pages without exposing upstream URLs', async () => {
  const { fn, calls } = makeFetch((url) => {
    if (url.pathname.startsWith('/at-home/server/')) return json(atHomeFixture('https://node1.mangadex.network'));
    if (url.hostname === 'node1.mangadex.network') return new Response(PNG, { headers: { 'content-type': 'image/png' } });
    return json({}, 500);
  });
  const svc = new MangaDexService(new MangaDexClient({ fetchImpl: fn, ...noSleep }));

  await withServer(svc, async (base) => {
    const list = await (await fetch(`${base}/api/mangadex/chapter/${CHAPTER_ID}?quality=data-saver`)).json();
    assert.equal(list.pageCount, 2);
    assert.equal(list.pages[0], `/api/mangadex/chapter/${CHAPTER_ID}/page/1?quality=data-saver`);
    assert.ok(!JSON.stringify(list).includes('mangadex.network'));

    const orig = await fetch(`${base}/api/mangadex/chapter/${CHAPTER_ID}/page/1?quality=data`);
    assert.equal(orig.status, 200);
    assert.equal(orig.headers.get('content-type'), 'image/png');
    assert.deepEqual(Buffer.from(await orig.arrayBuffer()), PNG);

    await (await fetch(`${base}/api/mangadex/chapter/${CHAPTER_ID}/page/2?quality=data-saver`)).arrayBuffer();
  });

  const imageUrls = calls.map((c) => c.url).filter((u) => u.includes('node1.'));
  assert.deepEqual(imageUrls, [
    'https://node1.mangadex.network/data/hash123/1-a.png',
    'https://node1.mangadex.network/data-saver/hash123/2-b.jpg',
  ]);
  assert.equal(calls.filter((c) => c.url.includes('/at-home/server/')).length, 1); // cached
});

test('expired MD@H URL: proxy requests a fresh server and retries, reporting the failure', async () => {
  let atHomeCalls = 0;
  const { fn, calls } = makeFetch((url, call) => {
    if (url.pathname.startsWith('/at-home/server/')) {
      atHomeCalls++;
      return json(atHomeFixture(atHomeCalls === 1 ? 'https://old.mangadex.network' : 'https://fresh.mangadex.network'));
    }
    if (call.method === 'POST' && url.pathname === '/report') return new Response(null, { status: 200 });
    if (url.hostname === 'old.mangadex.network') return new Response('expired', { status: 403 });
    if (url.hostname === 'fresh.mangadex.network') return new Response(PNG, { headers: { 'content-type': 'image/png' } });
    return json({}, 500);
  });
  const svc = new MangaDexService(new MangaDexClient({ fetchImpl: fn, ...noSleep }));

  await withServer(svc, async (base) => {
    const res = await fetch(`${base}/api/mangadex/chapter/${CHAPTER_ID}/page/1`);
    assert.equal(res.status, 200);
    assert.deepEqual(Buffer.from(await res.arrayBuffer()), PNG);
  });

  assert.equal(atHomeCalls, 2);
  const report = calls.find((c) => c.method === 'POST' && c.url.endsWith('/report'));
  assert.ok(report, 'failure should be reported to MangaDex');
});

test('API errors are JSON with no upstream details; bad params give 400/404', async () => {
  const { fn } = makeFetch((url) => {
    if (url.pathname.startsWith('/at-home/server/')) return json(atHomeFixture('https://node1.mangadex.network'));
    return json({}, 404);
  });
  const svc = new MangaDexService(new MangaDexClient({ fetchImpl: fn, ...noSleep }));
  await withServer(svc, async (base) => {
    let r = await fetch(`${base}/api/mangadex/manga/not-a-uuid`);
    assert.equal(r.status, 400);
    assert.equal((await r.json()).error.code, 'bad_request');

    r = await fetch(`${base}/api/mangadex/chapter/${CHAPTER_ID}/page/99`);
    assert.equal(r.status, 404);

    r = await fetch(`${base}/api/mangadex/chapter/${CHAPTER_ID}/page/1?quality=ultra`);
    assert.equal(r.status, 400);

    r = await fetch(`${base}/api/mangadex/search?title=`);
    assert.equal(r.status, 400);

    r = await fetch(`${base}/api/mangadex/cover/${MANGA_ID}/..%2F..%2Fsecret`);
    assert.equal(r.status, 400);

    r = await fetch(`${base}/api/nope`);
    assert.equal(r.status, 404);
  });
});
