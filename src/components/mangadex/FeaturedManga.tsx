import React from 'react';
import { getFeatured, type MdManga } from '../../api/mangadex';
import { useAsync } from '../../hooks/useAsync';
import { MangaCard } from './MangaCard';
import { ErrorState, GridSkeleton, EmptyState } from './States';

export const FeaturedManga: React.FC<{ onSelect: (m: MdManga) => void }> = ({ onSelect }) => {
  const featured = useAsync('featured', (signal) => getFeatured(signal));
  const items = featured.data?.items ?? [];

  return (
    <section className="py-8 border-b border-purple-950/20" aria-labelledby="featured-heading">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-4">
        <div>
          <h2 id="featured-heading" className="text-xl sm:text-2xl font-extrabold text-white tracking-tight">
            Featured on MangaDex
          </h2>
          <p className="text-xs sm:text-sm text-zinc-400">Solo Leveling, Jujutsu Kaisen and One Piece — live from the MangaDex API</p>
        </div>
        {featured.loading && <GridSkeleton count={3} />}
        {featured.error != null && <ErrorState error={featured.error} onRetry={featured.reload} compact />}
        {!featured.loading && featured.error == null && items.length === 0 && <EmptyState title="No featured titles found" />}
        {items.length > 0 && (
          <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-6 gap-4">
            {items.map((m) => (
              <MangaCard key={m.id} manga={m} onSelect={onSelect} />
            ))}
          </div>
        )}
      </div>
    </section>
  );
};
