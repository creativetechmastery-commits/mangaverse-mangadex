import React from 'react';
import type { MdManga } from '../../api/mangadex';

export const statusLabel = (s: string) => s.charAt(0).toUpperCase() + s.slice(1);

interface Props {
  manga: MdManga;
  onSelect: (manga: MdManga) => void;
  /** Show description, extra tags and the MangaDex ID (search page). */
  detailed?: boolean;
}

export const MangaCard: React.FC<Props> = ({ manga, onSelect, detailed }) => (
  <button
    type="button"
    onClick={() => onSelect(manga)}
    className="group text-left rounded-2xl bg-[#13111d] border border-purple-900/30 hover:border-purple-600/50 p-2.5 flex flex-col cursor-pointer transition-all hover:-translate-y-1 hover:shadow-xl shadow-purple-950/50"
  >
    <div className="relative aspect-[3/4] rounded-xl overflow-hidden bg-zinc-900 mb-2.5">
      {manga.coverUrl ? (
        <img
          src={manga.coverUrl}
          alt={`${manga.title} cover`}
          loading="lazy"
          className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-300"
        />
      ) : (
        <div className="w-full h-full grid place-items-center text-xs text-zinc-600">No cover</div>
      )}
      <span className="absolute top-2 left-2 px-1.5 py-0.5 rounded bg-black/70 backdrop-blur-sm text-[10px] font-semibold text-purple-300">
        {statusLabel(manga.status)}
      </span>
    </div>

    <h4 className="text-xs sm:text-sm font-bold text-white group-hover:text-purple-300 transition-colors line-clamp-2">
      {manga.title}
    </h4>

    {detailed ? (
      <>
        <p className="text-[11px] text-zinc-400 mt-1 line-clamp-3">{manga.description || 'No description available.'}</p>
        <div className="mt-2 flex flex-wrap gap-1">
          {manga.tags.slice(0, 4).map((t) => (
            <span key={t} className="px-1.5 py-0.5 rounded bg-[#191629] border border-purple-900/30 text-[10px] text-purple-300">
              {t}
            </span>
          ))}
        </div>
        <p className="mt-2 text-[9px] text-zinc-600 font-mono truncate" title={manga.id}>
          ID: {manga.id}
        </p>
      </>
    ) : (
      <p className="text-[11px] text-zinc-500 mt-1 truncate">{manga.tags.slice(0, 2).join(' · ')}</p>
    )}
  </button>
);
