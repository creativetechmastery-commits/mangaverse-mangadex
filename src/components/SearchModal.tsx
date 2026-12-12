import React, { useEffect, useState } from 'react';
import { Search, X, ArrowRight } from 'lucide-react';
import { searchManga, type MdManga } from '../api/mangadex';
import { useAsync, useDebouncedValue } from '../hooks/useAsync';
import { EmptyState, ErrorState } from './mangadex/States';

interface SearchModalProps {
  isOpen: boolean;
  onClose: () => void;
  onSelectManga: (manga: MdManga) => void;
}

/** Quick-search overlay backed by the MangaDex proxy (debounced). */
export const SearchModal: React.FC<SearchModalProps> = ({ isOpen, onClose, onSelectManga }) => {
  const [query, setQuery] = useState('');
  const term = useDebouncedValue(query.trim(), 350);
  const results = useAsync(isOpen && term.length >= 2 ? `q:${term}` : null, (signal) =>
    searchManga(term, { limit: 10 }, signal),
  );

  useEffect(() => {
    if (!isOpen) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape' || ((e.metaKey || e.ctrlKey) && e.key === 'k')) {
        e.preventDefault();
        onClose();
      }
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [isOpen, onClose]);

  if (!isOpen) return null;
  const typing = query.trim() !== term;
  const items = results.data?.items ?? [];

  return (
    <div
      className="fixed inset-0 z-50 flex items-start justify-center pt-16 sm:pt-24 px-4 bg-black/80 backdrop-blur-sm"
      onClick={onClose}
      role="dialog"
      aria-modal="true"
      aria-label="Search manga"
    >
      <div
        className="w-full max-w-2xl rounded-2xl bg-[#12101e] border border-purple-800/40 shadow-2xl overflow-hidden flex flex-col text-left"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="relative flex items-center px-4 py-3.5 border-b border-purple-950/50">
          <Search className="w-5 h-5 text-purple-400 mr-3 flex-shrink-0" />
          <input
            id="search-modal-input"
            autoFocus
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Search MangaDex by title…"
            className="w-full bg-transparent text-white placeholder-zinc-500 text-sm sm:text-base focus:outline-none"
          />
          {query && (
            <button onClick={() => setQuery('')} aria-label="Clear" className="p-1 text-zinc-400 hover:text-white">
              <X className="w-4 h-4" />
            </button>
          )}
          <button onClick={onClose} className="ml-2 text-xs bg-zinc-800 text-zinc-300 px-2 py-1 rounded border border-zinc-700">
            ESC
          </button>
        </div>

        <div className="max-h-96 overflow-y-auto p-2 space-y-1">
          {term.length < 2 && !typing && <div className="py-10 text-center text-zinc-500 text-sm">Type at least 2 characters to search.</div>}
          {(results.loading || (typing && query.trim().length >= 2)) && (
            <div className="py-10 text-center text-zinc-500 text-sm" aria-busy="true">Searching…</div>
          )}
          {!typing && results.error != null && <ErrorState compact error={results.error} onRetry={results.reload} />}
          {!typing && !results.loading && results.data && items.length === 0 && <EmptyState title={`No manga found for “${term}”`} />}
          {!typing &&
            !results.loading &&
            items.map((m) => (
              <button
                key={m.id}
                onClick={() => {
                  onSelectManga(m);
                  onClose();
                }}
                className="w-full text-left p-2.5 rounded-xl hover:bg-purple-950/40 border border-transparent hover:border-purple-800/40 transition-all flex items-center justify-between group"
              >
                <div className="flex items-center gap-3 min-w-0">
                  {m.coverUrl ? (
                    <img src={m.coverUrl.replace('size=512', 'size=256')} alt="" className="w-10 h-14 rounded-lg object-cover bg-zinc-900 flex-shrink-0" />
                  ) : (
                    <div className="w-10 h-14 rounded-lg bg-zinc-900 flex-shrink-0" />
                  )}
                  <div className="min-w-0">
                    <h4 className="text-sm font-bold text-white group-hover:text-purple-300 truncate">{m.title}</h4>
                    <p className="text-xs text-zinc-400 capitalize">
                      {m.status}
                      {m.authors[0] ? ` • ${m.authors[0]}` : ''}
                    </p>
                    <p className="text-[10px] text-zinc-500 truncate">{m.tags.slice(0, 3).join(', ')}</p>
                  </div>
                </div>
                <ArrowRight className="w-4 h-4 text-purple-400 opacity-0 group-hover:opacity-100 transition-opacity mr-2" />
              </button>
            ))}
        </div>
      </div>
    </div>
  );
};
