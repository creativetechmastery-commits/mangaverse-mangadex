import React from 'react';
import { ArrowRight, Bookmark } from 'lucide-react';
import { Manga } from '../types';

interface RecentlyAddedProps {
  mangas: Manga[];
  onSelectManga: (manga: Manga) => void;
  onToggleBookmark: (mangaId: string, e: React.MouseEvent) => void;
  bookmarkedIds: Set<string>;
  onViewAll?: () => void;
}

export const RecentlyAdded: React.FC<RecentlyAddedProps> = ({
  mangas,
  onSelectManga,
  onToggleBookmark,
  bookmarkedIds,
  onViewAll,
}) => {
  return (
    <div className="space-y-4">
      {/* Header */}
      <div className="flex items-center justify-between">
        <h2 className="text-xl sm:text-2xl font-bold text-white tracking-tight">
          Recently Added
        </h2>
        <button
          id="recently-added-view-all-btn"
          onClick={onViewAll}
          className="text-xs sm:text-sm font-medium text-zinc-400 hover:text-purple-400 flex items-center gap-1 transition-colors cursor-pointer"
        >
          <span>View all</span>
          <ArrowRight className="w-3.5 h-3.5" />
        </button>
      </div>

      {/* 5 Vertical Manga Covers Grid */}
      <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-5 gap-3.5">
        {mangas.slice(0, 5).map((manga) => {
          const isBookmarked = bookmarkedIds.has(manga.id) || manga.isBookmarked;

          return (
            <div
              key={manga.id}
              id={`recently-added-card-${manga.id}`}
              onClick={() => onSelectManga(manga)}
              className="group flex flex-col cursor-pointer transition-transform duration-200 hover:-translate-y-1"
            >
              {/* Cover Card */}
              <div className="relative aspect-[3/4] w-full rounded-2xl overflow-hidden bg-zinc-900 border border-purple-900/30 group-hover:border-purple-600/60 shadow-md">
                <img
                  src={manga.coverImage}
                  alt={manga.title}
                  className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
                />
                <div className="absolute inset-0 bg-gradient-to-t from-black/80 via-transparent to-black/30" />

                {/* Bookmark overlay button */}
                <button
                  id={`bookmark-recent-${manga.id}`}
                  onClick={(e) => onToggleBookmark(manga.id, e)}
                  className="absolute top-2 right-2 p-1.5 rounded-full bg-black/50 backdrop-blur-md text-zinc-300 hover:text-white hover:bg-black/80 transition-colors"
                  title="Bookmark"
                >
                  <Bookmark
                    className={`w-3.5 h-3.5 ${
                      isBookmarked ? 'fill-purple-500 text-purple-500' : ''
                    }`}
                  />
                </button>
              </div>

              {/* Title & Chapter */}
              <div className="mt-2 text-left">
                <h4 className="text-xs sm:text-sm font-bold text-white group-hover:text-purple-300 transition-colors truncate">
                  {manga.title}
                </h4>
                <p className="text-[11px] text-zinc-400 mt-0.5">
                  Chapter {manga.latestChapter}
                </p>
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
};
