import React, { useState } from 'react';
import { Navbar } from './components/Navbar';
import { HeroSection } from './components/HeroSection';
import { TrendingToday } from './components/TrendingToday';
import { LatestUpdates } from './components/LatestUpdates';
import { PopularGenres } from './components/PopularGenres';
import { ContinueReading } from './components/ContinueReading';
import { TopRankings } from './components/TopRankings';
import { RecentlyAdded } from './components/RecentlyAdded';
import { CommunitySection } from './components/CommunitySection';
import { CtaBanner } from './components/CtaBanner';
import { Footer } from './components/Footer';
import { MdMangaDetailModal, type MdTarget } from './components/mangadex/MdMangaDetailModal';
import { FeaturedManga } from './components/mangadex/FeaturedManga';
import { SearchPage } from './components/mangadex/SearchPage';
import { SearchModal } from './components/SearchModal';
import { AuthModal } from './components/AuthModal';
import { CommunityModal } from './components/CommunityModal';

import {
  MANGAS as INITIAL_MANGAS,
  COMMUNITY_POSTS,
  TOP_CONTRIBUTORS,
  POPULAR_GENRES,
} from './data/mangaData';
import { Manga } from './types';
import { Star, Filter, ArrowLeft, BookmarkCheck } from 'lucide-react';

