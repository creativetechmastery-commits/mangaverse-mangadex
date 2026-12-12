import React, { useState } from 'react';
import { Search, X } from 'lucide-react';
import { searchManga, type MdManga } from '../../api/mangadex';
import { useAsync, useDebouncedValue } from '../../hooks/useAsync';
import { MangaCard } from './MangaCard';
import { EmptyState, ErrorState, GridSkeleton } from './States';

const SUGGESTIONS = ['Solo Leveling', 'Jujutsu Kaisen', 'One Piece'];

export const SearchPage: React.FC<{ onSelect: (m: MdManga) => void }> = ({ onSelect }) => {
  const [input, setInput] = useState('');
  const term = useDebouncedValue(input.trim(), 400);
  const results = useAsync(term.length >= 2 ? `q:${term}` : null, (signal) => searchManga(term, { limit: 20 }, signal));
  const typing = input.trim() !== term;

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 space-y-6">
      <div>
        <h1 className="text-2xl sm:text-3xl font-extrabold text-white tracking-tight">Search Manga</h1>
        <p className="text-sm text-zinc-400">Search the MangaDex catalogue by title</p>
      </div>

      <div className="relative">
        <Search className="absolute left-4 top-1/2 -translate-y-1/2 w-5 h-5 text-purple-400" />
        <input
          autoFocus
          value={input}
          onChange={(e) => setInput(e.target.value)}
          placeholder="Try “Solo Leveling”…"
          aria-label="Search manga by title"
          className="w-full pl-12 pr-10 py-3.5 rounded-2xl bg-[#13111d] border border-purple-900/40 focus:border-purple-500 focus:outline-none text-sm text-white placeholder-zinc-500"
        />
        {input && (
          <button onClick={() => setInput('')} aria-label="Clear search" className="absolute right-3 top-1/2 -translate-y-1/2 p-1 text-zinc-400 hover:text-white">
            <X className="w-4 h-4" />
          </button>
        )}
      </div>

      <div className="flex flex-wrap gap-2">
        {SUGGESTIONS.map((s) => (
          <button key={s} onClick={() => setInput(s)} className="px-3 py-1.5 rounded-full text-xs font-semibold bg-[#151322] text-zinc-300 hover:text-white hover:bg-purple-900/40">
            {s}
          </button>
        ))}
      </div>

      {term.length < 2 && !typing && <EmptyState title="Start typing to search" hint="Enter at least 2 characters." />}
      {(results.loading || (typing && input.trim().length >= 2)) && <GridSkeleton count={6} />}
      {!typing && results.error != null && <ErrorState error={results.error} onRetry={results.reload} />}
      {!typing && !results.loading && results.error == null && results.data && results.data.items.length === 0 && (
        <EmptyState title={`No manga found for “${term}”`} hint="Check the spelling or try another title." />
      )}
      {!typing && !results.loading && results.data && results.data.items.length > 0 && (
        <>
          <p className="text-xs text-zinc-500">{results.data.total} results</p>
          <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5 gap-4">
            {results.data.items.map((m) => (
              <MangaCard key={m.id} manga={m} onSelect={onSelect} detailed />
            ))}
          </div>
        </>
      )}
    </div>
  );
};
