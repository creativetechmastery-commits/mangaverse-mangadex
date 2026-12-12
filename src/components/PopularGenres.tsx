import React from 'react';
import {
  Flame,
  Sparkles,
  Heart,
  Skull,
  Laugh,
  Compass,
  GraduationCap,
  ArrowRight,
} from 'lucide-react';
import { POPULAR_GENRES } from '../data/mangaData';

interface PopularGenresProps {
  selectedGenre: string | null;
  onSelectGenre: (genre: string | null) => void;
  onViewAllGenres?: () => void;
}

export const PopularGenres: React.FC<PopularGenresProps> = ({
  selectedGenre,
  onSelectGenre,
  onViewAllGenres,
}) => {
  const getIcon = (iconName: string) => {
    switch (iconName) {
      case 'Flame':
        return <Flame className="w-4 h-4 text-purple-400" />;
      case 'Sparkles':
        return <Sparkles className="w-4 h-4 text-sky-400" />;
      case 'Heart':
        return <Heart className="w-4 h-4 text-pink-400" />;
      case 'Skull':
        return <Skull className="w-4 h-4 text-red-400" />;
      case 'Laugh':
        return <Laugh className="w-4 h-4 text-yellow-400" />;
      case 'Compass':
        return <Compass className="w-4 h-4 text-amber-400" />;
      case 'GraduationCap':
        return <GraduationCap className="w-4 h-4 text-teal-400" />;
      default:
        return <Sparkles className="w-4 h-4 text-purple-400" />;
    }
  };

  return (
    <section className="py-8 border-b border-purple-950/20">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <h2 className="text-xl sm:text-2xl font-bold text-white tracking-tight mb-5">
          Popular Genres
        </h2>

        <div className="flex items-center gap-3 overflow-x-auto pb-2 no-scrollbar">
          {POPULAR_GENRES.map((g) => {
            const isSelected = selectedGenre === g.name;
            return (
              <button
                key={g.name}
                id={`genre-pill-${g.name.toLowerCase()}`}
                onClick={() => onSelectGenre(isSelected ? null : g.name)}
                className={`flex items-center gap-2.5 px-4 py-2.5 rounded-xl border text-xs sm:text-sm font-semibold transition-all cursor-pointer whitespace-nowrap shadow-sm ${
                  isSelected
                    ? 'bg-purple-600 border-purple-500 text-white shadow-purple-600/30'
                    : 'bg-[#14121f] border-purple-900/30 text-zinc-300 hover:text-white hover:border-purple-700/50 hover:bg-[#1b182a]'
                }`}
              >
                {getIcon(g.iconName)}
                <span>{g.name}</span>
              </button>
            );
          })}

          <button
            id="genres-more-arrow-btn"
            onClick={onViewAllGenres}
            className="flex items-center justify-center p-2.5 rounded-xl bg-[#14121f] border border-purple-900/30 text-zinc-400 hover:text-white hover:border-purple-600 transition-colors cursor-pointer flex-shrink-0"
            title="Browse all genres"
          >
            <ArrowRight className="w-4 h-4" />
          </button>
        </div>
      </div>
    </section>
  );
};