export default function App() {
  const [mangas, setMangas] = useState<Manga[]>(INITIAL_MANGAS);
  const [activeTab, setActiveTab] = useState<string>('home');
  const [selectedGenre, setSelectedGenre] = useState<string | null>(null);

  // Modals state
  // Everything that opens a manga now goes through MangaDex (details, chapters, reader).
  const [mdTarget, setMdTarget] = useState<MdTarget | null>(null);
  // Demo cards (trending, rankings, ...) only know a title, so resolve it on MangaDex.
  const setSelectedManga = (manga: Manga | null) => setMdTarget(manga ? { title: manga.title } : null);
  const [isSearchOpen, setIsSearchOpen] = useState(false);
  const [authModal, setAuthModal] = useState<{ isOpen: boolean; mode: 'login' | 'signup' }>({
    isOpen: false,
    mode: 'login',
  });
  const [isCommunityOpen, setIsCommunityOpen] = useState(false);
  const [communityPostId, setCommunityPostId] = useState<string | undefined>(undefined);

  // Bookmarks state
  const [bookmarkedIds, setBookmarkedIds] = useState<Set<string>>(
    new Set(['solo-leveling', 'one-piece', 'jujutsu-kaisen'])
  );
  const [userNotification, setUserNotification] = useState<string | null>(null);

  const showToast = (message: string) => {
    setUserNotification(message);
    setTimeout(() => {
      setUserNotification(null);
    }, 3500);
  };

  const handleToggleBookmark = (mangaId: string, e?: React.MouseEvent) => {
    e?.stopPropagation();
    const updated = new Set(bookmarkedIds);
    if (updated.has(mangaId)) {
      updated.delete(mangaId);
      showToast('Removed from bookmarks');
    } else {
      updated.add(mangaId);
      showToast('Added to bookmarks');
    }
    setBookmarkedIds(updated);
  };

  const handleStartReading = (manga: Manga, _chapterNum?: number) => {
    setMdTarget({ title: manga.title });
  };

  // Continue reading collection: items with readProgress
  const continueReadingMangas = mangas.filter(
    (m) => m.id === 'solo-leveling' || m.id === 'one-piece' || (m.readProgress && m.readProgress > 0)
  );

  // Top rankings collection
  const topRankedMangas = [...mangas].sort((a, b) => (a.rank || 99) - (b.rank || 99));

  // Recently added collection
  const recentlyAddedMangas = mangas.filter((m) =>
    ['sakamoto-days', 'mashle', 'undead-unluck', 'hells-paradise', 'yu-yu-hakusho'].includes(m.id)
  );

  // Filtered mangas for "Manga" tab or genre selection
  const filteredMangas = mangas.filter((m) => {
    if (!selectedGenre) return true;
    return m.genres.some((g) => g.toLowerCase() === selectedGenre.toLowerCase());
  });

  return (
    <div className="min-h-screen bg-[#0b0a10] text-[#f1f0f7] flex flex-col selection:bg-purple-600 selection:text-white">
      {/* Toast notification */}
      {userNotification && (
        <div className="fixed top-20 right-5 z-50 px-4 py-2.5 rounded-xl bg-purple-600 text-white font-semibold text-xs sm:text-sm shadow-xl shadow-purple-950/80 animate-in fade-in slide-in-from-top-3 flex items-center gap-2">
          <BookmarkCheck className="w-4 h-4" />
          <span>{userNotification}</span>
        </div>
      )}

      {/* Main Navbar */}
      <Navbar
        activeTab={activeTab}
        setActiveTab={(tab) => {
          setActiveTab(tab);
          window.scrollTo({ top: 0, behavior: 'smooth' });
        }}
        onOpenSearch={() => setIsSearchOpen(true)}
        onOpenAuth={(mode) => setAuthModal({ isOpen: true, mode })}
        onOpenBookmarks={() => setActiveTab('bookmarks')}
        bookmarkedCount={bookmarkedIds.size}
      />

      {/* Main Content Area */}
      <main className="flex-1">
        {activeTab === 'home' && (
          <div>
            {/* 1. Hero Showcase Section */}
            <HeroSection
              featuredMangas={mangas}
              onStartReading={handleStartReading}
              onBrowseManga={() => setActiveTab('manga')}
              onSelectManga={(manga) => setSelectedManga(manga)}
            />

            {/* 1b. Featured titles straight from MangaDex */}
            <FeaturedManga onSelect={(m) => setMdTarget({ id: m.id })} />

            {/* 2. Trending Today Section */}
            <TrendingToday
              mangas={mangas.filter((m) => m.isTrending)}
              onSelectManga={(manga) => setSelectedManga(manga)}
              onViewAll={() => setActiveTab('ranking')}
            />

            {/* 3. Latest Updates Section */}
            <LatestUpdates
              mangas={mangas.slice(5, 10)}
              onSelectManga={(manga) => setSelectedManga(manga)}
              onToggleBookmark={handleToggleBookmark}
              bookmarkedIds={bookmarkedIds}
              onViewAll={() => setActiveTab('manga')}
            />

            {/* 4. Popular Genres Section */}
            <PopularGenres
              selectedGenre={selectedGenre}
              onSelectGenre={(genre) => {
                setSelectedGenre(genre);
                if (genre) setActiveTab('genres');
              }}
              onViewAllGenres={() => setActiveTab('genres')}
            />

            {/* 5. Two-Column Row: Continue Reading & Top Rankings */}
            <section className="py-8 border-b border-purple-950/20">
              <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
                <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
                  <div className="lg:col-span-5">
                    <ContinueReading
                      items={continueReadingMangas.slice(0, 2)}
                      onContinue={handleStartReading}
                      onSelectManga={(manga) => setSelectedManga(manga)}
                    />
                  </div>

                  <div className="lg:col-span-7">
                    <TopRankings
                      rankings={topRankedMangas}
                      onSelectManga={(manga) => setSelectedManga(manga)}
                      onViewAll={() => setActiveTab('ranking')}
                    />
                  </div>
                </div>
              </div>
            </section>

            {/* 6. Two-Column Row: Recently Added & Community */}
            <section className="py-8 border-b border-purple-950/20">
              <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
                <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
                  <div className="lg:col-span-6">
                    <RecentlyAdded
                      mangas={recentlyAddedMangas}
                      onSelectManga={(manga) => setSelectedManga(manga)}
                      onToggleBookmark={handleToggleBookmark}
                      bookmarkedIds={bookmarkedIds}
                      onViewAll={() => setActiveTab('manga')}
                    />
                  </div>

                  <div className="lg:col-span-6">
                    <CommunitySection
                      posts={COMMUNITY_POSTS}
                      contributors={TOP_CONTRIBUTORS}
                      onOpenCommunityModal={(postId) => {
                        setCommunityPostId(postId);
                        setIsCommunityOpen(true);
                      }}
                    />
                  </div>
                </div>
              </div>
            </section>

            {/* 7. Call To Action Banner */}
            <CtaBanner onOpenAuth={() => setAuthModal({ isOpen: true, mode: 'signup' })} />
          </div>
        )}

        {/* Search / Explore tab: live MangaDex search */}
        {activeTab === 'manga' && <SearchPage onSelect={(m) => setMdTarget({ id: m.id })} />}

        {/* Genres Tab View */}
        {activeTab === 'genres' && (
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 space-y-8">
            <div>
              <h1 className="text-2xl sm:text-3xl font-extrabold text-white tracking-tight">
                Manga Genres & Categories
              </h1>
              <p className="text-sm text-zinc-400">
                Filter and browse stories tailored to your favorite flavors
              </p>
            </div>

            <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 gap-4">
              {POPULAR_GENRES.map((genre) => {
                const count = mangas.filter((m) =>
                  m.genres.some((g) => g.toLowerCase() === genre.name.toLowerCase())
                ).length;

                const isSelected = selectedGenre === genre.name;

                return (
                  <div
                    key={genre.name}
                    onClick={() => {
                      setSelectedGenre(isSelected ? null : genre.name);
                    }}
                    className={`p-5 rounded-2xl border transition-all cursor-pointer flex flex-col justify-between h-32 group ${
                      isSelected
                        ? 'bg-purple-900/40 border-purple-500 ring-2 ring-purple-500/50'
                        : 'bg-[#13111e] border-purple-900/30 hover:border-purple-600/50'
                    }`}
                  >
                    <div className="flex items-center justify-between">
                      <span className="text-sm font-bold text-white group-hover:text-purple-300 transition-colors">
                        {genre.name}
                      </span>
                      <span className="text-xs text-purple-400 bg-purple-950 px-2 py-0.5 rounded-full">
                        {count || 4} titles
                      </span>
                    </div>
                    <p className="text-xs text-zinc-400">
                      Explore top trending {genre.name.toLowerCase()} manga series and webtoons.
                    </p>
                  </div>
                );
              })}
            </div>

            {selectedGenre && (
              <div className="space-y-4 pt-4 border-t border-purple-950/30">
                <div className="flex items-center justify-between">
                  <h2 className="text-xl font-bold text-white">
                    Showing {selectedGenre} Manga
                  </h2>
                  <button
                    onClick={() => setSelectedGenre(null)}
                    className="text-xs text-purple-400 hover:underline"
                  >
                    Clear Filter
                  </button>
                </div>

                <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-5 gap-4">
                  {filteredMangas.map((manga) => (
                    <div
                      key={manga.id}
                      onClick={() => setSelectedManga(manga)}
                      className="group cursor-pointer"
                    >
                      <div className="aspect-[3/4] rounded-2xl overflow-hidden bg-zinc-900 border border-purple-900/30 group-hover:border-purple-600">
                        <img
                          src={manga.coverImage}
                          alt={manga.title}
                          className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-300"
                        />
                      </div>
                      <h4 className="text-xs sm:text-sm font-bold text-white mt-2 truncate">
                        {manga.title}
                      </h4>
                      <p className="text-[11px] text-zinc-400">
                        Chapter {manga.latestChapter}
                      </p>
                    </div>
                  ))}
                </div>
              </div>
            )}
          </div>
        )}

        {/* Rankings Tab View */}
        {activeTab === 'ranking' && (
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 space-y-6">
            <div>
              <h1 className="text-2xl sm:text-3xl font-extrabold text-white tracking-tight">
                Official Manga Leaderboard & Rankings
              </h1>
              <p className="text-sm text-zinc-400">
                The highest-rated manga series based on millions of reader reviews
              </p>
            </div>

            <div className="space-y-3">
              {topRankedMangas.map((manga, idx) => (
                <div
                  key={manga.id}
                  onClick={() => setSelectedManga(manga)}
                  className="p-4 rounded-2xl bg-[#13111d] border border-purple-900/30 hover:border-purple-600/50 transition-all flex items-center justify-between gap-4 cursor-pointer group"
                >
                  <div className="flex items-center gap-4 min-w-0">
                    <span className="w-8 text-center font-extrabold text-lg sm:text-xl text-purple-400">
                      #{idx + 1}
                    </span>
                    <img
                      src={manga.coverImage}
                      alt={manga.title}
                      className="w-12 h-16 sm:w-16 sm:h-20 rounded-xl object-cover"
                    />
                    <div className="min-w-0">
                      <h3 className="text-sm sm:text-base font-bold text-white group-hover:text-purple-300 transition-colors truncate">
                        {manga.title}
                      </h3>
                      <p className="text-xs text-zinc-400">
                        Chapter {manga.latestChapter} • {manga.genres.join(', ')}
                      </p>
                      <p className="text-[11px] text-zinc-500 mt-1 line-clamp-1">
                        {manga.synopsis}
                      </p>
                    </div>
                  </div>

                  <div className="flex items-center gap-4 flex-shrink-0">
                    <div className="text-right">
                      <div className="flex items-center gap-1 text-sm font-bold text-amber-400">
                        <Star className="w-4 h-4 fill-current" />
                        <span>{manga.rating}</span>
                      </div>
                      <span className="text-[11px] text-zinc-400">{manga.views} reads</span>
                    </div>

                    <button
                      onClick={(e) => {
                        e.stopPropagation();
                        handleStartReading(manga);
                      }}
                      className="hidden sm:inline-flex px-4 py-2 rounded-full bg-purple-600 hover:bg-purple-500 text-white font-semibold text-xs transition-colors"
                    >
                      Read Now
                    </button>
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}

        {/* Community Tab View */}
        {activeTab === 'community' && (
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 space-y-8">
            <div>
              <h1 className="text-2xl sm:text-3xl font-extrabold text-white tracking-tight">
                MangaVerse Community
              </h1>
              <p className="text-sm text-zinc-400">
                Discussions, theories, reviews, and top reader leaderboards
              </p>
            </div>

            <CommunitySection
              posts={COMMUNITY_POSTS}
              contributors={TOP_CONTRIBUTORS}
              onOpenCommunityModal={(postId) => {
                setCommunityPostId(postId);
                setIsCommunityOpen(true);
              }}
            />
          </div>
        )}

        {/* Bookmarks Tab View */}
        {activeTab === 'bookmarks' && (
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 space-y-6">
            <div className="flex items-center justify-between">
              <div>
                <h1 className="text-2xl sm:text-3xl font-extrabold text-white tracking-tight">
                  Your Bookmarked Manga
                </h1>
                <p className="text-sm text-zinc-400">
                  {bookmarkedIds.size} saved series in your library
                </p>
              </div>

              <button
                onClick={() => setActiveTab('home')}
                className="flex items-center gap-1.5 text-xs sm:text-sm text-purple-400 hover:underline"
              >
                <ArrowLeft className="w-4 h-4" />
                Back to Home
              </button>
            </div>

            {bookmarkedIds.size === 0 ? (
              <div className="p-12 text-center rounded-2xl bg-[#13111d] border border-purple-900/30 space-y-3">
                <p className="text-zinc-400">You haven&apos;t bookmarked any manga yet.</p>
                <button
                  onClick={() => setActiveTab('manga')}
                  className="px-4 py-2 rounded-xl bg-purple-600 text-white text-xs font-semibold"
                >
                  Browse Manga Catalog
                </button>
              </div>
            ) : (
              <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5 gap-4">
                {mangas
                  .filter((m) => bookmarkedIds.has(m.id))
                  .map((manga) => (
                    <div
                      key={manga.id}
                      onClick={() => setSelectedManga(manga)}
                      className="group rounded-2xl bg-[#13111d] border border-purple-900/30 hover:border-purple-600 p-3 cursor-pointer transition-all"
                    >
                      <div className="aspect-[3/4] rounded-xl overflow-hidden bg-zinc-900 mb-2">
                        <img
                          src={manga.coverImage}
                          alt={manga.title}
                          className="w-full h-full object-cover group-hover:scale-105 transition-transform"
                        />
                      </div>
                      <h4 className="text-xs sm:text-sm font-bold text-white truncate">
                        {manga.title}
                      </h4>
                      <div className="flex items-center justify-between text-[11px] text-zinc-400 mt-1">
                        <span>Ch. {manga.latestChapter}</span>
                        <button
                          onClick={(e) => handleToggleBookmark(manga.id, e)}
                          className="text-purple-400 hover:text-purple-300"
                        >
                          Remove
                        </button>
                      </div>
                    </div>
                  ))}
              </div>
            )}
          </div>
        )}
      </main>

      {/* Footer */}
      <Footer
        onNavClick={(tab) => {
          setActiveTab(tab);
          window.scrollTo({ top: 0, behavior: 'smooth' });
        }}
      />

      {/* Interactive Modals */}
      {/* 1. MangaDex details + chapters + reader */}
      {mdTarget && (
        <MdMangaDetailModal
          key={mdTarget.id ?? mdTarget.title}
          target={mdTarget}
          onClose={() => setMdTarget(null)}
        />
      )}

      {/* 2. Search Modal (MangaDex) */}
      <SearchModal
        isOpen={isSearchOpen}
        onClose={() => setIsSearchOpen(false)}
        onSelectManga={(m) => setMdTarget({ id: m.id })}
      />

      {/* 4. Authentication Modal */}
      <AuthModal
        isOpen={authModal.isOpen}
        mode={authModal.mode}
        onClose={() => setAuthModal({ isOpen: false, mode: 'login' })}
        onSuccess={(username) => {
          showToast(`Welcome to MangaVerse, ${username}!`);
        }}
      />

      {/* 5. Community Discussions Modal */}
      <CommunityModal
        isOpen={isCommunityOpen}
        onClose={() => setIsCommunityOpen(false)}
        posts={COMMUNITY_POSTS}
        contributors={TOP_CONTRIBUTORS}
        initialPostId={communityPostId}
      />
    </div>
  );
}
