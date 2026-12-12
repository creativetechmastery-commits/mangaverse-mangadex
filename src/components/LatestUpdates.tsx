import React, { useRef } from 'react';
import { ChevronLeft, ChevronRight, Eye, Bookmark } from 'lucide-react';
import { Manga } from '../types';

interface LatestUpdatesProps {
  mangas: Manga[];
  onSelectManga: (manga: Manga) => void;
  onToggleBookmark: (mangaId: string, e: React.MouseEvent) => void;
  bookmarkedIds: Set<string>;
  onViewAll?: () => void;
}

export const LatestUpdates: React.FC<LatestUpdatesProps> = ({
  mangas,
  onSelectManga,
  onToggleBookmark,
  bookmarkedIds,
  onViewAll,
}) => {
  const scrollRef = useRef<HTMLDivElement>(null);

  const scroll = (direction: 'left' | 'right') => {
    if (scrollRef.current) {
      const scrollAmount = direction === 'left' ? -320 : 320;
      scrollRef.current.scrollBy({ left: scrollAmount, behavior: 'smooth' });
    }
  };

  return (
    <section className="py-8 border-b border-purple-950/20">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        {/* Header */}
        <div className="flex items-center justify-between mb-5">
          <h2 className="text-xl sm:text-2xl font-bold text-white tracking-tight">
            Latest Updates
          </h2>

          <div className="flex items-center gap-3">
            <button
              id="latest-updates-view-all-btn"
              onClick={onViewAll}
              className="text-xs sm:text-sm font-medium text-zinc-400 hover:text-purple-400 transition-colors cursor-pointer"
            >
              View all
            </button>
            <div className="flex items-center gap-1">
              <button
                id="latest-scroll-prev"
                onClick={() => scroll('left')}
                className="p-1.5 rounded-lg bg-[#151320] border border-purple-900/30 text-zinc-400 hover:text-white hover:border-purple-600 transition-colors"
                aria-label="Previous updates"
              >
                <ChevronLeft className="w-4 h-4" />
              </button>
              <button
                id="latest-scroll-next"
                onClick={() => scroll('right')}
                className="p-1.5 rounded-lg bg-[#151320] border border-purple-900/30 text-zinc-400 hover:text-white hover:border-purple-600 transition-colors"
                aria-label="Next updates"
              >
                <ChevronRight className="w-4 h-4" />
              </button>
            </div>
          </div>
        </div>

        {/* Horizontal scroll cards */}
        <div
          ref={scrollRef}
          className="flex items-center gap-4 overflow-x-auto pb-3 pt-1 no-scrollbar scroll-smooth"
        >
          {mangas.map((manga) => {
            const isBookmarked = bookmarkedIds.has(manga.id) || manga.isBookmarked;
            return (
              <div
                key={manga.id}
                id={`latest-update-${manga.id}`}
                onClick={() => onSelectManga(manga)}
                className="group flex-shrink-0 w-64 sm:w-72 p-2.5 rounded-xl bg-[#13111d] border border-purple-900/30 hover:border-purple-600/50 transition-all duration-200 cursor-pointer flex items-center gap-3"
              >
                {/* Thumbnail */}
                <div className="w-16 h-20 rounded-lg overflow-hidden flex-shrink-0 bg-zinc-900 relative">
                  <img
                    src={manga.coverImage}
                    alt={manga.title}
                    className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-300"
                  />
                </div>

                {/* Details */}
                <div className="flex-1 min-w-0 flex flex-col justify-between h-20 py-0.5">
                  <div className="flex items-start justify-between gap-1">
                    <h4 className="text-sm font-bold text-white group-hover:text-purple-300 transition-colors truncate">
                      {manga.title}
                    </h4>
                    <button
                      id={`bookmark-btn-${manga.id}`}
                      onClick={(e) => onToggleBookmark(manga.id, e)}
                      className="p-1 text-zinc-400 hover:text-purple-400 transition-colors cursor-pointer"
                      title={isBookmarked ? 'Remove Bookmark' : 'Add Bookmark'}
                    >
                      <Bookmark
                        className={`w-3.5 h-3.5 ${
                          isBookmarked ? 'fill-purple-500 text-purple-500' : ''
                        }`}
                      />
                    </button>
                  </div>

                  <p className="text-xs text-zinc-400 font-medium">
                    Chapter {manga.latestChapter}
                  </p>

                  <div className="flex items-center justify-between text-[11px] text-zinc-400">
                    <span>{manga.updatedTimeAgo}</span>
                    <span className="flex items-center gap-1 text-zinc-400">
                      <Eye className="w-3 h-3" />
                      {manga.views}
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
