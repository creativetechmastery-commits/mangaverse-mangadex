import React from 'react';
import { ArrowRight, Star } from 'lucide-react';
import { Manga } from '../types';
import berserkGutsArt from '../assets/images/berserk_guts_art_1789589649986.jpg';

interface TopRankingsProps {
  rankings: Manga[];
  onSelectManga: (manga: Manga) => void;
  onViewAll?: () => void;
}

export const TopRankings: React.FC<TopRankingsProps> = ({
  rankings,
  onSelectManga,
  onViewAll,
}) => {
  // Badge styling for top ranks
  const getRankBadge = (rank: number) => {
    switch (rank) {
      case 1:
        return 'bg-amber-500/20 text-amber-300 border-amber-500/40';
      case 2:
        return 'bg-zinc-300/20 text-zinc-200 border-zinc-400/40';
      case 3:
        return 'bg-amber-700/20 text-amber-400 border-amber-700/40';
      default:
        return 'bg-zinc-800 text-zinc-400 border-zinc-700/40';
    }
  };

  return (
    <div className="space-y-4">
      {/* Header */}
      <div className="flex items-center justify-between">
        <h2 className="text-xl sm:text-2xl font-bold text-white tracking-tight">
          Top Rankings
        </h2>
        <button
          id="top-rankings-view-all-btn"
          onClick={onViewAll}
          className="text-xs sm:text-sm font-medium text-zinc-400 hover:text-purple-400 flex items-center gap-1 transition-colors cursor-pointer"
        >
          <span>View all</span>
          <ArrowRight className="w-3.5 h-3.5" />
        </button>
      </div>

      {/* Card container with split rankings and atmospheric illustration */}
      <div className="relative rounded-2xl bg-[#13111d] border border-purple-900/30 overflow-hidden p-4 sm:p-5 flex flex-col md:flex-row items-stretch justify-between gap-4">
        {/* Ranked list items */}
        <div className="w-full md:w-3/5 space-y-3 z-10">
          {rankings.slice(0, 5).map((manga, idx) => {
            const rank = idx + 1;
            return (
              <div
                key={manga.id}
                id={`ranking-item-${rank}`}
                onClick={() => onSelectManga(manga)}
                className="group flex items-center justify-between p-2 rounded-xl hover:bg-purple-950/30 transition-colors cursor-pointer"
              >
                <div className="flex items-center gap-3 min-w-0">
                  {/* Rank number badge */}
                  <div
                    className={`w-6 h-6 rounded-md border flex items-center justify-center text-xs font-bold flex-shrink-0 ${getRankBadge(
                      rank
                    )}`}
                  >
                    {rank}
                  </div>

                  {/* Tiny cover thumbnail */}
                  <img
                    src={manga.coverImage}
                    alt={manga.title}
                    className="w-8 h-10 rounded-md object-cover flex-shrink-0 border border-purple-950"
                  />

                  {/* Title & Chapter */}
                  <div className="min-w-0">
                    <h4 className="text-xs sm:text-sm font-bold text-white group-hover:text-purple-300 transition-colors truncate">
                      {manga.title}
                    </h4>
                    <p className="text-[11px] text-zinc-400">
                      Chapter {manga.latestChapter}
                    </p>
                  </div>
                </div>

                {/* Star rating */}
                <div className="flex items-center gap-1 text-xs text-amber-400 font-semibold pl-2 flex-shrink-0">
                  <Star className="w-3 h-3 fill-amber-400 text-amber-400" />
                  <span>{manga.rating}</span>
                </div>
              </div>
            );
          })}
        </div>

        {/* Right side Berserk / Guts atmospheric illustration matching screenshot */}
        <div className="relative md:w-2/5 min-h-[160px] md:min-h-auto rounded-xl overflow-hidden hidden sm:block">
          <img
            src={berserkGutsArt}
            alt="Berserk Guts Artwork"
            className="w-full h-full object-cover brightness-85 contrast-110 hover:scale-105 transition-transform duration-500"
          />
          {/* Gradients blending into the card */}
          <div className="absolute inset-0 bg-gradient-to-r from-[#13111d] via-transparent to-black/30" />
          <div className="absolute inset-0 bg-gradient-to-t from-[#13111d] via-transparent to-transparent" />
          <div className="absolute bottom-2 right-2 px-2 py-0.5 rounded bg-black/70 backdrop-blur-sm text-[10px] text-zinc-300 border border-white/10">
            Featured Berserk
          </div>
        </div>
      </div>
    </div>
  );
};
