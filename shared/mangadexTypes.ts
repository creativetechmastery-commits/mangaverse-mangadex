// DTOs returned by OUR backend (/api/mangadex/*). Used by both server and frontend.
// They are deliberately small and flat: the raw MangaDex payload never reaches the browser.

export type ImageQuality = 'data' | 'data-saver';

export interface MdManga {
  id: string; // MangaDex UUID
  title: string;
  altTitles: string[];
  description: string;
  tags: string[];
  status: string; // ongoing | completed | hiatus | cancelled
  contentRating: string; // safe | suggestive | erotica | pornographic
  year: number | null;
  originalLanguage: string | null;
  authors: string[];
  artists: string[];
  /** Proxied cover URL on our own origin (never uploads.mangadex.org). */
  coverUrl: string | null;
}

export interface MdChapter {
  id: string; // chapter UUID
  chapter: string | null; // "12", "12.5", null for oneshots
  volume: string | null;
  title: string | null;
  publishedAt: string; // ISO date
  pages: number;
  translatedLanguage: string;
  /** Scanlation group credit(s). */
  groups: string[];
  /** Set for official-publisher chapters hosted elsewhere (not readable here). */
  externalUrl: string | null;
}

export interface Paged<T> {
  items: T[];
  total: number;
  limit: number;
  offset: number;
}

export interface MdChapterPages {
  chapterId: string;
  quality: ImageQuality;
  pageCount: number;
  /** Same-origin proxy URLs, one per page, in reading order. */
  pages: string[];
}

export interface ApiErrorBody {
  error: { code: string; message: string; retryAfterSec?: number };
}
