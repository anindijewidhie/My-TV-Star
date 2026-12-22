import React, { useState } from 'react';
import { View, GameState } from '../types';
import { Sun, Moon, ShieldCheck, ShieldAlert, PlusCircle, Menu, X } from 'lucide-react';
import { TvLogo } from './TvLogo';
import { FourColorBar } from './FourColorBar';

interface NavbarProps {
  currentView: View;
  setCurrentView: (view: View) => void;
  gameState: GameState;
  setGameState: React.Dispatch<React.SetStateAction<GameState>>;
  themeStyle: any;
  onOpenNewStarCustomizer: () => void;
}

export const Navbar: React.FC<NavbarProps> = ({
  currentView,
  setCurrentView,
  gameState,
  setGameState,
  themeStyle,
  onOpenNewStarCustomizer,
}) => {
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const isDark = gameState.theme === 'dark';

  const toggleTheme = () => {
    setGameState((prev) => ({
      ...prev,
      theme: prev.theme === 'dark' ? 'light' : 'dark',
    }));
  };

  const toggleParentalControl = () => {
    setGameState((prev) => ({
      ...prev,
      parentalControlUnder18: !prev.parentalControlUnder18,
    }));
  };

  const handleNavigate = (view: View) => {
    setMobileMenuOpen(false);
    setCurrentView(view);
  };

  return (
    <header
      className={`sticky top-0 z-[100] zepeto-glass ${themeStyle.text} border-b border-[#0D0D12]/15 dark:border-white/15 select-none`}
    >
      {/* Full-Width 4-Color Square Color Theory Bar */}
      <FourColorBar heightClass="h-2" />

      <div className="max-w-7xl mx-auto h-16 px-4 sm:px-6 lg:px-8 flex items-center justify-between gap-3 sm:gap-6">
        {/* Zone 1: Shared Sister-Game Brand Wordmark */}
        <button
          type="button"
          onClick={() => handleNavigate('home')}
          className="flex items-center whitespace-nowrap shrink-0 text-left min-h-[44px] focus-visible:outline-2 focus-visible:outline-[#FF00FF]"
        >
          <TvLogo size="md" variant="mytvstar" layout="lockup" />
        </button>

        {/* Zone 2: Clean Single-Line Navigation Links (Desktop & Tablet >= 768px) */}
        <nav className="hidden md:flex items-center gap-6 lg:gap-8 text-sm font-bold whitespace-nowrap">
          <button
            type="button"
            onClick={() => handleNavigate('home')}
            className={`whitespace-nowrap shrink-0 min-h-[44px] px-1 hover:text-[#B800B8] dark:hover:text-[#FF5CFF] transition-colors ${
              currentView === 'home'
                ? 'text-[#B800B8] dark:text-[#FF5CFF] underline underline-offset-4 decoration-2'
                : ''
            }`}
          >
            Home
          </button>
          <button
            type="button"
            onClick={() => handleNavigate('roster')}
            className={`whitespace-nowrap shrink-0 min-h-[44px] px-1 hover:text-[#005CC4] dark:hover:text-[#4DA6FF] transition-colors ${
              currentView === 'roster'
                ? 'text-[#005CC4] dark:text-[#4DA6FF] underline underline-offset-4 decoration-2'
                : ''
            }`}
          >
            Talent Hub
          </button>
          <button
            type="button"
            onClick={() => handleNavigate('donation')}
            className={`whitespace-nowrap shrink-0 min-h-[44px] px-1 hover:text-[#008020] dark:hover:text-[#2EE652] transition-colors ${
              currentView === 'donation'
                ? 'text-[#008020] dark:text-[#2EE652] underline underline-offset-4 decoration-2'
                : ''
            }`}
          >
            Support
          </button>
          <span className="font-mono text-xs tabular-nums opacity-65 whitespace-nowrap shrink-0 hidden lg:inline">
            ${gameState.money.toFixed(2)} · mytvstar.id
          </span>
        </nav>

        {/* Zone 3: Controls & Primary CTA */}
        <div className="flex items-center gap-2 shrink-0">
          <button
            type="button"
            onClick={toggleParentalControl}
            className={`min-h-[44px] px-3 rounded-xl border border-[#0D0D12]/15 dark:border-white/20 text-xs font-bold flex items-center gap-1.5 transition-colors whitespace-nowrap shrink-0 cn-press ${
              gameState.parentalControlUnder18
                ? 'bg-[#00E038] text-[#0D0D12] border-[#0D0D12]/25'
                : 'bg-white/85 dark:bg-[#14101E]/85'
            }`}
            title="Toggle PG-3+ Parental Control"
          >
            {gameState.parentalControlUnder18 ? (
              <ShieldCheck className="w-4 h-4 shrink-0" />
            ) : (
              <ShieldAlert className="w-4 h-4 shrink-0" />
            )}
            <span className="hidden sm:inline">
              {gameState.parentalControlUnder18 ? 'PG-3+' : 'All Ages'}
            </span>
          </button>

          <button
            type="button"
            onClick={toggleTheme}
            className="min-h-[44px] min-w-[44px] flex items-center justify-center rounded-xl border border-[#0D0D12]/15 dark:border-white/20 bg-white/85 dark:bg-[#14101E]/85 hover:bg-[#FF8000] hover:text-[#0D0D12] transition-colors shrink-0 cn-press"
            title="Toggle Light or Dark Theme"
            aria-label="Toggle Light or Dark Theme"
          >
            {isDark ? <Sun className="w-4 h-4 text-[#FF9E3D]" /> : <Moon className="w-4 h-4" />}
          </button>

          <button
            type="button"
            onClick={() => {
              setMobileMenuOpen(false);
              onOpenNewStarCustomizer();
            }}
            className="min-h-[44px] px-3.5 sm:px-4 rounded-xl font-bebas text-lg sm:text-xl tracking-wide border border-[#0D0D12]/20 bg-[#FF00FF] text-[#0D0D12] hover:bg-[#00E038] transition-colors flex items-center gap-1.5 whitespace-nowrap shrink-0 cn-shadow-sm cn-press"
          >
            <PlusCircle className="w-4 h-4 shrink-0" />
            <span>Create Star</span>
          </button>

          <button
            type="button"
            onClick={() => setMobileMenuOpen((v) => !v)}
            className="md:hidden min-h-[44px] min-w-[44px] flex items-center justify-center rounded-xl border border-[#0D0D12]/15 dark:border-white/20 bg-white/85 dark:bg-[#14101E]/85"
            aria-label={mobileMenuOpen ? 'Close navigation menu' : 'Open navigation menu'}
            aria-expanded={mobileMenuOpen}
          >
            {mobileMenuOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
          </button>
        </div>
      </div>

      {/* Responsive Mobile Navigation Drawer (< md) */}
      {mobileMenuOpen && (
        <div className="md:hidden border-t border-[#0D0D12]/12 dark:border-white/15 px-4 py-3 space-y-1.5 bg-white/95 dark:bg-[#14101E]/95">
          <button
            type="button"
            onClick={() => handleNavigate('home')}
            className={`w-full min-h-[44px] px-4 rounded-xl text-left font-bebas text-2xl flex items-center justify-between transition-colors ${
              currentView === 'home' ? 'bg-[#FF00FF]/18 text-[#B800B8] dark:text-[#FF5CFF]' : ''
            }`}
          >
            <span>Home</span>
          </button>
          <button
            type="button"
            onClick={() => handleNavigate('roster')}
            className={`w-full min-h-[44px] px-4 rounded-xl text-left font-bebas text-2xl flex items-center justify-between transition-colors ${
              currentView === 'roster' ? 'bg-[#0080FF]/18 text-[#005CC4] dark:text-[#4DA6FF]' : ''
            }`}
          >
            <span>Talent Hub</span>
          </button>
          <button
            type="button"
            onClick={() => handleNavigate('donation')}
            className={`w-full min-h-[44px] px-4 rounded-xl text-left font-bebas text-2xl flex items-center justify-between transition-colors ${
              currentView === 'donation' ? 'bg-[#00E038]/20 text-[#008020] dark:text-[#2EE652]' : ''
            }`}
          >
            <span>Support &amp; Grants</span>
          </button>
          <div className="pt-2 px-4 flex items-center justify-between text-xs font-mono opacity-75 border-t border-[#0D0D12]/10 dark:border-white/10">
            <span>Treasury: ${gameState.money.toFixed(2)}</span>
            <span>mytvstar.id</span>
          </div>
        </div>
      )}
    </header>
  );
};
