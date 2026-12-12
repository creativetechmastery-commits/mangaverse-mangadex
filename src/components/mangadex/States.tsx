import React from 'react';
import { AlertTriangle, RotateCw, SearchX } from 'lucide-react';
import { friendlyError } from '../../api/mangadex';

export const GridSkeleton: React.FC<{ count?: number }> = ({ count = 6 }) => (
  <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-6 gap-4" aria-busy="true" aria-label="Loading">
    {Array.from({ length: count }).map((_, i) => (
      <div key={i} className="rounded-2xl bg-[#13111d] border border-purple-900/20 p-2.5 animate-pulse">
        <div className="aspect-[3/4] rounded-xl bg-zinc-800/60 mb-2.5" />
        <div className="h-3 w-3/4 rounded bg-zinc-800/60 mb-2" />
        <div className="h-2.5 w-1/2 rounded bg-zinc-800/40" />
      </div>
    ))}
  </div>
);

export const ErrorState: React.FC<{ error: unknown; onRetry?: () => void; compact?: boolean }> = ({
  error,
  onRetry,
  compact,
}) => (
  <div
    role="alert"
    className={`rounded-2xl bg-red-950/20 border border-red-900/40 text-center ${compact ? 'p-4' : 'p-8'} space-y-3`}
  >
    <AlertTriangle className="w-6 h-6 text-red-400 mx-auto" />
    <p className="text-sm text-red-200">{friendlyError(error)}</p>
    {onRetry && (
      <button
        onClick={onRetry}
        className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-red-600/80 hover:bg-red-600 text-white text-xs font-semibold"
      >
        <RotateCw className="w-3.5 h-3.5" /> Try again
      </button>
    )}
  </div>
);

export const EmptyState: React.FC<{ title: string; hint?: string }> = ({ title, hint }) => (
  <div className="rounded-2xl bg-[#13111d] border border-purple-900/30 p-10 text-center space-y-2">
    <SearchX className="w-6 h-6 text-purple-400 mx-auto" />
    <p className="text-sm font-semibold text-white">{title}</p>
    {hint && <p className="text-xs text-zinc-400">{hint}</p>}
  </div>
);

export const MANGADEX_CREDIT =
  'Manga data and chapters provided by MangaDex. Credits to the respective scanlation groups.';
