import React, { useState } from 'react';
import { Search, Bell, ChevronDown, Menu, X, Bookmark, Sparkles, BookOpen } from 'lucide-react';

interface NavbarProps {
  activeTab: string;
  setActiveTab: (tab: string) => void;
  onOpenSearch: () => void;
  onOpenAuth: (mode: 'login' | 'signup') => void;
  onOpenBookmarks?: () => void;
  bookmarkedCount?: number;
}

export const Navbar: React.FC<NavbarProps> = ({
  activeTab,
  setActiveTab,
  onOpenSearch,
  onOpenAuth,
  onOpenBookmarks,
  bookmarkedCount = 3,
}) => {
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [notificationsOpen, setNotificationsOpen] = useState(false);
  const [moreDropdownOpen, setMoreDropdownOpen] = useState(false);

  const navLinks = [
    { id: 'home', label: 'Home' },
    { id: 'manga', label: 'Manga' },
    { id: 'genres', label: 'Genres' },
    { id: 'ranking', label: 'Ranking' },
    { id: 'community', label: 'Community' },
  ];

  return (
    <header className="sticky top-0 z-40 w-full bg-[#0b0a10]/95 backdrop-blur-md border-b border-purple-950/30 transition-colors">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-16 flex items-center justify-between gap-4">
        {/* Logo */}
        <div className="flex items-center gap-8">
          <button
            id="nav-logo-btn"
            onClick={() => setActiveTab('home')}
            className="flex items-center gap-2.5 group text-left cursor-pointer focus:outline-none"
          >
            {/* Stylized M Logo matching screenshot */}
            <div className="w-8 h-8 rounded-lg bg-gradient-to-br from-purple-500 to-indigo-600 flex items-center justify-center shadow-lg shadow-purple-600/30 group-hover:shadow-purple-500/50 transition-all">
              <span className="font-extrabold text-white text-lg tracking-tighter">M</span>
            </div>
            <span className="font-bold text-xl tracking-tight text-white flex items-center">
              Manga<span className="text-purple-400">Verse</span>
            </span>
          </button>

          {/* Desktop Nav Links */}
          <nav className="hidden md:flex items-center gap-1">
            {navLinks.map((link) => {
              const isActive = activeTab === link.id;
              return (
                <button
                  key={link.id}
                  id={`nav-link-${link.id}`}
                  onClick={() => setActiveTab(link.id)}
                  className={`px-3.5 py-1.5 rounded-full text-sm font-medium transition-all cursor-pointer ${
                    isActive
                      ? 'bg-purple-600 text-white shadow-sm shadow-purple-600/40'
                      : 'text-zinc-300 hover:text-white hover:bg-zinc-800/50'
                  }`}
                >
                  {link.label}
                </button>
              );
            })}

            {/* More dropdown */}
            <div className="relative">
              <button
                id="nav-more-dropdown-btn"
                onClick={() => setMoreDropdownOpen(!moreDropdownOpen)}
                className="flex items-center gap-1 px-3 py-1.5 rounded-full text-sm font-medium text-zinc-300 hover:text-white hover:bg-zinc-800/50 transition-colors"
              >
                More <ChevronDown className="w-3.5 h-3.5 opacity-70" />
              </button>
              {moreDropdownOpen && (
                <div
                  id="nav-more-dropdown-menu"
                  className="absolute left-0 mt-2 w-44 rounded-xl bg-[#14121e] border border-purple-900/30 p-1.5 shadow-2xl shadow-purple-950/80 z-50 animate-in fade-in zoom-in-95 duration-150"
                >
                  <button
                    onClick={() => {
                      setActiveTab('manga');
                      setMoreDropdownOpen(false);
                    }}
                    className="w-full text-left px-3 py-2 text-sm text-zinc-300 hover:text-white hover:bg-purple-900/30 rounded-lg transition-colors flex items-center gap-2"
                  >
                    <BookOpen className="w-4 h-4 text-purple-400" />
                    New Releases
                  </button>
                  <button
                    onClick={() => {
                      onOpenBookmarks?.();
                      setMoreDropdownOpen(false);
                    }}
                    className="w-full text-left px-3 py-2 text-sm text-zinc-300 hover:text-white hover:bg-purple-900/30 rounded-lg transition-colors flex items-center justify-between"
                  >
                    <span className="flex items-center gap-2">
                      <Bookmark className="w-4 h-4 text-purple-400" />
                      Bookmarks
                    </span>
                    <span className="text-xs bg-purple-950 border border-purple-800/40 text-purple-300 px-1.5 py-0.5 rounded-full">
                      {bookmarkedCount}
                    </span>
                  </button>
                  <button
                    onClick={() => {
                      setActiveTab('community');
                      setMoreDropdownOpen(false);
                    }}
                    className="w-full text-left px-3 py-2 text-sm text-zinc-300 hover:text-white hover:bg-purple-900/30 rounded-lg transition-colors flex items-center gap-2"
                  >
                    <Sparkles className="w-4 h-4 text-purple-400" />
                    Top Contributors
                  </button>
                </div>
              )}
            </div>
          </nav>
        </div>

        {/* Center/Right Section: Search Bar & Actions */}
        <div className="flex items-center gap-3">
          {/* Quick Search trigger button */}
          <button
            id="nav-search-trigger"
            onClick={onOpenSearch}
            className="flex items-center gap-3 px-3.5 py-1.5 rounded-full bg-[#171523] hover:bg-[#201d30] border border-purple-900/20 hover:border-purple-600/40 text-zinc-400 text-xs sm:text-sm transition-all shadow-inner w-44 sm:w-60 group"
          >
            <Search className="w-3.5 h-3.5 text-zinc-400 group-hover:text-purple-400 transition-colors" />
            <span className="flex-1 text-left truncate">Search manga, genre...</span>
            <kbd className="hidden sm:inline-flex items-center gap-0.5 text-[10px] bg-[#221f33] text-zinc-400 px-1.5 py-0.5 rounded border border-purple-900/40 font-mono">
              ⌘K
            </kbd>
          </button>

          {/* Notifications button */}
          <div className="relative">
            <button
              id="nav-notification-btn"
              onClick={() => setNotificationsOpen(!notificationsOpen)}
              className="relative p-2 rounded-full text-zinc-300 hover:text-white hover:bg-zinc-800/60 transition-colors"
              title="Notifications"
            >
              <Bell className="w-4 h-4" />
              <span className="absolute top-1.5 right-1.5 w-2 h-2 rounded-full bg-purple-500 ring-2 ring-[#0b0a10]" />
            </button>

            {notificationsOpen && (
              <div
                id="nav-notifications-popover"
                className="absolute right-0 mt-2 w-72 sm:w-80 rounded-xl bg-[#14121e] border border-purple-900/30 p-3 shadow-2xl shadow-purple-950/80 z-50 text-left"
              >
                <div className="flex items-center justify-between pb-2 border-b border-purple-900/20 mb-2">
                  <span className="text-xs font-semibold uppercase tracking-wider text-purple-400">Updates</span>
                  <span className="text-[11px] text-zinc-400">Mark all as read</span>
                </div>
                <div className="space-y-2 text-xs">
                  <div className="p-2 rounded-lg bg-purple-950/30 border border-purple-800/30 hover:bg-purple-900/40 transition-colors cursor-pointer">
                    <p className="font-medium text-white">Solo Leveling Chapter 250 is out!</p>
                    <span className="text-[10px] text-zinc-400">Just now</span>
                  </div>
                  <div className="p-2 rounded-lg bg-zinc-900/60 hover:bg-purple-900/30 transition-colors cursor-pointer">
                    <p className="font-medium text-zinc-200">One Piece Chapter 1117 released</p>
                    <span className="text-[10px] text-zinc-400">3h ago</span>
                  </div>
                </div>
              </div>
            )}
          </div>

          {/* Auth buttons */}
          <div className="hidden sm:flex items-center gap-2">
            <button
              id="nav-login-btn"
              onClick={() => onOpenAuth('login')}
              className="px-3.5 py-1.5 text-sm font-medium text-zinc-300 hover:text-white transition-colors cursor-pointer"
            >
              Log in
            </button>
            <button
              id="nav-signup-btn"
              onClick={() => onOpenAuth('signup')}
              className="px-4 py-1.5 text-sm font-medium text-white bg-purple-600 hover:bg-purple-500 active:scale-95 rounded-full shadow-md shadow-purple-600/30 hover:shadow-purple-500/50 transition-all cursor-pointer"
            >
              Sign up
            </button>
          </div>

          {/* Mobile hamburger */}
          <button
            id="nav-mobile-menu-btn"
            onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
            className="md:hidden p-2 rounded-lg text-zinc-300 hover:bg-zinc-800"
          >
            {mobileMenuOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
          </button>
        </div>
      </div>

      {/* Mobile drawer */}
      {mobileMenuOpen && (
        <div className="md:hidden px-4 pt-2 pb-5 bg-[#0e0c16] border-b border-purple-900/30 space-y-3">
          <div className="flex flex-col space-y-1">
            {navLinks.map((link) => (
              <button
                key={link.id}
                onClick={() => {
                  setActiveTab(link.id);
                  setMobileMenuOpen(false);
                }}
                className={`px-3 py-2 rounded-lg text-left text-sm font-medium ${
                  activeTab === link.id ? 'bg-purple-600 text-white' : 'text-zinc-300 hover:bg-zinc-800/60'
                }`}
              >
                {link.label}
              </button>
            ))}
          </div>
          <div className="pt-2 border-t border-purple-900/30 flex items-center justify-between gap-3">
            <button
              onClick={() => {
                onOpenAuth('login');
                setMobileMenuOpen(false);
              }}
              className="flex-1 py-2 rounded-lg text-center text-sm font-medium border border-purple-900/40 text-zinc-200"
            >
              Log in
            </button>
            <button
              onClick={() => {
                onOpenAuth('signup');
                setMobileMenuOpen(false);
              }}
              className="flex-1 py-2 rounded-lg text-center text-sm font-medium bg-purple-600 text-white"
            >
              Sign up
            </button>
          </div>
        </div>
      )}
    </header>
  );
};
