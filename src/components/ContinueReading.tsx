import React from 'react';
import { Play } from 'lucide-react';
import { Manga } from '../types';

interface ContinueReadingProps {
  items: Manga[];
  onContinue: (manga: Manga, chapterNum?: number) => void;
  onSelectManga: (manga: Manga) => void;
}

export const ContinueReading: React.FC<ContinueReadingProps> = ({
  items,
  onContinue,
  onSelectManga,
}) => {
  return (
    <div className="space-y-4">
      <h2 className="text-xl sm:text-2xl font-bold text-white tracking-tight">
        Continue Reading
      </h2>

      <div className="space-y-3">
        {items.map((manga) => {
          const progress = manga.readProgress || 50;
          const chapterNum = manga.currentChapter || manga.latestChapter;

          return (
            <div
              key={manga.id}
              id={`continue-card-${manga.id}`}
              className="p-3 sm:p-4 rounded-2xl bg-[#13111d] border border-purple-900/30 hover:border-purple-600/50 transition-all duration-200 flex items-center justify-between gap-4 group"
            >
              {/* Thumbnail + info */}
              <div
                className="flex items-center gap-3.5 min-w-0 flex-1 cursor-pointer"
                onClick={() => onSelectManga(manga)}
              >
                <div className="w-14 h-18 sm:w-16 sm:h-20 rounded-xl overflow-hidden bg-zinc-900 flex-shrink-0 relative border border-purple-950/40">
                  <img
                    src={manga.coverImage}
                    alt={manga.title}
                    className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-300"
                  />
                </div>

                <div className="flex-1 min-w-0">
                  <h4 className="text-sm sm:text-base font-bold text-white group-hover:text-purple-300 transition-colors truncate">
                    {manga.title}
                  </h4>
                  <p className="text-xs text-zinc-400 mt-0.5">
                    Chapter {chapterNum}
                  </p>

                  {/* Progress bar matching screenshot */}
                  <div className="flex items-center gap-3 mt-2.5 max-w-xs">
                    <div className="flex-1 h-1.5 rounded-full bg-zinc-800 overflow-hidden">
                      <div
                        className="h-full bg-gradient-to-r from-purple-600 to-purple-400 rounded-full"
                        style={{ width: `${progress}%` }}
                      />
                    </div>
                    <span className="text-xs font-semibold text-purple-400">
                      {progress}%
                    </span>
                  </div>
                </div>
              </div>

              {/* Continue button */}
              <button
                id={`continue-action-btn-${manga.id}`}
                onClick={() => onContinue(manga, chapterNum)}
                className="px-4 sm:px-5 py-2 rounded-full bg-purple-600 hover:bg-purple-500 active:scale-95 text-white text-xs sm:text-sm font-semibold shadow-md shadow-purple-600/30 hover:shadow-purple-500/50 transition-all flex items-center gap-1.5 cursor-pointer flex-shrink-0"
              >
                <span>Continue</span>
                <Play className="w-3 h-3 fill-current" />
              </button>
            </div>
          );
        })}
      </div>
    </div>
  );
};
