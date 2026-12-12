import React, { useState } from 'react';
import { Sparkles, ArrowRight, LayoutGrid, Flame } from 'lucide-react';
import { Manga } from '../types';
import heroJinwooBg from '../assets/images/hero_jinwoo_bg_1789589636827.jpg';

interface HeroSectionProps {
  featuredMangas: Manga[];
  onStartReading: (manga: Manga, chapterNum?: number) => void;
  onBrowseManga: () => void;
  onSelectManga: (manga: Manga) => void;
}

export const HeroSection: React.FC<HeroSectionProps> = ({
  featuredMangas,
  onStartReading,
  onBrowseManga,
  onSelectManga,
}) => {
  const [activeIndex, setActiveIndex] = useState(0);

  const activeManga = featuredMangas[activeIndex] || featuredMangas[0];

  return (
    <section className="relative overflow-hidden pt-8 pb-14 sm:pb-20 border-b border-purple-950/30">
      {/* Authentic Hero Anime Artwork Background Layer */}
      <div className="absolute inset-0 -z-10 overflow-hidden pointer-events-none">
        <img
          src={heroJinwooBg}
          alt="Sung Jin-Woo Shadow Monarch Artwork"
          className="w-full h-full object-cover object-right md:object-center opacity-30 mix-blend-screen scale-105 filter contrast-125"
        />
        {/* Gradients for smooth blending into dark backdrop */}
        <div className="absolute inset-0 bg-gradient-to-r from-[#0b0a10] via-[#0b0a10]/85 to-transparent" />
        <div className="absolute inset-0 bg-gradient-to-t from-[#0b0a10] via-transparent to-[#0b0a10]/60" />
        <div className="absolute inset-0 bg-gradient-to-b from-[#0b0a10]/80 via-transparent to-[#0b0a10]" />
      </div>

      {/* Background radial glow & aura */}
      <div className="absolute top-0 right-1/4 -z-10 w-[550px] h-[450px] bg-purple-700/20 rounded-full blur-[140px] pointer-events-none" />
      <div className="absolute top-1/2 left-10 -z-10 w-[350px] h-[350px] bg-indigo-600/15 rounded-full blur-[120px] pointer-events-none" />

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-12 items-center">
          {/* Left Column: Headlines & Call to actions */}
          <div className="lg:col-span-6 space-y-6 text-left">
            {/* New Chapter Released badge */}
            <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-purple-950/40 border border-purple-800/40 text-purple-300 text-xs font-medium tracking-wide shadow-sm">
              <Sparkles className="w-3.5 h-3.5 text-purple-400 animate-pulse" />
              <span>New Chapter Released</span>
            </div>

            {/* Main Headline */}
            <h1 className="text-4xl sm:text-5xl lg:text-6xl font-extrabold tracking-tight text-white leading-[1.12]">
              Read Unlimited Manga <br />
              Anytime{' '}
              <span className="text-transparent bg-clip-text bg-gradient-to-r from-purple-400 via-purple-300 to-indigo-300">
                Anywhere
              </span>
            </h1>

            {/* Subtitle */}
            <p className="text-zinc-400 text-base sm:text-lg max-w-md">
              Explore thousands of manga updated every day.
            </p>

            {/* Action Buttons */}
            <div className="flex flex-wrap items-center gap-3.5 pt-2">
              <button
                id="hero-start-reading-btn"
                onClick={() => onStartReading(activeManga, activeManga.latestChapter)}
                className="inline-flex items-center justify-center gap-2 px-6 py-3 rounded-xl bg-purple-600 hover:bg-purple-500 active:scale-95 text-white font-semibold text-sm sm:text-base shadow-lg shadow-purple-600/35 hover:shadow-purple-500/50 transition-all cursor-pointer group"
              >
                <span>Start Reading</span>
                <ArrowRight className="w-4 h-4 group-hover:translate-x-1 transition-transform" />
              </button>

              <button
                id="hero-browse-manga-btn"
                onClick={onBrowseManga}
                className="inline-flex items-center justify-center gap-2 px-6 py-3 rounded-xl bg-[#181525] hover:bg-[#221e33] border border-purple-900/30 hover:border-purple-700/50 active:scale-95 text-zinc-200 font-semibold text-sm sm:text-base transition-all cursor-pointer"
              >
                <span>Browse Manga</span>
                <LayoutGrid className="w-4 h-4 text-purple-400" />
              </button>
            </div>
          </div>

          {/* Right Column: Hero Visual Manga Showcase Cards */}
          <div className="lg:col-span-6 relative flex flex-col items-center lg:items-end justify-center">
            {/* Stacked Preview Cards Container */}
            <div className="relative w-full max-w-[500px] h-[360px] sm:h-[400px] flex items-center justify-center lg:justify-end">
              {/* Solo Leveling Shadow Aura Glow */}
              <div className="absolute w-52 h-72 bg-purple-600/30 rounded-2xl blur-3xl -z-10" />

              {/* Staggered Card 3: Chainsaw Man */}
              <div
                onClick={() => setActiveIndex(2)}
                className="absolute right-0 sm:right-2 top-10 w-36 sm:w-44 h-56 sm:h-64 rounded-2xl overflow-hidden shadow-2xl border border-purple-900/40 opacity-55 scale-85 hover:opacity-80 transition-all cursor-pointer z-10 hidden sm:block"
                style={{ transform: 'translateX(20px) scale(0.85)' }}
              >
                <img
                  src={featuredMangas[2]?.coverImage}
                  alt={featuredMangas[2]?.title}
                  className="w-full h-full object-cover brightness-75"
                />
                <div className="absolute inset-0 bg-gradient-to-t from-black/90 via-black/30 to-transparent p-3 flex flex-col justify-end">
                  <h4 className="text-xs font-bold text-white truncate">{featuredMangas[2]?.title}</h4>
                  <p className="text-[10px] text-zinc-400">Chapter {featuredMangas[2]?.latestChapter}</p>
                </div>
              </div>

              {/* Staggered Card 2: One Piece */}
              <div
                onClick={() => setActiveIndex(1)}
                className="absolute right-12 sm:right-16 top-6 w-44 sm:w-52 h-64 sm:h-76 rounded-2xl overflow-hidden shadow-2xl border border-purple-800/40 opacity-80 scale-92 hover:opacity-95 transition-all cursor-pointer z-20"
                style={{ transform: 'translateX(10px) scale(0.92)' }}
              >
                <img
                  src={featuredMangas[1]?.coverImage}
                  alt={featuredMangas[1]?.title}
                  className="w-full h-full object-cover brightness-85"
                />
                <div className="absolute inset-0 bg-gradient-to-t from-black/90 via-black/30 to-transparent p-3.5 flex flex-col justify-end">
                  <h4 className="text-xs sm:text-sm font-bold text-white truncate">{featuredMangas[1]?.title}</h4>
                  <p className="text-[11px] text-zinc-400">Chapter {featuredMangas[1]?.latestChapter}</p>
                </div>
              </div>

              {/* Main Featured Card (Solo Leveling or Active) */}
              <div
                onClick={() => onSelectManga(activeManga)}
                className="relative left-0 sm:-left-6 w-52 sm:w-64 h-76 sm:h-92 rounded-2xl overflow-hidden shadow-2xl shadow-purple-950/80 border-2 border-purple-500/40 hover:border-purple-400 transition-all duration-300 cursor-pointer z-30 group"
              >
                <img
                  src={activeManga.coverImage}
                  alt={activeManga.title}
                  className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
                />

                {/* Hot Badge */}
                {activeManga.isHot && (
                  <div className="absolute top-3 right-3 px-2.5 py-0.5 rounded-full bg-red-600/90 text-white text-[11px] font-extrabold tracking-wider uppercase flex items-center gap-1 shadow-lg shadow-red-600/40">
                    <Flame className="w-3 h-3 fill-current" />
                    HOT
                  </div>
                )}

                {/* Gradient overlay & Details */}
                <div className="absolute inset-0 bg-gradient-to-t from-[#0b0a10] via-[#0b0a10]/40 to-transparent p-4 flex flex-col justify-end">
                  <h3 className="text-base sm:text-lg font-bold text-white tracking-tight group-hover:text-purple-300 transition-colors">
                    {activeManga.title}
                  </h3>
                  <div className="flex items-center justify-between text-xs text-zinc-300 mt-1">
                    <span>Chapter {activeManga.latestChapter}</span>
                    <span className="text-amber-400 flex items-center gap-1">★ {activeManga.rating}</span>
                  </div>
                </div>
              </div>
            </div>

            {/* Slider Pagination Dots (matching screenshot) */}
            <div className="flex items-center gap-1.5 mt-4 sm:mt-6">
              {[0, 1, 2, 3].map((dotIdx) => {
                const isActive = activeIndex === dotIdx;
                return (
                  <button
                    key={dotIdx}
                    id={`hero-dot-${dotIdx}`}
                    onClick={() => setActiveIndex(dotIdx % featuredMangas.length)}
                    aria-label={`Slide ${dotIdx + 1}`}
                    className={`h-1.5 rounded-full transition-all cursor-pointer ${
                      isActive ? 'w-6 bg-purple-500' : 'w-2 bg-zinc-700 hover:bg-zinc-500'
                    }`}
                  />
                );
              })}
            </div>
          </div>
        </div>
      </div>
    </section>
  );
};
