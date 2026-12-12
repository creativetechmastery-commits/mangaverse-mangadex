import React, { useCallback, useEffect, useRef, useState } from 'react';
import { X, Play, Calendar, ExternalLink, ArrowDownUp, Loader2 } from 'lucide-react';
import {
  getMangaById,
  getMangaChapters,
  searchManga,
  type MdChapter,
  type MdManga,
} from '../../api/mangadex';
import { useAsync } from '../../hooks/useAsync';
import { ErrorState, EmptyState, MANGADEX_CREDIT } from './States';
import { statusLabel } from './MangaCard';
import { MdReaderModal } from './MdReaderModal';

export type MdTarget = { id: string; title?: undefined } | { title: string; id?: undefined };

const PAGE_SIZE = 100;
const norm = (s: string) => s.toLowerCase().replace(/[^a-z0-9]/g, '');

export const isReadable = (c: MdChapter) => c.pages > 0 && !c.externalUrl;
export const chapterLabel = (c: MdChapter) => (c.chapter ? `Ch. ${c.chapter}` : 'Oneshot');

interface Props {
  target: MdTarget;
  onClose: () => void;
}

export const MdMangaDetailModal: React.FC<Props> = ({ target, onClose }) => {
  // Resolve manga: by UUID, or (for legacy title-only cards) the best title match.
  const manga = useAsync<MdManga>(target.id ?? `title:${target.title}`, async (signal) => {
    if (target.id) return getMangaById(target.id, signal);
    const res = await searchManga(target.title!, { limit: 5 }, signal);
    const best = res.items.find((m) => norm(m.title) === norm(target.title!)) ?? res.items[0];
    if (!best) throw new Error('No MangaDex match found for this title.');
    return best;
  });
  const m = manga.data;

  // ----- chapters: paged feed -----
  const [order, setOrder] = useState<'desc' | 'asc'>('desc');
  const [chapters, setChapters] = useState<MdChapter[]>([]);
  const [total, setTotal] = useState(0);
  const [chLoading, setChLoading] = useState(false);
  const [chError, setChError] = useState<unknown>(null);
  const chaptersRef = useRef<MdChapter[]>([]);
  const reqId = useRef(0);

  const loadChapters = useCallback(
    async (reset: boolean): Promise<MdChapter[]> => {
      if (!m) return [];
      const id = ++reqId.current;
      setChLoading(true);
      setChError(null);
      try {
        const offset = reset ? 0 : chaptersRef.current.length;
        const res = await getMangaChapters(m.id, { limit: PAGE_SIZE, offset, order });
        if (id !== reqId.current) return chaptersRef.current;
        const next = reset ? res.items : [...chaptersRef.current, ...res.items];
        chaptersRef.current = next;
        setChapters(next);
        setTotal(res.total);
        return next;
      } catch (e) {
        if (id === reqId.current) setChError(e);
        return chaptersRef.current;
      } finally {
        if (id === reqId.current) setChLoading(false);
      }
    },
    [m?.id, order],
  );

  useEffect(() => {
    chaptersRef.current = [];
    setChapters([]);
    setTotal(0);
    void loadChapters(true);
  }, [loadChapters]);

  const hasMore = chapters.length < total;
  const [reading, setReading] = useState<MdChapter | null>(null);

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape' && !reading) onClose();
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [onClose, reading]);

  const firstReadable = chapters.find(isReadable);

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center p-3 sm:p-6 bg-black/80 backdrop-blur-sm overflow-y-auto"
      onClick={onClose}
      role="dialog"
      aria-modal="true"
      aria-label={m?.title ?? 'Manga details'}
    >
      <div
        className="relative w-full max-w-3xl rounded-3xl bg-[#110f1c] border border-purple-800/40 shadow-2xl overflow-hidden my-auto max-h-[92vh] flex flex-col text-left"
        onClick={(e) => e.stopPropagation()}
      >
        <button
          onClick={onClose}
          aria-label="Close"
          className="absolute top-4 right-4 z-20 p-2 rounded-full bg-black/60 hover:bg-black text-zinc-300 hover:text-white transition-colors"
        >
          <X className="w-5 h-5" />
        </button>

        <div className="overflow-y-auto flex-1">
          {manga.loading && !m && (
            <div className="p-16 grid place-items-center text-zinc-400" aria-busy="true">
              <Loader2 className="w-6 h-6 animate-spin text-purple-400" />
              <p className="text-xs mt-3">Loading from MangaDex…</p>
            </div>
          )}

          {manga.error != null && <div className="p-6"><ErrorState error={manga.error} onRetry={manga.reload} /></div>}

          {m && (
            <>
              {/* Blurred cover as banner */}
              <div className="relative h-40 sm:h-52 bg-zinc-900 overflow-hidden">
                {m.coverUrl && <img src={m.coverUrl} alt="" className="w-full h-full object-cover blur-md scale-110 brightness-50" />}
                <div className="absolute inset-0 bg-gradient-to-t from-[#110f1c] to-transparent" />
              </div>

              <div className="p-5 sm:p-7 space-y-6 -mt-20 relative z-10">
                <div className="flex flex-col sm:flex-row items-start gap-5">
                  <div className="w-28 sm:w-36 aspect-[3/4] rounded-2xl overflow-hidden bg-zinc-900 border-2 border-purple-600/50 shadow-2xl flex-shrink-0">
                    {m.coverUrl && <img src={m.coverUrl} alt={`${m.title} cover`} className="w-full h-full object-cover" />}
                  </div>

                  <div className="flex-1 min-w-0 space-y-2 sm:pt-12">
                    <div className="flex flex-wrap items-center gap-2 text-xs">
                      <span className="px-2.5 py-0.5 rounded-full bg-purple-950/80 border border-purple-800/50 text-purple-300 font-semibold">
                        {statusLabel(m.status)}
                      </span>
                      <span className="px-2.5 py-0.5 rounded-full bg-zinc-900 border border-zinc-800 text-zinc-300 capitalize">
                        {m.contentRating}
                      </span>
                      {m.year && <span className="text-zinc-400">{m.year}</span>}
                    </div>
                    <h2 className="text-2xl sm:text-3xl font-extrabold text-white tracking-tight leading-tight">{m.title}</h2>
                    {m.authors.length > 0 && (
                      <p className="text-xs sm:text-sm text-zinc-400">
                        By <span className="text-zinc-200 font-semibold">{m.authors.join(', ')}</span>
                        {m.artists.length > 0 && ` • Art by ${m.artists.join(', ')}`}
                      </p>
                    )}
                    <div className="flex flex-wrap items-center gap-3 pt-2">
                      <button
                        disabled={!firstReadable}
                        onClick={() => firstReadable && setReading(firstReadable)}
                        className="px-5 py-2.5 rounded-full bg-purple-600 hover:bg-purple-500 disabled:opacity-40 disabled:cursor-not-allowed text-white text-xs sm:text-sm font-semibold shadow-lg shadow-purple-600/30 flex items-center gap-2 transition-all"
                      >
                        <Play className="w-4 h-4 fill-current" />
                        {firstReadable
                          ? order === 'desc' ? `Read latest (${chapterLabel(firstReadable)})` : `Start reading (${chapterLabel(firstReadable)})`
                          : 'No readable chapters'}
                      </button>
                      <a
                        href={`https://mangadex.org/title/${m.id}`}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="px-4 py-2.5 rounded-full border border-purple-900/40 bg-[#181525] hover:border-purple-600 text-xs sm:text-sm font-semibold text-zinc-300 hover:text-white flex items-center gap-1.5"
                      >
                        <ExternalLink className="w-3.5 h-3.5" /> MangaDex
                      </a>
                    </div>
                  </div>
                </div>

                {m.tags.length > 0 && (
                  <div className="flex flex-wrap gap-2">
                    {m.tags.map((t) => (
                      <span key={t} className="px-3 py-1 rounded-lg bg-[#191629] border border-purple-900/30 text-purple-300 text-xs font-semibold">
                        {t}
                      </span>
                    ))}
                  </div>
                )}

                <section className="space-y-1.5">
                  <h3 className="text-sm font-bold text-white uppercase tracking-wider">Synopsis</h3>
                  <p className="text-xs sm:text-sm text-zinc-300 leading-relaxed whitespace-pre-line">
                    {m.description || 'No description available.'}
                  </p>
                </section>

                {m.altTitles.length > 0 && (
                  <section className="space-y-1.5">
                    <h3 className="text-sm font-bold text-white uppercase tracking-wider">Alternative titles</h3>
                    <p className="text-xs text-zinc-400 leading-relaxed">{m.altTitles.slice(0, 10).join(' · ')}</p>
                  </section>
                )}

                <p className="text-[10px] text-zinc-600 font-mono break-all">MangaDex ID: {m.id}</p>

                {/* Chapters */}
                <section className="space-y-3">
                  <div className="flex items-center justify-between gap-3">
                    <h3 className="text-sm font-bold text-white uppercase tracking-wider">
                      Chapters {total > 0 && <span className="text-zinc-500 normal-case font-medium">({total})</span>}
                    </h3>
                    <button
                      onClick={() => setOrder((o) => (o === 'desc' ? 'asc' : 'desc'))}
                      className="flex items-center gap-1.5 text-xs text-purple-300 hover:text-white px-2.5 py-1 rounded-lg bg-[#181525] border border-purple-900/30"
                    >
                      <ArrowDownUp className="w-3.5 h-3.5" /> {order === 'desc' ? 'Newest first' : 'Oldest first'}
                    </button>
                  </div>

                  {chError != null && <ErrorState compact error={chError} onRetry={() => void loadChapters(chapters.length === 0)} />}

                  {!chLoading && chError == null && chapters.length === 0 && (
                    <EmptyState title="No English chapters available" hint="MangaDex has no translated chapters for this title yet." />
                  )}

                  <ul className="space-y-2">
                    {chapters.map((ch) => {
                      const readable = isReadable(ch);
                      const inner = (
                        <>
                          <div className="flex items-center gap-3 min-w-0">
                            <span className="w-14 text-xs font-bold text-purple-400 flex-shrink-0">{chapterLabel(ch)}</span>
                            <div className="min-w-0">
                              <h4 className="text-xs sm:text-sm font-semibold text-white group-hover:text-purple-300 transition-colors truncate">
                                {ch.title || (ch.chapter ? `Chapter ${ch.chapter}` : 'Oneshot')}
                              </h4>
                              <p className="text-[11px] text-zinc-400 flex flex-wrap items-center gap-x-2 mt-0.5">
                                <span className="flex items-center gap-1">
                                  <Calendar className="w-3 h-3" />
                                  {new Date(ch.publishedAt).toLocaleDateString()}
                                </span>
                                {ch.pages > 0 && <span>{ch.pages} pages</span>}
                                {ch.groups.length > 0 && <span className="text-zinc-500 truncate">by {ch.groups.join(', ')}</span>}
                              </p>
                              <p className="text-[9px] text-zinc-600 font-mono truncate">{ch.id}</p>
                            </div>
                          </div>
                          <span className="text-xs font-semibold text-purple-400 flex-shrink-0 pl-2">
                            {readable ? 'Read →' : ch.externalUrl ? 'Official site ↗' : 'Unavailable'}
                          </span>
                        </>
                      );
                      const cls =
                        'p-3 rounded-xl bg-[#171426] border border-purple-900/30 flex items-center justify-between w-full text-left group';
                      return (
                        <li key={ch.id}>
                          {readable ? (
                            <button onClick={() => setReading(ch)} className={`${cls} hover:bg-purple-950/40 hover:border-purple-600/50 transition-all`}>
                              {inner}
                            </button>
                          ) : ch.externalUrl ? (
                            <a href={ch.externalUrl} target="_blank" rel="noopener noreferrer" className={`${cls} hover:border-purple-600/50 transition-all`}>
                              {inner}
                            </a>
                          ) : (
                            <div className={`${cls} opacity-50`}>{inner}</div>
                          )}
                        </li>
                      );
                    })}
                  </ul>

                  {chLoading && (
                    <div className="py-4 grid place-items-center" aria-busy="true">
                      <Loader2 className="w-5 h-5 animate-spin text-purple-400" />
                    </div>
                  )}

                  {hasMore && !chLoading && (
                    <button
                      onClick={() => void loadChapters(false)}
                      className="w-full py-2.5 rounded-xl bg-[#181525] border border-purple-900/40 hover:border-purple-600 text-xs font-semibold text-purple-300 hover:text-white transition-colors"
                    >
                      Load more ({chapters.length} of {total})
                    </button>
                  )}
                </section>

                <p className="text-[11px] text-zinc-500 border-t border-purple-950/40 pt-4">{MANGADEX_CREDIT}</p>
              </div>
            </>
          )}
        </div>
      </div>

      {reading && m && (
        <MdReaderModal
          manga={m}
          chapter={reading}
          chapters={chapters}
          order={order}
          hasMore={hasMore}
          loadMore={() => loadChapters(false)}
          onChangeChapter={setReading}
          onClose={() => setReading(null)}
        />
      )}
    </div>
  );
};
