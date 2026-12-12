import React from 'react';
import { ChevronUp, Twitter, Instagram, Youtube, MessageCircle } from 'lucide-react';

interface FooterProps {
  onNavClick: (tab: string) => void;
}

export const Footer: React.FC<FooterProps> = ({ onNavClick }) => {
  const scrollToTop = () => {
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  return (
    <footer className="mt-12 bg-[#09080e] border-t border-purple-950/30 pt-12 pb-8 text-zinc-400">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="grid grid-cols-1 md:grid-cols-12 gap-8 pb-10 border-b border-purple-950/20">
          {/* Brand Col */}
          <div className="md:col-span-4 space-y-4 text-left">
            <div className="flex items-center gap-2.5">
              <div className="w-8 h-8 rounded-lg bg-gradient-to-br from-purple-500 to-indigo-600 flex items-center justify-center shadow-lg shadow-purple-600/30">
                <span className="font-extrabold text-white text-lg">M</span>
              </div>
              <span className="font-bold text-xl tracking-tight text-white">
                Manga<span className="text-purple-400">Verse</span>
              </span>
            </div>

            <p className="text-sm text-zinc-400 max-w-sm leading-relaxed">
              Your ultimate destination for reading manga online. Read more. Discover more.
            </p>
          </div>

          {/* Explore Col */}
          <div className="md:col-span-2 space-y-3 text-left">
            <h4 className="text-sm font-bold text-white uppercase tracking-wider">
              Explore
            </h4>
            <ul className="space-y-2 text-xs sm:text-sm">
              <li>
                <button
                  onClick={() => onNavClick('manga')}
                  className="hover:text-purple-400 transition-colors"
                >
                  Manga
                </button>
              </li>
              <li>
                <button
                  onClick={() => onNavClick('genres')}
                  className="hover:text-purple-400 transition-colors"
                >
                  Genres
                </button>
              </li>
              <li>
                <button
                  onClick={() => onNavClick('ranking')}
                  className="hover:text-purple-400 transition-colors"
                >
                  Ranking
                </button>
              </li>
              <li>
                <button
                  onClick={() => onNavClick('manga')}
                  className="hover:text-purple-400 transition-colors"
                >
                  New Releases
                </button>
              </li>
            </ul>
          </div>

          {/* Support Col */}
          <div className="md:col-span-2 space-y-3 text-left">
            <h4 className="text-sm font-bold text-white uppercase tracking-wider">
              Support
            </h4>
            <ul className="space-y-2 text-xs sm:text-sm">
              <li>
                <a href="#support" className="hover:text-purple-400 transition-colors">
                  Help Center
                </a>
              </li>
              <li>
                <a href="#support" className="hover:text-purple-400 transition-colors">
                  Contact Us
                </a>
              </li>
              <li>
                <a href="#support" className="hover:text-purple-400 transition-colors">
                  Privacy Policy
                </a>
              </li>
              <li>
                <a href="#support" className="hover:text-purple-400 transition-colors">
                  Terms of Service
                </a>
              </li>
            </ul>
          </div>

          {/* Community Col */}
          <div className="md:col-span-2 space-y-3 text-left">
            <h4 className="text-sm font-bold text-white uppercase tracking-wider">
              Community
            </h4>
            <ul className="space-y-2 text-xs sm:text-sm">
              <li>
                <button
                  onClick={() => onNavClick('community')}
                  className="hover:text-purple-400 transition-colors"
                >
                  Discord
                </button>
              </li>
              <li>
                <button
                  onClick={() => onNavClick('community')}
                  className="hover:text-purple-400 transition-colors"
                >
                  Reddit
                </button>
              </li>
              <li>
                <button
                  onClick={() => onNavClick('community')}
                  className="hover:text-purple-400 transition-colors"
                >
                  Twitter
                </button>
              </li>
              <li>
                <button
                  onClick={() => onNavClick('community')}
                  className="hover:text-purple-400 transition-colors"
                >
                  News & Updates
                </button>
              </li>
            </ul>
          </div>

          {/* Stay Connected Col */}
          <div className="md:col-span-2 space-y-3 text-left">
            <h4 className="text-sm font-bold text-white uppercase tracking-wider">
              Stay Connected
            </h4>
            <div className="flex items-center gap-2 pt-1">
              <a
                href="#discord"
                aria-label="Discord"
                className="p-2 rounded-lg bg-[#14121f] border border-purple-900/30 text-zinc-300 hover:text-white hover:border-purple-600 transition-colors"
              >
                <MessageCircle className="w-4 h-4" />
              </a>
              <a
                href="#twitter"
                aria-label="Twitter"
                className="p-2 rounded-lg bg-[#14121f] border border-purple-900/30 text-zinc-300 hover:text-white hover:border-purple-600 transition-colors"
              >
                <Twitter className="w-4 h-4" />
              </a>
              <a
                href="#instagram"
                aria-label="Instagram"
                className="p-2 rounded-lg bg-[#14121f] border border-purple-900/30 text-zinc-300 hover:text-white hover:border-purple-600 transition-colors"
              >
                <Instagram className="w-4 h-4" />
              </a>
              <a
                href="#youtube"
                aria-label="YouTube"
                className="p-2 rounded-lg bg-[#14121f] border border-purple-900/30 text-zinc-300 hover:text-white hover:border-purple-600 transition-colors"
              >
                <Youtube className="w-4 h-4" />
              </a>
            </div>
          </div>
        </div>

        {/* Bottom copyright & back to top */}
        <div className="pt-6 flex flex-col sm:flex-row items-center justify-between gap-4 text-xs">
          <div className="space-y-1 text-center sm:text-left">
            <p>© 2026 MangaVerse. All rights reserved.</p>
            <p className="text-zinc-500">
              Manga data and chapters provided by{' '}
              <a href="https://mangadex.org" target="_blank" rel="noopener noreferrer" className="text-purple-400 hover:underline">
                MangaDex
              </a>
              . Credits to the respective scanlation groups. MangaVerse is not affiliated with MangaDex.
            </p>
          </div>

          <button
            id="footer-back-to-top-btn"
            onClick={scrollToTop}
            className="p-2 rounded-lg bg-[#151322] border border-purple-900/30 text-zinc-400 hover:text-white hover:border-purple-600 transition-colors flex items-center gap-1.5 cursor-pointer"
          >
            <span>Top</span>
            <ChevronUp className="w-3.5 h-3.5" />
          </button>
        </div>
      </div>
    </footer>
  );
};
