import type { ApiErrorBody, ImageQuality, MdChapter, MdChapterPages, MdManga, Paged } from '../../shared/mangadexTypes';

export type { ImageQuality, MdChapter, MdChapterPages, MdManga, Paged };

export class ApiError extends Error {
  constructor(public status: number, public code: string, message: string, public retryAfterSec?: number) {
    super(message);
  }
}

const BASE = '/api/mangadex';

async function get<T>(path: string, signal?: AbortSignal): Promise<T> {
  let res: Response;
  try {
    res = await fetch(`${BASE}${path}`, { signal });
  } catch (e) {
    if ((e as Error).name === 'AbortError') throw e;
    throw new ApiError(0, 'network', 'Cannot reach the server. Check your connection and try again.');
  }
  if (!res.ok) {
    const body = (await res.json().catch(() => null)) as ApiErrorBody | null;
    throw new ApiError(
      res.status,
      body?.error.code ?? 'error',
      body?.error.message ?? `Request failed (${res.status})`,
      body?.error.retryAfterSec,
    );
  }
  return res.json() as Promise<T>;
}

export const searchManga = (title: string, opts: { limit?: number; offset?: number } = {}, signal?: AbortSignal) =>
  get<Paged<MdManga>>(
    `/search?title=${encodeURIComponent(title)}&limit=${opts.limit ?? 20}&offset=${opts.offset ?? 0}`,
    signal,
  );

export const getFeatured = (signal?: AbortSignal) => get<{ items: MdManga[] }>('/featured', signal);

export const getMangaById = (id: string, signal?: AbortSignal) => get<MdManga>(`/manga/${id}`, signal);

export const getMangaChapters = (
  id: string,
  opts: { limit?: number; offset?: number; order?: 'asc' | 'desc' } = {},
  signal?: AbortSignal,
) =>
  get<Paged<MdChapter>>(
    `/manga/${id}/chapters?limit=${opts.limit ?? 100}&offset=${opts.offset ?? 0}&order=${opts.order ?? 'desc'}`,
    signal,
  );

export const getChapterPages = (chapterId: string, quality: ImageQuality, signal?: AbortSignal) =>
  get<MdChapterPages>(`/chapter/${chapterId}?quality=${quality}`, signal);

export function friendlyError(e: unknown): string {
  if (e instanceof ApiError) {
    if (e.code === 'rate_limited') return `MangaDex is busy right now. Please retry in ${e.retryAfterSec ?? 10}s.`;
    return e.message;
  }
  return 'Something went wrong. Please try again.';
}
