import React from 'react';
import { View, GameState } from '../types';
import { Sun, Moon, ShieldCheck, ShieldAlert, PlusCircle } from 'lucide-react';
import { TvLogo } from './TvLogo';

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

  return (
    <header
      className={`sticky top-0 z-[100] ${themeStyle.bg} ${themeStyle.text} border-b-[3px] border-[#0D0D12] dark:border-white/25 select-none`}
    >
      {/* 1990s–2000s Cartoon Network Checkerboard + Fuchsia Pentadic Spectrum Trim */}
      <div className="h-2 w-full flex">
        <div className="w-24 sm:w-36 h-full cn-checker-sm border-r-2 border-[#0D0D12] shrink-0" />
        <div className="flex-1 h-full townsville-stripe" />
      </div>

      <div className="max-w-7xl mx-auto h-16 px-4 sm:px-6 lg:px-8 flex items-center justify-between gap-8">
        {/* Zone 1: Brand Wordmark */}
        <button
          type="button"
          onClick={() => setCurrentView('home')}
          className="flex items-center gap-3 group whitespace-nowrap shrink-0 text-left focus-visible:outline-2 focus-visible:outline-[#FF00FF]"
        >
          <TvLogo size="md" className="group-hover:scale-105 transition-transform" />
          <span className="font-bebas text-3xl tracking-tight leading-none">
            MY TV <span className="text-[#C800C8] dark:text-[#FF4DFF]">STAR</span>
          </span>
        </button>

        {/* Zone 2: Clean Single-Line Navigation Links */}
        <nav className="hidden md:flex items-center gap-6 text-sm font-bold whitespace-nowrap">
          <button
            type="button"
            onClick={() => setCurrentView('home')}
            className={`whitespace-nowrap shrink-0 hover:text-[#C800C8] dark:hover:text-[#FF4DFF] transition-colors ${
              currentView === 'home'
                ? 'text-[#C800C8] dark:text-[#FF4DFF] underline underline-offset-4 decoration-2'
                : ''
            }`}
          >
            Home
          </button>
          <button
            type="button"
            onClick={() => setCurrentView('roster')}
            className={`whitespace-nowrap shrink-0 hover:text-[#2652FF] dark:hover:text-[#5278FF] transition-colors ${
              currentView === 'roster'
                ? 'text-[#2652FF] dark:text-[#5278FF] underline underline-offset-4 decoration-2'
                : ''
            }`}
          >
            Talent Hub
          </button>
          <button
            type="button"
            onClick={() => setCurrentView('donation')}
            className={`whitespace-nowrap shrink-0 hover:text-[#008A52] dark:hover:text-[#00FF99] transition-colors ${
              currentView === 'donation'
                ? 'text-[#008A52] dark:text-[#00FF99] underline underline-offset-4 decoration-2'
                : ''
            }`}
          >
            Support
          </button>
          <span className="font-mono text-xs tabular-nums opacity-70 whitespace-nowrap shrink-0">
            ${gameState.money.toFixed(2)} · mytvstar.id
          </span>
        </nav>

        {/* Zone 3: Controls & Primary CTA */}
        <div className="flex items-center gap-2.5 shrink-0">
          <button
            type="button"
            onClick={toggleParentalControl}
            className={`px-3 py-1.5 rounded-lg border-2 border-[#0D0D12] dark:border-white/40 text-xs font-bold flex items-center gap-1.5 transition-colors whitespace-nowrap shrink-0 cn-press ${
              gameState.parentalControlUnder18
                ? 'bg-[#00FF99] text-[#0D0D12]'
                : 'bg-zinc-100 dark:bg-zinc-800'
            }`}
            title="Toggle PG-3+ Parental Control"
          >
            {gameState.parentalControlUnder18 ? (
              <ShieldCheck className="w-4 h-4" />
            ) : (
              <ShieldAlert className="w-4 h-4" />
            )}
            <span className="hidden sm:inline">
              {gameState.parentalControlUnder18 ? 'PG-3+' : 'All Ages'}
            </span>
          </button>

          <button
            type="button"
            onClick={toggleTheme}
            className="p-2 rounded-lg border-2 border-[#0D0D12] dark:border-white/40 hover:bg-[#99FF00] hover:text-[#0D0D12] transition-colors shrink-0 cn-press"
            title="Toggle Light or Dark Theme"
            aria-label="Toggle Light or Dark Theme"
          >
            {isDark ? <Sun className="w-4 h-4 text-[#99FF00]" /> : <Moon className="w-4 h-4" />}
          </button>

          <button
            type="button"
            onClick={onOpenNewStarCustomizer}
            className="px-4 py-2 rounded-lg font-bebas text-xl tracking-wide border-2 border-[#0D0D12] bg-[#FF00FF] text-[#0D0D12] hover:bg-[#00FF99] transition-colors flex items-center gap-1.5 whitespace-nowrap shrink-0 cn-shadow-sm cn-press"
          >
            <PlusCircle className="w-4 h-4" />
            <span>Create Star</span>
          </button>
        </div>
      </div>
    </header>
  );
};
