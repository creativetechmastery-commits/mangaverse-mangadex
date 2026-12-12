import React from 'react';
import { ArrowRight } from 'lucide-react';
import ctaAnimeBanner from '../assets/images/cta_anime_banner_1789589662905.jpg';

interface CtaBannerProps {
  onOpenAuth: () => void;
}

export const CtaBanner: React.FC<CtaBannerProps> = ({ onOpenAuth }) => {
  return (
    <section className="py-8">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="relative rounded-3xl overflow-hidden border border-purple-800/40 bg-gradient-to-r from-purple-950 via-[#1c1236] to-[#2d124d] p-6 sm:p-10 flex flex-col sm:flex-row items-center justify-between gap-6 shadow-2xl shadow-purple-950/60">
          {/* Subtle background art overlay */}
          <div className="absolute inset-0 opacity-30 mix-blend-screen pointer-events-none">
            <img
              src={ctaAnimeBanner}
              alt="Manga Journey Artwork"
              className="w-full h-full object-cover object-right filter brightness-110 contrast-110"
            />
          </div>

          {/* Left Text */}
          <div className="relative z-10 text-center sm:text-left space-y-1.5 max-w-xl">
            <h2 className="text-2xl sm:text-3xl font-extrabold text-white tracking-tight">
              Start Your Manga Journey
            </h2>
            <p className="text-sm sm:text-base text-purple-200/80">
              Join thousands of readers and explore endless adventures.
            </p>
          </div>

          {/* Right Action Button */}
          <div className="relative z-10 flex-shrink-0">
            <button
              id="cta-create-account-btn"
              onClick={onOpenAuth}
              className="inline-flex items-center gap-2 px-6 py-3 rounded-full bg-white hover:bg-zinc-100 active:scale-95 text-purple-950 font-bold text-sm shadow-xl transition-all cursor-pointer group"
            >
              <span>Create Account</span>
              <ArrowRight className="w-4 h-4 text-purple-900 group-hover:translate-x-1 transition-transform" />
            </button>
          </div>
        </div>
      </div>
    </section>
  );
};
