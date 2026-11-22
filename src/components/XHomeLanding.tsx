import React, { useState } from 'react';
import { PlusCircle, User, ArrowRight, ChevronLeft, ChevronRight, Tv, Sparkles, Radio } from 'lucide-react';
import { GameState } from '../types';
import { TvLogo } from './TvLogo';
import { AvatarVisual } from './AvatarVisual';

interface XHomeLandingProps {
  themeStyle: any;
  onEnterRoster: () => void;
  onOpenNewStarCustomizer: () => void;
  onLoginProducer: () => void;
  gameState: GameState;
}

const CN_CHANNEL_BLOCKS = [
  {
    era: '1998 · Townsville Prime',
    show: 'Powerpuff Heroics',
    accent: '#FF00FF',
    textDark: true,
    desc: 'Bold cel-shaded heroines, crisp ink outlines, and high-voltage studio saves.',
    spotlightIdx: 1,
  },
  {
    era: '1997 · Late Night Comedy',
    show: 'Bravo Spotlight',
    accent: '#99FF00',
    textDark: true,
    desc: 'Towering pompadours, cool shades, and smooth talk-show charisma.',
    spotlightIdx: 0,
  },
  {
    era: '1996 · Secret Lab Hour',
    show: 'Dexter Invention Lab',
    accent: '#2652FF',
    textDark: false,
    desc: 'Retro-futurist gadgets, lab coats, and sharp geometric toon lines.',
    spotlightIdx: 2,
  },
  {
    era: '2003–2026 · Modern Crossover',
    show: 'ZEPETO × CN Hybrid',
    accent: '#00FF99',
    textDark: true,
    desc: 'Fashion-proportioned stars with 35 couture outfits & metric sliders.',
    spotlightIdx: 3,
  },
];

