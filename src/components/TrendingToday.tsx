import React, { useRef } from 'react';
import { ChevronLeft, ChevronRight, Star } from 'lucide-react';
import { Manga } from '../types';

interface TrendingTodayProps {
  mangas: Manga[];
  onSelectManga: (manga: Manga) => void;
  onViewAll?: () => void;
}

export const TrendingToday: React.FC<TrendingTodayProps> = ({
  mangas,
  onSelectManga,
  onViewAll,
}) => {
  const scrollRef = useRef<HTMLDivElement>(null);

  const scroll = (direction: 'left' | 'right') => {
    if (scrollRef.current) {
      const scrollAmount = direction === 'left' ? -340 : 340;
      scrollRef.current.scrollBy({ left: scrollAmount, behavior: 'smooth' });
    }
  };

  // Genre badge colors matching screenshot aesthetic
  const getBadgeStyle = (genre: string) => {
    switch (genre.toLowerCase()) {
      case 'action':
        return 'bg-purple-950/70 text-purple-300 border-purple-800/50';
      case 'adventure':
        return 'bg-amber-950/70 text-amber-300 border-amber-800/50';
      case 'supernatural':
        return 'bg-indigo-950/70 text-indigo-300 border-indigo-800/50';
      case 'comedy':
        return 'bg-emerald-950/70 text-emerald-300 border-emerald-800/50';
      default:
        return 'bg-zinc-800 text-zinc-300 border-zinc-700';
    }
  };

  return (
    <section className="py-8 border-b border-purple-950/20">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        {/* Section Header */}
        <div className="flex items-center justify-between mb-5">
          <div className="flex items-center gap-2">
            <span className="text-xl sm:text-2xl font-bold text-white flex items-center gap-2">
              <span className="text-amber-500">🔥</span> Trending Today
            </span>
          </div>

          <div className="flex items-center gap-3">
            <button
              id="trending-view-all-btn"
              onClick={onViewAll}
              className="text-xs sm:text-sm font-medium text-zinc-400 hover:text-purple-400 transition-colors cursor-pointer"
            >
              View all
            </button>
            <div className="flex items-center gap-1">
              <button
                id="trending-scroll-prev"
                onClick={() => scroll('left')}
                className="p-1.5 rounded-lg bg-[#151320] border border-purple-900/30 text-zinc-400 hover:text-white hover:border-purple-600 transition-colors"
                aria-label="Previous trending"
              >
                <ChevronLeft className="w-4 h-4" />
              </button>
              <button
                id="trending-scroll-next"
                onClick={() => scroll('right')}
                className="p-1.5 rounded-lg bg-[#151320] border border-purple-900/30 text-zinc-400 hover:text-white hover:border-purple-600 transition-colors"
                aria-label="Next trending"
              >
                <ChevronRight className="w-4 h-4" />
              </button>
            </div>
          </div>
        </div>

        {/* 5 Ranked Cards Row */}
        <div
          ref={scrollRef}
          className="flex items-stretch gap-4 overflow-x-auto pb-3 pt-1 no-scrollbar scroll-smooth"
        >
          {mangas.slice(0, 5).map((manga, idx) => {
            const rank = idx + 1;
            const primaryGenre = manga.genres[0] || 'Action';
            return (
              <div
                key={manga.id}
                id={`trending-card-${manga.id}`}
                onClick={() => onSelectManga(manga)}
                className="group relative flex-shrink-0 w-44 sm:w-56 rounded-2xl bg-[#13111d] border border-purple-900/30 hover:border-purple-600/60 overflow-hidden cursor-pointer transition-all duration-300 hover:-translate-y-1 hover:shadow-xl hover:shadow-purple-950/60 flex flex-col"
              >
                {/* Cover Image Container */}
                <div className="relative aspect-[3/4] w-full overflow-hidden bg-zinc-900">
                  <img
                    src={manga.coverImage}
                    alt={manga.title}
                    className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
                  />
                  <div className="absolute inset-0 bg-gradient-to-t from-[#13111d] via-transparent to-black/40" />

                  {/* Rank Badge */}
                  <div className="absolute top-2.5 left-2.5 w-6 h-6 rounded-md bg-black/60 backdrop-blur-md border border-white/10 flex items-center justify-center font-bold text-xs text-white">
                    {rank}
                  </div>
                </div>

                {/* Content */}
                <div className="p-3.5 flex flex-col flex-1 justify-between">
                  <div>
                    <h3 className="text-sm sm:text-base font-bold text-white group-hover:text-purple-300 transition-colors truncate">
                      {manga.title}
                    </h3>
                    <p className="text-xs text-zinc-400 mt-0.5">
                      Chapter {manga.latestChapter}
                    </p>
                  </div>

                  <div className="flex items-center justify-between mt-3 pt-2 border-t border-purple-950/40">
                    <div className="flex items-center gap-1 text-xs text-amber-400 font-semibold">
                      <Star className="w-3.5 h-3.5 fill-amber-400 text-amber-400" />
                      <span>{manga.rating}</span>
                    </div>

                    <span
                      className={`text-[11px] font-medium px-2.5 py-0.5 rounded-full border ${getBadgeStyle(
                        primaryGenre
                      )}`}
                    >
                      {primaryGenre}
                    </span>
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      </div>
    </section>
  );
};
