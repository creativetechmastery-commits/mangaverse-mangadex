import React, { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { ArrowLeft, ChevronLeft, ChevronRight, Loader2, RotateCw, X } from 'lucide-react';
import { getChapterPages, type ImageQuality, type MdChapter, type MdManga } from '../../api/mangadex';
import { useAsync } from '../../hooks/useAsync';
import { ErrorState, MANGADEX_CREDIT } from './States';

const readable = (c: MdChapter) => c.pages > 0 && !c.externalUrl;
const label = (c: MdChapter) => (c.chapter ? `Chapter ${c.chapter}` : 'Oneshot');

const loadQuality = (): ImageQuality => {
  try {
    return localStorage.getItem('mv.quality') === 'data-saver' ? 'data-saver' : 'data';
  } catch {
    return 'data';
  }
};

interface Props {
  manga: MdManga;
  chapter: MdChapter;
  chapters: MdChapter[];
  order: 'asc' | 'desc';
  hasMore: boolean;
  loadMore: () => Promise<MdChapter[]>;
  onChangeChapter: (c: MdChapter) => void;
  onClose: () => void;
}

/** A single page image with its own retry button (re-requests through our proxy). */
const ReaderPage: React.FC<{ src: string; index: number; total: number; eager?: boolean }> = ({ src, index, total, eager }) => {
  const [attempt, setAttempt] = useState(0);
  const [status, setStatus] = useState<'loading' | 'ok' | 'error'>('loading');
  const url = attempt ? `${src}&retry=${attempt}` : src;

  return (
    <div className="w-full relative bg-[#0d0c14] min-h-[40vh]" data-page={index + 1}>
      {status === 'loading' && (
        <div className="absolute inset-0 grid place-items-center text-zinc-600">
          <Loader2 className="w-5 h-5 animate-spin" />
        </div>
      )}
      {status === 'error' ? (
        <div className="py-16 text-center space-y-3">
          <p className="text-xs text-zinc-400">Page {index + 1} failed to load.</p>
          <button
            onClick={(e) => {
              e.stopPropagation();
              setStatus('loading');
              setAttempt((a) => a + 1);
            }}
            className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-purple-600 text-white text-xs font-semibold"
          >
            <RotateCw className="w-3.5 h-3.5" /> Retry
          </button>
        </div>
      ) : (
        <img
          src={url}
          alt={`Page ${index + 1} of ${total}`}
          loading={eager ? 'eager' : 'lazy'}
          decoding="async"
          onLoad={() => setStatus('ok')}
          onError={() => setStatus('error')}
          className={`w-full h-auto block ${status === 'ok' ? '' : 'opacity-0'}`}
        />
      )}
    </div>
  );
};

export const MdReaderModal: React.FC<Props> = ({ manga, chapter, chapters, order, hasMore, loadMore, onChangeChapter, onClose }) => {
  const [quality, setQuality] = useState<ImageQuality>(loadQuality);
  const [mode, setMode] = useState<'vertical' | 'single'>('vertical');
  const [page, setPage] = useState(1);
  const [showControls, setShowControls] = useState(true);
  const [navBusy, setNavBusy] = useState(false);
  const scroller = useRef<HTMLDivElement>(null);

  const pages = useAsync(`${chapter.id}|${quality}`, (signal) => getChapterPages(chapter.id, quality, signal));
  const urls = pages.data?.pages ?? [];
  const total = urls.length;

  useEffect(() => {
    try {
      localStorage.setItem('mv.quality', quality);
    } catch {
      /* storage unavailable */
    }
  }, [quality]);

  // Reset position when the chapter changes.
  useEffect(() => {
    setPage(1);
    scroller.current?.scrollTo({ top: 0 });
  }, [chapter.id]);

  // Track visible page in webtoon mode.
  useEffect(() => {
    if (mode !== 'vertical' || !total || !scroller.current) return;
    const root = scroller.current;
    const io = new IntersectionObserver(
      (entries) => {
        for (const e of entries) if (e.isIntersecting) setPage(Number((e.target as HTMLElement).dataset.page));
      },
      { root, threshold: 0.5 },
    );
    root.querySelectorAll('[data-page]').forEach((el) => io.observe(el));
    return () => io.disconnect();
  }, [mode, total, chapter.id, quality]);

  // Preload next page in single mode.
  useEffect(() => {
    if (mode === 'single' && urls[page]) new Image().src = urls[page];
  }, [mode, page, urls]);

  // ----- chapter navigation (skips duplicates of the same number from other groups) -----
  const idx = chapters.findIndex((c) => c.id === chapter.id);
  const nextStep = order === 'desc' ? -1 : 1;
  const findAdjacent = useCallback(
    (list: MdChapter[], from: number, step: 1 | -1) => {
      for (let i = from + step; i >= 0 && i < list.length; i += step) {
        if (readable(list[i]) && list[i].chapter !== chapter.chapter) return list[i];
      }
      return undefined;
    },
    [chapter.chapter],
  );
  const nextCh = useMemo(() => findAdjacent(chapters, idx, nextStep as 1 | -1), [chapters, idx, nextStep, findAdjacent]);
  const prevCh = useMemo(() => findAdjacent(chapters, idx, (-nextStep) as 1 | -1), [chapters, idx, nextStep, findAdjacent]);
  // The list is paged; the "end" side may still need loading.
  const endIsNext = order === 'asc';

  const go = async (dir: 'next' | 'prev') => {
    const step = (dir === 'next' ? nextStep : -nextStep) as 1 | -1;
    const known = dir === 'next' ? nextCh : prevCh;
    if (known) return onChangeChapter(known);
    const towardEnd = (dir === 'next') === endIsNext;
    if (!towardEnd || !hasMore) return;
    setNavBusy(true);
    try {
      let list = chapters;
      let guard = 0;
      while (guard++ < 5) {
        list = await loadMore();
        const found = findAdjacent(list, list.findIndex((c) => c.id === chapter.id), step);
        if (found) return onChangeChapter(found);
        if (list.length === chapters.length) break;
      }
    } finally {
      setNavBusy(false);
    }
  };

  const canNext = !!nextCh || (endIsNext && hasMore);
  const canPrev = !!prevCh || (!endIsNext && hasMore);

  const jumpTo = (n: number) => {
    const p = Math.min(Math.max(n, 1), Math.max(total, 1));
    setPage(p);
    if (mode === 'vertical') scroller.current?.querySelector(`[data-page="${p}"]`)?.scrollIntoView({ block: 'start' });
  };

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        e.stopPropagation();
        onClose();
      } else if (mode === 'single') {
        if (e.key === 'ArrowRight' || e.key === 'ArrowDown') setPage((p) => Math.min(total, p + 1));
        if (e.key === 'ArrowLeft' || e.key === 'ArrowUp') setPage((p) => Math.max(1, p - 1));
      }
    };
    window.addEventListener('keydown', onKey, true);
    return () => window.removeEventListener('keydown', onKey, true);
  }, [mode, total, onClose]);

  const btn =
    'px-3 py-1.5 rounded-lg bg-[#181527] hover:bg-purple-900/40 disabled:opacity-40 disabled:cursor-not-allowed text-xs font-medium text-white flex items-center gap-1 transition-colors';

  return (
    <div className="fixed inset-0 z-[60] bg-[#050409] flex flex-col text-zinc-100 select-none" onClick={(e) => e.stopPropagation()}>
      {/* Top bar */}
      <div
        className={`fixed top-0 inset-x-0 z-30 transition-transform duration-300 bg-[#0d0b16]/95 backdrop-blur-md border-b border-purple-950/40 px-3 sm:px-4 py-2.5 flex items-center justify-between gap-2 ${
          showControls ? 'translate-y-0' : '-translate-y-full'
        }`}
      >
        <div className="flex items-center gap-3 min-w-0">
          <button onClick={onClose} aria-label="Back" className="p-2 rounded-lg bg-[#181527] hover:bg-purple-900/40 text-zinc-300">
            <ArrowLeft className="w-5 h-5" />
          </button>
          <div className="min-w-0">
            <h2 className="text-sm font-bold text-white leading-none truncate">{manga.title}</h2>
            <p className="text-xs text-purple-400 mt-1 truncate">
              {label(chapter)}
              {chapter.title ? ` – ${chapter.title}` : ''}
            </p>
          </div>
        </div>

        <div className="flex items-center gap-2 flex-shrink-0">
          <div className="flex items-center bg-[#151322] rounded-lg p-1 border border-purple-950" role="group" aria-label="Image quality">
            {(['data', 'data-saver'] as const).map((q) => (
              <button
                key={q}
                onClick={() => setQuality(q)}
                aria-pressed={quality === q}
                className={`px-2 py-1 text-[11px] font-semibold rounded-md ${quality === q ? 'bg-purple-600 text-white' : 'text-zinc-400 hover:text-white'}`}
              >
                {q === 'data' ? 'HQ' : 'Saver'}
              </button>
            ))}
          </div>
          <div className="hidden sm:flex items-center bg-[#151322] rounded-lg p-1 border border-purple-950" role="group" aria-label="Reading mode">
            {(['vertical', 'single'] as const).map((m) => (
              <button
                key={m}
                onClick={() => setMode(m)}
                aria-pressed={mode === m}
                className={`px-2.5 py-1 text-xs font-semibold rounded-md ${mode === m ? 'bg-purple-600 text-white' : 'text-zinc-400 hover:text-white'}`}
              >
                {m === 'vertical' ? 'Webtoon' : 'Single'}
              </button>
            ))}
          </div>
          <button onClick={onClose} aria-label="Close reader" className="p-2 rounded-lg bg-purple-600/30 hover:bg-purple-600 text-white">
            <X className="w-5 h-5" />
          </button>
        </div>
      </div>

      {/* Viewport */}
      <div ref={scroller} onClick={() => setShowControls((s) => !s)} className="flex-1 overflow-y-auto overflow-x-hidden pt-16 pb-28 flex flex-col items-center">
        {pages.loading && (
          <div className="py-32 grid place-items-center text-zinc-400" aria-busy="true">
            <Loader2 className="w-6 h-6 animate-spin text-purple-400" />
            <p className="text-xs mt-3">Fetching pages…</p>
          </div>
        )}
        {pages.error != null && (
          <div className="w-full max-w-md px-4 py-16" onClick={(e) => e.stopPropagation()}>
            <ErrorState error={pages.error} onRetry={pages.reload} />
          </div>
        )}

        {!pages.loading && total > 0 && mode === 'vertical' && (
          <div className="w-full max-w-2xl space-y-1">
            {urls.map((u, i) => (
              <ReaderPage key={`${chapter.id}-${quality}-${i}`} src={u} index={i} total={total} eager={i < 2} />
            ))}

            <div className="py-10 px-6 text-center space-y-4" onClick={(e) => e.stopPropagation()}>
              <p className="text-sm font-bold text-white">End of {label(chapter)}</p>
              {chapter.groups.length > 0 && <p className="text-xs text-zinc-400">Translated by {chapter.groups.join(', ')}</p>}
              <div className="flex justify-center gap-3">
                <button disabled={!canNext || navBusy} onClick={() => go('next')} className="px-5 py-2.5 rounded-xl bg-purple-600 hover:bg-purple-500 disabled:opacity-40 text-white font-semibold text-xs">
                  {nextCh || canNext ? 'Next chapter' : 'No more chapters'}
                </button>
                <button onClick={onClose} className="px-5 py-2.5 rounded-xl bg-[#1a1727] text-zinc-300 font-semibold text-xs border border-purple-900/40">
                  Back to details
                </button>
              </div>
              <p className="text-[10px] text-zinc-600 pt-4">{MANGADEX_CREDIT}</p>
            </div>
          </div>
        )}

        {!pages.loading && total > 0 && mode === 'single' && (
          <div className="relative w-full max-w-3xl flex-1 flex items-center justify-center px-2">
            <ReaderPage key={`${chapter.id}-${quality}-${page}`} src={urls[page - 1]} index={page - 1} total={total} eager />
            {/* Tap zones */}
            <button aria-label="Previous page" className="absolute inset-y-0 left-0 w-1/3" onClick={(e) => { e.stopPropagation(); setPage((p) => Math.max(1, p - 1)); }} />
            <button aria-label="Next page" className="absolute inset-y-0 right-0 w-1/3" onClick={(e) => { e.stopPropagation(); setPage((p) => Math.min(total, p + 1)); }} />
          </div>
        )}
      </div>

      {/* Bottom bar */}
      <div
        onClick={(e) => e.stopPropagation()}
        className={`fixed bottom-0 inset-x-0 z-30 transition-transform duration-300 bg-[#0d0b16]/95 backdrop-blur-md border-t border-purple-950/40 px-3 sm:px-4 py-2.5 flex flex-wrap items-center justify-between gap-2 ${
          showControls ? 'translate-y-0' : 'translate-y-full'
        }`}
      >
        <button disabled={!canPrev || navBusy} onClick={() => go('prev')} className={btn}>
          <ChevronLeft className="w-4 h-4" /> <span className="hidden sm:inline">Prev</span> chapter
        </button>

        <div className="flex items-center gap-3 flex-1 justify-center min-w-[140px] max-w-sm">
          <input
            type="range"
            min={1}
            max={Math.max(total, 1)}
            value={Math.min(page, Math.max(total, 1))}
            disabled={!total}
            onChange={(e) => jumpTo(Number(e.target.value))}
            aria-label="Page"
            className="w-full accent-purple-500"
          />
          <span className="text-xs text-zinc-300 whitespace-nowrap">
            {total ? `${page} / ${total}` : '–'}
          </span>
        </div>

        <button disabled={!canNext || navBusy} onClick={() => go('next')} className={btn}>
          Next <span className="hidden sm:inline">chapter</span> <ChevronRight className="w-4 h-4" />
        </button>
      </div>
    </div>
  );
};