export const XHomeLanding: React.FC<XHomeLandingProps> = ({
  themeStyle,
  onEnterRoster,
  onOpenNewStarCustomizer,
  onLoginProducer,
  gameState,
}) => {
  const [spotlightIndex, setSpotlightIndex] = useState(0);
  const roster = gameState.roster;
  const activeSpotlight = roster[spotlightIndex % Math.max(1, roster.length)];

  const handlePrevStar = () => {
    if (roster.length === 0) return;
    setSpotlightIndex((prev) => (prev - 1 + roster.length) % roster.length);
  };

  const handleNextStar = () => {
    if (roster.length === 0) return;
    setSpotlightIndex((prev) => (prev + 1) % roster.length);
  };

  return (
    <div
      className={`min-h-screen ${themeStyle.bg} ${themeStyle.text} flex flex-col font-sans halftone-bg selection:bg-[#FF00FF] selection:text-[#0D0D12]`}
    >
      {/* 1990s–2000s Cartoon Network Checkerboard + Fuchsia Pentadic Trim */}
      <div className="h-2.5 w-full flex">
        <div className="w-28 sm:w-44 h-full cn-checker-sm border-r-2 border-[#0D0D12] shrink-0" />
        <div className="flex-1 h-full townsville-stripe" />
      </div>

      {/* Clean 3-Zone Top Bar */}
      <header
        className={`border-b-[3px] border-[#0D0D12] dark:border-white/25 ${themeStyle.bg}`}
      >
        <div className="max-w-7xl mx-auto h-16 px-6 lg:px-10 flex items-center justify-between gap-8">
          <div className="flex items-center gap-3 whitespace-nowrap shrink-0">
            <TvLogo size="md" />
            <span className="font-bebas text-3xl tracking-tight leading-none">
              MY TV <span className="text-[#C800C8] dark:text-[#FF4DFF]">STAR</span>
            </span>
          </div>

          <nav className="hidden md:flex items-center gap-6 text-sm font-bold whitespace-nowrap">
            <button
              type="button"
              onClick={onEnterRoster}
              className="hover:text-[#C800C8] dark:hover:text-[#FF4DFF] transition-colors whitespace-nowrap shrink-0"
            >
              Talent Hub
            </button>
            <button
              type="button"
              onClick={onOpenNewStarCustomizer}
              className="hover:text-[#2652FF] dark:hover:text-[#5278FF] transition-colors whitespace-nowrap shrink-0"
            >
              Character Studio
            </button>
            <button
              type="button"
              onClick={onLoginProducer}
              className="hover:text-[#008A52] dark:hover:text-[#00FF99] transition-colors whitespace-nowrap shrink-0"
            >
              Producer Sign In
            </button>
            <a
              href="https://mytvstar.id"
              target="_blank"
              rel="noopener noreferrer"
              className="font-mono text-xs opacity-70 hover:opacity-100 hover:text-[#C800C8] dark:hover:text-[#FF4DFF] transition-colors whitespace-nowrap shrink-0"
            >
              mytvstar.id
            </a>
          </nav>

          <button
            type="button"
            onClick={onEnterRoster}
            className="px-5 py-2 rounded-lg font-bebas text-xl border-2 border-[#0D0D12] bg-[#99FF00] text-[#0D0D12] hover:bg-[#FF00FF] transition-colors whitespace-nowrap shrink-0 cn-shadow-sm cn-press"
          >
            Open Hub
          </button>
        </div>
      </header>

      {/* Main Split Hero */}
      <main className="flex-1 max-w-7xl w-full mx-auto px-6 lg:px-12 py-10 lg:py-14 space-y-12">
        <div className="grid grid-cols-1 lg:grid-cols-12 items-stretch gap-10 lg:gap-14">
          {/* Left Column: 90s–00s CN Channel Spotlight Card */}
          <div className="lg:col-span-6 flex flex-col justify-center">
            <div className="w-full max-w-md mx-auto rounded-2xl border-4 border-[#0D0D12] dark:border-white/30 bg-white dark:bg-[#161220] overflow-hidden cn-shadow">
              {/* Checkerboard + 5-Color Pentadic Bumper Header */}
              <div className="h-3 w-full flex border-b-2 border-[#0D0D12]">
                <div className="w-20 h-full cn-checker-sm border-r-2 border-[#0D0D12]" />
                <div className="flex-1 h-full townsville-stripe" />
              </div>

              <div className="p-6 flex flex-col items-center relative">
                {/* Spotlight Header */}
                <div className="w-full flex items-center justify-between mb-4 gap-2">
                  <div className="text-xs font-mono font-bold uppercase tracking-wider opacity-75 truncate">
                    mytvstar.id · Cast {spotlightIndex + 1}/{Math.max(1, roster.length)}
                  </div>
                  <div className="flex items-center gap-1.5 shrink-0">
                    <button
                      type="button"
                      onClick={handlePrevStar}
                      className="p-1.5 rounded-md border-2 border-[#0D0D12] dark:border-white/30 hover:bg-[#2652FF] hover:text-white transition-colors cn-press"
                      aria-label="Previous featured character"
                    >
                      <ChevronLeft className="w-4 h-4" />
                    </button>
                    <button
                      type="button"
                      onClick={handleNextStar}
                      className="p-1.5 rounded-md border-2 border-[#0D0D12] dark:border-white/30 hover:bg-[#FF00FF] hover:text-[#0D0D12] transition-colors cn-press"
                      aria-label="Next featured character"
                    >
                      <ChevronRight className="w-4 h-4" />
                    </button>
                  </div>
                </div>

                {/* Proprietary ZEPETO × Cartoon Network Hybrid Character Preview */}
                {activeSpotlight ? (
                  <AvatarVisual
                    profile={activeSpotlight.profile}
                    size="lg"
                    framing="full"
                    className="rounded-xl"
                  />
                ) : (
                  <div className="w-60 h-80 flex items-center justify-center bg-zinc-100 dark:bg-zinc-900 rounded-xl border-2 border-[#0D0D12]">
                    <TvLogo size="xl" />
                  </div>
                )}

                {/* Spotlight Footer Info */}
                {activeSpotlight && (
                  <div className="w-full mt-5 pt-4 border-t-2 border-[#0D0D12]/15 dark:border-white/15 flex items-center justify-between gap-4">
                    <div className="min-w-0">
                      <h3 className="font-bebas text-3xl leading-none truncate">
                        {activeSpotlight.profile.name}
                      </h3>
                      <p className="text-xs font-mono opacity-70 truncate mt-0.5">
                        {activeSpotlight.profile.stageTitle} · {activeSpotlight.profile.appearance.avatarStyle}
                      </p>
                    </div>
                    <span className="font-bebas text-2xl text-[#C800C8] dark:text-[#FF4DFF] shrink-0 tabular-nums">
                      LVL {activeSpotlight.level}
                    </span>
                  </div>
                )}
              </div>
            </div>
          </div>

          {/* Right Column: Editorial 90s–00s CN × Modern Streaming Studio Copy */}
          <div className="lg:col-span-6 flex flex-col justify-center space-y-7">
            <div className="space-y-4">
              <div className="flex items-center gap-2.5 text-xs font-mono font-bold uppercase tracking-[0.18em] text-[#B800B8] dark:text-[#FF4DFF]">
                <Radio className="w-4 h-4 shrink-0" />
                <span>1990s–2000s Cartoon Studio · mytvstar.id</span>
              </div>
              <h1 className="font-bebas text-6xl sm:text-7xl lg:text-8xl leading-[0.88] tracking-tight uppercase [text-wrap:balance]">
                90s–00s Toon Energy.{' '}
                <span className="text-[#C800C8] dark:text-[#FF00FF]">Modern Studio Craft.</span>
              </h1>
              <p className="text-base sm:text-lg leading-relaxed opacity-85 max-w-xl">
                Inspired by classic 1990s &amp; 2000s Cartoon Network hits with a crisp modern twist.
                Design human-proportioned ZEPETO × Cartoon Network hybrid stars across 35 outfits,
                full body &amp; facial sliders, and live prime-time broadcasts at{' '}
                <strong className="font-bold">mytvstar.id</strong>.
              </p>
            </div>

            {/* Primary Actions (Pentadic Fuchsia, Chartreuse, Azure, Spring Mint) */}
            <div className="max-w-md w-full space-y-3.5">
              <button
                type="button"
                onClick={onEnterRoster}
                className="w-full py-4 px-7 rounded-xl font-bebas text-3xl tracking-wide border-[3px] border-[#0D0D12] bg-[#FF00FF] text-[#0D0D12] hover:bg-[#99FF00] transition-colors flex items-center justify-between group cn-shadow cn-press"
              >
                <span>Enter Talent Hub</span>
                <ArrowRight className="w-7 h-7 group-hover:translate-x-1.5 transition-transform" />
              </button>

              <button
                type="button"
                onClick={onOpenNewStarCustomizer}
                className="w-full py-4 px-7 rounded-xl font-bebas text-3xl tracking-wide border-[3px] border-[#0D0D12] bg-[#2652FF] text-white hover:bg-[#00FF99] hover:text-[#0D0D12] transition-colors flex items-center justify-between cn-shadow cn-press"
              >
                <span className="flex items-center gap-2.5">
                  <PlusCircle className="w-6 h-6" />
                  <span>Create New Star</span>
                </span>
                <span className="font-mono text-xs font-bold uppercase">All Colors</span>
              </button>

              <button
                type="button"
                onClick={onLoginProducer}
                className="w-full py-3.5 px-7 rounded-xl font-bebas text-2xl tracking-wide border-[3px] border-[#0D0D12] dark:border-white/40 bg-white dark:bg-[#161220] hover:bg-[#FF3300] hover:text-white transition-colors flex items-center justify-center gap-2.5 cn-press"
              >
                <User className="w-5 h-5" />
                <span>Sign In With Producer ID</span>
              </button>
            </div>

            {/* 3-Column Metrics Strip */}
            <div className="grid grid-cols-3 gap-4 pt-5 border-t-2 border-[#0D0D12]/20 dark:border-white/20 max-w-md tabular-nums">
              <div>
                <span className="font-bebas text-3xl block text-[#C800C8] dark:text-[#FF4DFF]">35+</span>
                <span className="text-[11px] font-bold opacity-65">Apparel Silhouettes</span>
              </div>
              <div>
                <span className="font-bebas text-3xl block text-[#008A52] dark:text-[#00FF99]">$5.00</span>
                <span className="text-[11px] font-bold opacity-65">Per 10 Min Live</span>
              </div>
              <div>
                <span className="font-bebas text-3xl block text-[#2652FF] dark:text-[#5278FF]">${gameState.money.toFixed(0)}</span>
                <span className="text-[11px] font-bold opacity-65">Studio Treasury</span>
              </div>
            </div>
          </div>
        </div>

        {/* 1990s–2000s Cartoon Network Broadcast Programming Blocks Strip */}
        <section className="pt-4 border-t-[3px] border-[#0D0D12]/15 dark:border-white/15">
          <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-2 mb-5">
            <div>
              <p className="text-xs font-mono font-bold uppercase tracking-[0.2em] text-[#2652FF] dark:text-[#5278FF]">
                Broadcast Lineup · Channel Guide
              </p>
              <h2 className="font-bebas text-4xl tracking-tight leading-none mt-1">
                90s &amp; 2000s Studio Inspirations
              </h2>
            </div>
            <span className="text-xs font-mono opacity-65">
              Click any block to preview its star on stage
            </span>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
            {CN_CHANNEL_BLOCKS.map((block) => (
              <button
                key={block.show}
                type="button"
                onClick={() => {
                  if (roster.length > 0) {
                    setSpotlightIndex(block.spotlightIdx % roster.length);
                  }
                }}
                className="text-left rounded-xl border-[3px] border-[#0D0D12] dark:border-white/30 bg-white dark:bg-[#161220] overflow-hidden hover:-translate-y-1 transition-transform cn-shadow-sm group"
              >
                <div
                  className="px-4 py-2 border-b-2 border-[#0D0D12] flex items-center justify-between text-[11px] font-mono font-bold uppercase"
                  style={{
                    backgroundColor: block.accent,
                    color: block.textDark ? '#0D0D12' : '#FFFFFF',
                  }}
                >
                  <span className="truncate">{block.era}</span>
                  <Tv className="w-3.5 h-3.5 shrink-0" />
                </div>
                <div className="p-4 space-y-1.5">
                  <div className="font-bebas text-2xl leading-none group-hover:text-[#C800C8] dark:group-hover:text-[#FF4DFF] transition-colors flex items-center justify-between">
                    <span>{block.show}</span>
                    <Sparkles className="w-4 h-4 opacity-50 shrink-0" />
                  </div>
                  <p className="text-xs opacity-75 leading-relaxed">{block.desc}</p>
                </div>
              </button>
            ))}
          </div>
        </section>
      </main>

      {/* Clean Footer */}
      <footer className="border-t-[3px] border-[#0D0D12] dark:border-white/20 py-5 px-6 text-xs font-medium opacity-75">
        <div className="max-w-7xl mx-auto flex flex-wrap items-center justify-between gap-4">
          <div className="flex items-center gap-3">
            <span className="font-mono font-bold">mytvstar.id</span>
            <span aria-hidden="true">·</span>
            <span>© 2026 My TV Star Network</span>
          </div>
          <div className="flex flex-wrap gap-6">
            <button type="button" onClick={onEnterRoster} className="hover:underline">
              Talent Hub
            </button>
            <button type="button" onClick={onOpenNewStarCustomizer} className="hover:underline">
              Character Studio
            </button>
            <button type="button" onClick={onLoginProducer} className="hover:underline">
              Producer Access
            </button>
          </div>
        </div>
      </footer>
    </div>
  );
};
