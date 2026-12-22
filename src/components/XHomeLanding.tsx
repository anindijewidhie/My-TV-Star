import React, { useState } from 'react';
import {
  Play,
  PlusCircle,
  User,
  ChevronLeft,
  ChevronRight,
  Globe,
  Sparkles,
  Tv,
  Compass,
  Newspaper,
  Sun,
  Moon,
  Menu,
  X,
  Palette,
  Users,
  ArrowUpRight,
  Gamepad2,
} from 'lucide-react';
import { CharacterProfile, GameState } from '../types';
import { TvLogo } from './TvLogo';
import { FourColorBar } from './FourColorBar';
import { AvatarVisual } from './AvatarVisual';
import { IsometricPlaceCanvas } from './IsometricPlaceCanvas';
import { TOTAL_HUMAN_PHENOTYPES } from '../data/phenotypes519';
import { WORLD_PLACES, WorldEraFilter, WorldPlace } from '../data/worldPlaces';
import { parseHeightCm } from '../utils/metricSizing';

import heroPlazaImg from '../assets/images/mytvstar_mmorpg_hero_1797864208672.jpg';
import sisterPartyImg from '../assets/images/mypartyworld_sister_banner_1797864209758.jpg';
import worldZonesImg from '../assets/images/mytvstar_world_zones_1797864211283.jpg';

export type { WorldEraFilter };

interface XHomeLandingProps {
  themeStyle: any;
  onEnterRoster: () => void;
  onOpenWorldFilter?: (filter: WorldEraFilter) => void;
  onOpenNewStarCustomizer: () => void;
  onOpenNewPlaceCreator?: () => void;
  onEditPlace?: (place: WorldPlace) => void;
  allPlaces?: WorldPlace[];
  onLoginProducer: () => void;
  onOpenSupport?: () => void;
  onPlayStarInStudio?: (star: CharacterProfile) => void;
  onPlayStarInPlace?: (star: CharacterProfile, placeId: string) => void;
  onToggleTheme?: () => void;
  isDark?: boolean;
  gameState: GameState;
}

const LAUNCHER_PLACE_IDS = [
  'global-plaza',
  'fashion-runway',
  'townsville-avenue',
  'starlight-dome',
];

const DISTRICT_PLACE_IDS = [
  'fashion-runway',
  'townsville-avenue',
  'star-commons',
  'starlight-dome',
];

const GAME_CHANNELS = WORLD_PLACES.filter((p) => LAUNCHER_PLACE_IDS.includes(p.id)).map((p) => ({
  id: p.id,
  label: `${p.districtLabel.split(' · ')[0]} · ${p.shortName}`,
  district: p.name,
  filter: p.filter,
  accent: p.accent,
  textDark: p.textDark,
}));

const WORLD_DISTRICTS = DISTRICT_PLACE_IDS.map((id, idx) => {
  const place = WORLD_PLACES.find((p) => p.id === id) || WORLD_PLACES[0];
  return {
    placeId: place.id,
    filter: place.filter,
    kicker: `District 0${idx + 1} · ${place.districtLabel.split(' · ')[1] || place.shortName}`,
    title: place.name,
    accent: place.accent,
    textDark: place.textDark,
    desc: place.description,
  };
});

const PATCH_NOTES = [
  {
    tag: 'Update',
    date: 'v4.2',
    title: `${TOTAL_HUMAN_PHENOTYPES} Human Phenotypes & Studio Shading`,
    summary:
      'Expanded global phenotype catalog across 8 macro-regions with blended proportions, softer 3D shading, and double or single eyelid toggles.',
    accent: '#FF00FF',
  },
  {
    tag: 'Feature',
    date: 'v4.1',
    title: 'Full-Spectrum Color Picker for Everything',
    summary:
      'Dial in exact HEX colors independently for skin tone, undertones, hair highlights, irises, sclera, lashes, makeup, outfits, socks, shoes, and backdrops.',
    accent: '#0080FF',
  },
  {
    tag: 'World',
    date: 'v4.0',
    title: 'Sister Franchise Launch with My Party World',
    summary:
      'Unified logo emblem, shared rounded display typeface, and seamless online hub connecting every district and community cast.',
    accent: '#00E038',
  },
];

export const XHomeLanding: React.FC<XHomeLandingProps> = ({
  themeStyle,
  onEnterRoster,
  onOpenWorldFilter,
  onOpenNewStarCustomizer,
  onOpenNewPlaceCreator,
  onEditPlace,
  allPlaces = WORLD_PLACES,
  onLoginProducer,
  onOpenSupport,
  onPlayStarInStudio,
  onPlayStarInPlace,
  onToggleTheme,
  isDark = false,
  gameState,
}) => {
  const [selectedChannelId, setSelectedChannelId] = useState<string>(GAME_CHANNELS[0].id);
  const [spotlightIndex, setSpotlightIndex] = useState(0);
  const [mobileNavOpen, setMobileNavOpen] = useState(false);
  const customPlaces = allPlaces.filter((p) => p.isCustom);

  const roster = gameState.roster;
  const activeSpotlight = roster[spotlightIndex % Math.max(1, roster.length)];
  const activeChannel =
    GAME_CHANNELS.find((ch) => ch.id === selectedChannelId) || GAME_CHANNELS[0];

  const handleEnterPlace = (placeId: string, fallbackFilter?: WorldEraFilter) => {
    if (onPlayStarInPlace && activeSpotlight) {
      onPlayStarInPlace(activeSpotlight, placeId);
      return;
    }
    if (onPlayStarInStudio && activeSpotlight) {
      onPlayStarInStudio(activeSpotlight);
      return;
    }
    if (onOpenWorldFilter) {
      onOpenWorldFilter(fallbackFilter ?? activeChannel.filter);
    } else {
      onEnterRoster();
    }
  };

  const handleLaunchChannel = (filter?: WorldEraFilter) => {
    const targetFilter = filter ?? activeChannel.filter;
    if (onOpenWorldFilter) {
      onOpenWorldFilter(targetFilter);
    } else {
      onEnterRoster();
    }
  };

  const handlePrevStar = () => {
    if (roster.length === 0) return;
    setSpotlightIndex((prev) => (prev - 1 + roster.length) % roster.length);
  };

  const handleNextStar = () => {
    if (roster.length === 0) return;
    setSpotlightIndex((prev) => (prev + 1) % roster.length);
  };

  const scrollToSection = (id: string) => {
    setMobileNavOpen(false);
    const el = document.getElementById(id);
    if (el) {
      el.scrollIntoView({ behavior: 'smooth', block: 'start' });
    }
  };

  return (
    <div
      className={`min-h-screen ${themeStyle.bg} ${themeStyle.text} flex flex-col font-sans selection:bg-[#FF00FF] selection:text-[#0D0D12]`}
    >
      {/* Shared 4-Color Square Color Theory Top Bar */}
      <FourColorBar heightClass="h-2" />

      {/* ================= CLEAN 3-ZONE MMORPG TOP BAR ================= */}
      <header className="sticky top-0 z-50 zepeto-glass border-b border-[#0D0D12]/12 dark:border-white/15 bg-white/85 dark:bg-[#0B0912]/85">
        <div className="max-w-7xl mx-auto h-16 px-4 sm:px-6 lg:px-8 flex items-center justify-between gap-4">
          {/* Zone 1: Shared Sister-Game Brand Wordmark */}
          <button
            type="button"
            onClick={() => window.scrollTo({ top: 0, behavior: 'smooth' })}
            className="flex items-center whitespace-nowrap shrink-0 min-h-[44px] text-left focus-visible:outline-2 focus-visible:outline-[#FF00FF]"
          >
            <TvLogo size="md" variant="mytvstar" layout="lockup" />
          </button>

          {/* Zone 2: Single-Line Navigation Links */}
          <nav
            aria-label="Primary Navigation"
            className="hidden md:flex items-center gap-6 lg:gap-8 text-sm font-bold whitespace-nowrap"
          >
            <button
              type="button"
              onClick={() => scrollToSection('characters')}
              className="min-h-[44px] hover:text-[#B800B8] dark:hover:text-[#FF5CFF] transition-colors whitespace-nowrap shrink-0"
            >
              Characters
            </button>
            <button
              type="button"
              onClick={() => scrollToSection('worlds')}
              className="min-h-[44px] hover:text-[#005CC4] dark:hover:text-[#4DA6FF] transition-colors whitespace-nowrap shrink-0"
            >
              Worlds
            </button>
            <button
              type="button"
              onClick={() => scrollToSection('news')}
              className="min-h-[44px] hover:text-[#008020] dark:hover:text-[#2EE652] transition-colors whitespace-nowrap shrink-0"
            >
              News
            </button>
            <button
              type="button"
              onClick={() => scrollToSection('sister-game')}
              className="min-h-[44px] hover:text-[#C25600] dark:hover:text-[#FF9E3D] transition-colors whitespace-nowrap shrink-0"
            >
              My Party World
            </button>
            {onOpenSupport && (
              <button
                type="button"
                onClick={onOpenSupport}
                className="min-h-[44px] hover:text-[#B800B8] dark:hover:text-[#FF5CFF] transition-colors whitespace-nowrap shrink-0"
              >
                Support
              </button>
            )}
          </nav>

          {/* Zone 3: Single Primary Play Action (+ Mobile Menu) */}
          <div className="flex items-center gap-2 shrink-0">
            {onToggleTheme && (
              <button
                type="button"
                onClick={onToggleTheme}
                aria-label={isDark ? 'Switch to light mode' : 'Switch to dark mode'}
                className="hidden sm:flex min-h-[40px] min-w-[40px] items-center justify-center rounded-xl border border-[#0D0D12]/15 dark:border-white/20 bg-white/80 dark:bg-[#14101E]/80 hover:border-[#FF8000] transition-colors shrink-0"
              >
                {isDark ? (
                  <Sun className="w-4 h-4 text-[#FF9E3D]" />
                ) : (
                  <Moon className="w-4 h-4 text-[#0D0D12]" />
                )}
              </button>
            )}

            <button
              type="button"
              onClick={() => handleLaunchChannel('all')}
              className="min-h-[42px] px-4 sm:px-5 rounded-xl font-brand font-bold text-base sm:text-lg border-2 border-[#0D0D12] bg-[#00E038] text-[#0D0D12] hover:bg-[#FF00FF] transition-colors flex items-center gap-1.5 whitespace-nowrap shrink-0 mmorpg-btn"
            >
              <Play className="w-4 h-4 fill-current shrink-0" />
              <span>Play Now</span>
            </button>

            <button
              type="button"
              onClick={() => setMobileNavOpen((v) => !v)}
              aria-label={mobileNavOpen ? 'Close navigation menu' : 'Open navigation menu'}
              aria-expanded={mobileNavOpen}
              className="md:hidden min-h-[42px] min-w-[42px] flex items-center justify-center rounded-xl border border-[#0D0D12]/15 dark:border-white/20 bg-white/85 dark:bg-[#14101E]/85 shrink-0"
            >
              {mobileNavOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
            </button>
          </div>
        </div>

        {/* Mobile Drawer */}
        {mobileNavOpen && (
          <div className="md:hidden border-t border-[#0D0D12]/12 dark:border-white/15 px-4 py-3 space-y-1.5 bg-white/95 dark:bg-[#14101E]/95">
            <button
              type="button"
              onClick={() => scrollToSection('characters')}
              className="w-full min-h-[44px] px-3 rounded-xl text-left font-brand text-xl hover:bg-[#FF00FF]/15"
            >
              Characters
            </button>
            <button
              type="button"
              onClick={() => scrollToSection('worlds')}
              className="w-full min-h-[44px] px-3 rounded-xl text-left font-brand text-xl hover:bg-[#0080FF]/15"
            >
              Worlds
            </button>
            <button
              type="button"
              onClick={() => scrollToSection('news')}
              className="w-full min-h-[44px] px-3 rounded-xl text-left font-brand text-xl hover:bg-[#00E038]/15"
            >
              News &amp; Updates
            </button>
            <button
              type="button"
              onClick={() => scrollToSection('sister-game')}
              className="w-full min-h-[44px] px-3 rounded-xl text-left font-brand text-xl hover:bg-[#FF8000]/15"
            >
              My Party World
            </button>
            <div className="pt-2 flex items-center gap-2 border-t border-[#0D0D12]/10 dark:border-white/10">
              <button
                type="button"
                onClick={() => {
                  setMobileNavOpen(false);
                  onLoginProducer();
                }}
                className="flex-1 min-h-[42px] px-3 rounded-xl border border-[#0D0D12]/15 dark:border-white/20 font-brand text-base flex items-center justify-center gap-1.5"
              >
                <User className="w-4 h-4" />
                <span>Sign In</span>
              </button>
              {onToggleTheme && (
                <button
                  type="button"
                  onClick={onToggleTheme}
                  className="min-h-[42px] px-3 rounded-xl border border-[#0D0D12]/15 dark:border-white/20 font-brand text-base flex items-center gap-1.5"
                >
                  {isDark ? <Sun className="w-4 h-4" /> : <Moon className="w-4 h-4" />}
                  <span>{isDark ? 'Light' : 'Dark'}</span>
                </button>
              )}
            </div>
          </div>
        )}
      </header>

      {/* ================= MMORPG KEY ART HERO PORTAL ================= */}
      <section className="relative w-full overflow-hidden border-b-2 border-[#0D0D12]/15 dark:border-white/15 bg-gradient-to-br from-[#1A1233] via-[#0B224A] to-[#0D3824]">
        <img
          src={heroPlazaImg}
          alt="My TV Star online social broadcast plaza"
          referrerPolicy="no-referrer"
          className="absolute inset-0 w-full h-full object-cover object-center"
        />
        {/* Measured scrim for crisp high-contrast typography over key art */}
        <div className="absolute inset-0 bg-gradient-to-r from-[#0D0A1A]/90 via-[#0D0A1A]/65 to-[#0D0A1A]/40" />
        <div className="absolute inset-0 bg-gradient-to-t from-[#0D0A1A]/85 via-transparent to-[#0D0A1A]/35" />

        <div className="relative z-10 max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10 sm:py-14 lg:py-16">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-10 items-center">
            {/* Hero Title & Franchise Identity */}
            <div className="lg:col-span-7 text-white space-y-5">
              <div className="flex flex-wrap items-center gap-2 text-xs font-mono font-bold uppercase tracking-[0.14em] text-[#FFDE59]">
                <Gamepad2 className="w-4 h-4 shrink-0 text-[#00E038]" />
                <span>Sister Game of My Party World</span>
                <span aria-hidden="true" className="opacity-55">
                  ·
                </span>
                <span className="text-white/85">mytvstar.id</span>
              </div>

              <div className="pt-1">
                <TvLogo size="lg" variant="mytvstar" layout="lockup" onDark />
              </div>

              <h1 className="font-brand font-bold text-4xl sm:text-5xl lg:text-6xl leading-[1.02] tracking-tight max-w-2xl [text-wrap:balance] drop-shadow-[0_3px_12px_rgba(0,0,0,0.45)]">
                Enter the online world where every player is a{' '}
                <span className="text-[#FF5CFF]">prime-time star.</span>
              </h1>

              <p className="text-sm sm:text-base lg:text-lg text-white/90 leading-relaxed max-w-xl">
                Create unlimited custom characters across {TOTAL_HUMAN_PHENOTYPES} human phenotypes
                with full-spectrum colors, step onto live community stages, and share the same
                playful universe as <strong className="text-[#FF9E3D]">My Party World</strong>.
              </p>

              {/* Key Game Highlights (Unboxed Inline Metrics with · separators) */}
              <div className="flex flex-wrap items-center gap-x-5 gap-y-2 pt-2 text-xs sm:text-sm font-bold text-white/90">
                <span className="flex items-center gap-1.5">
                  <Globe className="w-4 h-4 text-[#00E038]" />
                  {TOTAL_HUMAN_PHENOTYPES} Phenotypes
                </span>
                <span aria-hidden="true" className="opacity-45">
                  ·
                </span>
                <span className="flex items-center gap-1.5">
                  <Palette className="w-4 h-4 text-[#FF5CFF]" />
                  All-Color Studio
                </span>
                <span aria-hidden="true" className="opacity-45">
                  ·
                </span>
                <span className="flex items-center gap-1.5">
                  <Users className="w-4 h-4 text-[#4DA6FF]" />
                  {roster.length} Ready Stars
                </span>
              </div>
            </div>

            {/* Classic MMORPG Quick Game Launcher Panel */}
            <div className="lg:col-span-5">
              <div className="rounded-3xl border-2 border-[#0D0D12] bg-white/95 dark:bg-[#14101E]/95 text-[#0D0D12] dark:text-white overflow-hidden shadow-[0_20px_50px_-15px_rgba(0,0,0,0.65)]">
                <FourColorBar heightClass="h-2" />

                <div className="p-5 sm:p-6 space-y-4">
                  <div className="flex items-center justify-between gap-2 border-b border-[#0D0D12]/10 dark:border-white/10 pb-3">
                    <div>
                      <p className="text-[11px] font-mono font-bold uppercase tracking-wider text-[#B800B8] dark:text-[#FF5CFF]">
                        Game Launcher
                      </p>
                      <h2 className="font-brand text-2xl leading-tight">Select World Channel</h2>
                    </div>
                    <Tv className="w-6 h-6 text-[#0068D6] dark:text-[#4DA6FF] shrink-0" />
                  </div>

                  {/* Interactive Channel List */}
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                    {GAME_CHANNELS.map((channel) => {
                      const isSelected = channel.id === selectedChannelId;
                      return (
                        <button
                          key={channel.id}
                          type="button"
                          onClick={() => setSelectedChannelId(channel.id)}
                          className={`text-left px-3 py-2.5 rounded-2xl border-2 transition-all ${
                            isSelected
                              ? 'border-[#0D0D12] dark:border-white shadow-sm'
                              : 'border-[#0D0D12]/12 dark:border-white/12 hover:border-[#0D0D12]/35 dark:hover:border-white/35 bg-zinc-50 dark:bg-[#0B0912]/60'
                          }`}
                          style={
                            isSelected
                              ? {
                                  backgroundColor: channel.accent,
                                  color: channel.textDark ? '#0D0D12' : '#FFFFFF',
                                }
                              : undefined
                          }
                        >
                          <div className="font-brand text-sm leading-tight truncate">
                            {channel.label}
                          </div>
                          <div
                            className={`text-[11px] truncate mt-0.5 ${
                              isSelected ? 'opacity-90 font-semibold' : 'opacity-65'
                            }`}
                          >
                            {channel.district}
                          </div>
                        </button>
                      );
                    })}
                  </div>

                  {/* Big MMORPG Start Button — launches live right into selected world place */}
                  <button
                    type="button"
                    onClick={() => handleEnterPlace(activeChannel.id, activeChannel.filter)}
                    className="w-full min-h-[56px] px-5 py-3 rounded-2xl border-2 border-[#0D0D12] bg-[#FF00FF] text-[#0D0D12] hover:bg-[#00E038] font-brand font-bold text-2xl flex items-center justify-center gap-2.5 mmorpg-btn"
                  >
                    <Play className="w-6 h-6 fill-current shrink-0" />
                    <span>Enter {activeChannel.label.split(' · ')[1] || 'World'}</span>
                  </button>

                  {/* Secondary Launcher Actions */}
                  <div className="grid grid-cols-2 gap-2.5">
                    <button
                      type="button"
                      onClick={onOpenNewStarCustomizer}
                      className="min-h-[46px] px-3 py-2 rounded-2xl border border-[#0D0D12]/20 dark:border-white/20 bg-[#0068D6] text-white hover:bg-[#FF8000] hover:text-[#0D0D12] font-brand text-base flex items-center justify-center gap-1.5 transition-colors whitespace-nowrap"
                    >
                      <PlusCircle className="w-4 h-4 shrink-0" />
                      <span>Create Star</span>
                    </button>

                    {onOpenNewPlaceCreator ? (
                      <button
                        type="button"
                        onClick={onOpenNewPlaceCreator}
                        className="min-h-[46px] px-3 py-2 rounded-2xl border border-[#0D0D12]/20 dark:border-white/20 bg-[#FF8000] text-[#0D0D12] hover:bg-[#00E038] font-brand text-base flex items-center justify-center gap-1.5 transition-colors whitespace-nowrap"
                      >
                        <PlusCircle className="w-4 h-4 shrink-0" />
                        <span>Create Place</span>
                      </button>
                    ) : (
                      <button
                        type="button"
                        onClick={onLoginProducer}
                        className="min-h-[46px] px-3 py-2 rounded-2xl border border-[#0D0D12]/20 dark:border-white/20 bg-zinc-100 dark:bg-[#0B0912] hover:bg-[#FF8000] hover:text-[#0D0D12] font-brand text-base flex items-center justify-center gap-1.5 transition-colors whitespace-nowrap"
                      >
                        <User className="w-4 h-4 shrink-0" />
                        <span>Sign In</span>
                      </button>
                    )}
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      <main className="flex-1 max-w-7xl w-full mx-auto px-4 sm:px-6 lg:px-8 py-12 sm:py-16 space-y-16 sm:space-y-20">
        {/* ================= FEATURED CAST / CHARACTER SHOWCASE ================= */}
        <section id="characters" className="scroll-mt-24 space-y-6">
          <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
            <div>
              <p className="text-xs font-mono font-bold uppercase tracking-[0.18em] text-[#B800B8] dark:text-[#FF5CFF]">
                Character Showcase · {TOTAL_HUMAN_PHENOTYPES} Phenotypes
              </p>
              <h2 className="font-brand text-3xl sm:text-4xl lg:text-5xl leading-none mt-1">
                Play Any Star on Stage
              </h2>
            </div>

            <div className="flex items-center gap-2 shrink-0">
              <button
                type="button"
                onClick={handlePrevStar}
                aria-label="Previous character"
                className="min-h-[44px] min-w-[44px] flex items-center justify-center rounded-xl border border-[#0D0D12]/15 dark:border-white/20 bg-white dark:bg-[#14101E] hover:bg-[#0068D6] hover:text-white transition-colors"
              >
                <ChevronLeft className="w-5 h-5" />
              </button>
              <button
                type="button"
                onClick={handleNextStar}
                aria-label="Next character"
                className="min-h-[44px] min-w-[44px] flex items-center justify-center rounded-xl border border-[#0D0D12]/15 dark:border-white/20 bg-white dark:bg-[#14101E] hover:bg-[#FF00FF] hover:text-[#0D0D12] transition-colors"
              >
                <ChevronRight className="w-5 h-5" />
              </button>
            </div>
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-stretch">
            {/* Active Spotlight Stage */}
            <div className="lg:col-span-5 rounded-3xl border-2 border-[#0D0D12]/15 dark:border-white/15 bg-white dark:bg-[#14101E] overflow-hidden zepeto-card flex flex-col">
              <FourColorBar heightClass="h-2" />
              <div className="p-5 sm:p-6 flex-1 flex flex-col items-center justify-between gap-5">
                {activeSpotlight ? (
                  <>
                    <AvatarVisual
                      profile={activeSpotlight.profile}
                      size="lg"
                      framing="full"
                      className="rounded-2xl max-w-full"
                    />
                    <div className="w-full pt-4 border-t border-[#0D0D12]/10 dark:border-white/10 space-y-3">
                      <div className="flex items-start justify-between gap-3">
                        <div className="min-w-0">
                          <h3 className="font-brand text-2xl sm:text-3xl leading-tight truncate">
                            {activeSpotlight.profile.name}
                          </h3>
                          <p className="text-xs font-mono opacity-70 truncate mt-0.5">
                            {activeSpotlight.profile.stageTitle} ·{' '}
                            {parseHeightCm(
                              activeSpotlight.profile.appearance.height,
                              activeSpotlight.profile.appearance.heightCm
                            )}{' '}
                            cm · LVL {activeSpotlight.level}
                          </p>
                        </div>
                      </div>
                      <div className="grid grid-cols-2 gap-2.5">
                        <button
                          type="button"
                          onClick={() => {
                            if (onPlayStarInStudio) {
                              onPlayStarInStudio(activeSpotlight);
                            } else {
                              onEnterRoster();
                            }
                          }}
                          className="min-h-[46px] px-4 rounded-2xl border-2 border-[#0D0D12] bg-[#00E038] text-[#0D0D12] hover:bg-[#FF00FF] font-brand text-base flex items-center justify-center gap-1.5 mmorpg-btn whitespace-nowrap"
                        >
                          <Play className="w-4 h-4 fill-current shrink-0" />
                          <span>Play Live</span>
                        </button>
                        <button
                          type="button"
                          onClick={onOpenNewStarCustomizer}
                          className="min-h-[46px] px-4 rounded-2xl border border-[#0D0D12]/20 dark:border-white/20 bg-zinc-100 dark:bg-[#0B0912] hover:bg-[#0068D6] hover:text-white font-brand text-base flex items-center justify-center gap-1.5 transition-colors whitespace-nowrap"
                        >
                          <Sparkles className="w-4 h-4 shrink-0" />
                          <span>Customize</span>
                        </button>
                      </div>
                    </div>
                  </>
                ) : (
                  <div className="py-12 flex flex-col items-center gap-4">
                    <TvLogo size="xl" variant="mytvstar" layout="stacked" />
                  </div>
                )}
              </div>
            </div>

            {/* Cast Selection Roster Grid */}
            <div className="lg:col-span-7 flex flex-col justify-between gap-4">
              <div className="grid grid-cols-2 sm:grid-cols-3 gap-3 sm:gap-4">
                {roster.slice(0, 6).map((star, idx) => {
                  const isActive = idx === spotlightIndex % Math.max(1, roster.length);
                  return (
                    <button
                      key={star.id}
                      type="button"
                      onClick={() => setSpotlightIndex(idx)}
                      className={`text-left rounded-2xl border-2 p-3 transition-all flex flex-col items-center gap-2.5 ${
                        isActive
                          ? 'border-[#FF00FF] bg-[#FF00FF]/10 dark:bg-[#FF00FF]/15 shadow-sm'
                          : 'border-[#0D0D12]/12 dark:border-white/15 bg-white dark:bg-[#14101E] hover:border-[#0080FF]'
                      }`}
                    >
                      <AvatarVisual
                        profile={star.profile}
                        size="sm"
                        framing="portrait"
                        className="rounded-xl"
                      />
                      <div className="w-full text-center min-w-0">
                        <div className="font-brand text-base leading-tight truncate">
                          {star.profile.name}
                        </div>
                        <div className="text-[11px] font-mono opacity-65 truncate">
                          {star.profile.outfit.outfit}
                        </div>
                      </div>
                    </button>
                  );
                })}
              </div>

              <div className="rounded-2xl border border-[#0D0D12]/12 dark:border-white/15 bg-white dark:bg-[#14101E] p-4 sm:p-5 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                <div className="space-y-1 min-w-0">
                  <div className="font-brand text-xl">Create unlimited original stars</div>
                  <p className="text-xs sm:text-sm opacity-75">
                    Mix from {TOTAL_HUMAN_PHENOTYPES} phenotypes, pick any color for skin, hair,
                    eyes, and apparel, and save directly to the shared cast.
                  </p>
                </div>
                <button
                  type="button"
                  onClick={onOpenNewStarCustomizer}
                  className="min-h-[46px] px-5 rounded-2xl border-2 border-[#0D0D12] bg-[#FF8000] text-[#0D0D12] hover:bg-[#FF00FF] font-brand text-base whitespace-nowrap shrink-0 mmorpg-btn"
                >
                  Open Studio
                </button>
              </div>
            </div>
          </div>
        </section>

        {/* ================= 4 WORLD DISTRICTS MAP ================= */}
        <section id="worlds" className="scroll-mt-24 space-y-6">
          <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-2">
            <div>
              <p className="text-xs font-mono font-bold uppercase tracking-[0.18em] text-[#005CC4] dark:text-[#4DA6FF]">
                Explore the Map · 4 Broadcast Districts
              </p>
              <h2 className="font-brand text-3xl sm:text-4xl lg:text-5xl leading-none mt-1">
                Choose Your World Zone
              </h2>
            </div>
            <div className="flex items-center gap-3 shrink-0">
              {onOpenNewPlaceCreator && (
                <button
                  type="button"
                  onClick={onOpenNewPlaceCreator}
                  className="min-h-[42px] px-4 rounded-xl border-2 border-[#0D0D12] bg-[#FF8000] text-[#0D0D12] hover:bg-[#00E038] font-brand text-sm flex items-center gap-1.5 whitespace-nowrap mmorpg-btn"
                >
                  <PlusCircle className="w-4 h-4 shrink-0" />
                  <span>Create New Place</span>
                </button>
              )}
              <span className="text-xs font-mono opacity-65 hidden sm:flex items-center gap-1.5">
                <Compass className="w-4 h-4 shrink-0" />
                {allPlaces.length} playable worlds
              </span>
            </div>
          </div>

          {/* Panoramic World Map Header — Playable Aerial Studio Skyway */}
          <div className="relative rounded-3xl overflow-hidden border-2 border-[#0D0D12]/15 dark:border-white/15 h-52 sm:h-64 lg:h-72 bg-[#0D254C]">
            <img
              src={worldZonesImg}
              alt="Aerial map of the four My TV Star studio districts"
              referrerPolicy="no-referrer"
              className="w-full h-full object-cover object-center"
            />
            <div className="absolute inset-0 bg-gradient-to-t from-[#0D0A1A]/90 via-[#0D0A1A]/25 to-transparent flex flex-col sm:flex-row sm:items-end justify-between gap-4 p-5 sm:p-7">
              <div className="text-white space-y-1 max-w-2xl">
                <p className="text-xs font-mono font-bold uppercase tracking-widest text-[#FFDE59]">
                  Connected Online Universe · {WORLD_PLACES.length} Playable Places
                </p>
                <p className="font-brand text-2xl sm:text-3xl leading-tight">
                  Every district and pier can be entered live with any character.
                </p>
              </div>
              <button
                type="button"
                onClick={() => handleEnterPlace('studio-skyway', 'all')}
                className="min-h-[44px] px-5 rounded-2xl border-2 border-[#0D0D12] bg-[#00E038] text-[#0D0D12] hover:bg-[#FF00FF] font-brand text-base flex items-center gap-2 whitespace-nowrap shrink-0 mmorpg-btn self-start sm:self-end"
              >
                <Play className="w-4 h-4 fill-current shrink-0" />
                <span>Play Skyway Live</span>
              </button>
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
            {WORLD_DISTRICTS.map((zone) => (
              <div
                key={zone.title}
                className="rounded-2xl border-2 border-[#0D0D12]/12 dark:border-white/15 bg-white dark:bg-[#14101E] overflow-hidden hover:-translate-y-1 transition-transform zepeto-card group flex flex-col"
              >
                <button
                  type="button"
                  onClick={() => handleEnterPlace(zone.placeId, zone.filter)}
                  className="text-left flex-1 flex flex-col"
                >
                  <div
                    className="w-full px-4 py-2.5 text-[11px] font-mono font-bold uppercase tracking-wider flex items-center justify-between gap-2"
                    style={{
                      backgroundColor: zone.accent,
                      color: zone.textDark ? '#0D0D12' : '#FFFFFF',
                    }}
                  >
                    <span className="truncate">{zone.kicker}</span>
                    <ArrowUpRight className="w-4 h-4 shrink-0 group-hover:translate-x-0.5 group-hover:-translate-y-0.5 transition-transform" />
                  </div>
                  <div className="p-4 flex-1 space-y-2">
                    <h3 className="font-brand text-xl leading-tight group-hover:text-[#B800B8] dark:group-hover:text-[#FF5CFF] transition-colors">
                      {zone.title}
                    </h3>
                    <p className="text-xs opacity-75 leading-relaxed">{zone.desc}</p>
                  </div>
                </button>
                <div className="px-4 pb-3.5 pt-2 border-t border-[#0D0D12]/8 dark:border-white/10 flex items-center justify-between gap-2 text-xs font-brand">
                  <button
                    type="button"
                    onClick={() => handleEnterPlace(zone.placeId, zone.filter)}
                    className="text-[#008020] dark:text-[#2EE652] hover:underline flex items-center gap-1"
                  >
                    <Play className="w-3.5 h-3.5 fill-current shrink-0" />
                    <span>Play Live Here</span>
                  </button>
                  <button
                    type="button"
                    onClick={() => handleLaunchChannel(zone.filter)}
                    className="opacity-65 hover:opacity-100 hover:underline"
                  >
                    Browse Cast
                  </button>
                </div>
              </div>
            ))}
          </div>

          {/* Unlimited Player-Created Isometric Worlds Showcase */}
          {customPlaces.length > 0 && (
            <div className="space-y-4 pt-4">
              <div className="flex items-center justify-between gap-2">
                <h3 className="font-brand text-2xl sm:text-3xl leading-none">
                  Community &amp; Custom Isometric Worlds ({customPlaces.length})
                </h3>
                {onOpenNewPlaceCreator && (
                  <button
                    type="button"
                    onClick={onOpenNewPlaceCreator}
                    className="text-xs font-bold text-[#B800B8] dark:text-[#FF5CFF] hover:underline whitespace-nowrap"
                  >
                    + Build Unlimited Places
                  </button>
                )}
              </div>
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
                {customPlaces.slice(0, 6).map((place) => (
                  <div
                    key={place.id}
                    className="rounded-2xl border-2 border-[#0D0D12]/12 dark:border-white/15 bg-white dark:bg-[#14101E] overflow-hidden flex flex-col"
                  >
                    <div className="h-36 w-full">
                      <IsometricPlaceCanvas data={place.data} compact />
                    </div>
                    <div className="p-4 flex-1 flex flex-col justify-between gap-3">
                      <div>
                        <div className="text-[10px] font-mono font-bold uppercase tracking-wider opacity-65 truncate">
                          {place.creatorName ? `By ${place.creatorName}` : 'Local Custom'} · {place.data.items.length} pieces
                        </div>
                        <h4 className="font-brand text-lg leading-tight truncate mt-0.5">
                          {place.name}
                        </h4>
                        <p className="text-xs opacity-75 line-clamp-2 mt-1">
                          {place.description}
                        </p>
                      </div>
                      <div className="flex items-center justify-between gap-2 pt-2 border-t border-[#0D0D12]/10 dark:border-white/10 text-xs font-brand">
                        <button
                          type="button"
                          onClick={() => handleEnterPlace(place.id, 'all')}
                          className="text-[#008020] dark:text-[#2EE652] hover:underline flex items-center gap-1"
                        >
                          <Play className="w-3.5 h-3.5 fill-current shrink-0" />
                          <span>Play Live Here</span>
                        </button>
                        {onEditPlace && (
                          <button
                            type="button"
                            onClick={() => onEditPlace(place)}
                            className="opacity-70 hover:opacity-100 hover:underline"
                          >
                            Edit / Remix
                          </button>
                        )}
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}
        </section>

        {/* ================= NEWS BOARD + SISTER GAME (MY PARTY WORLD) ================= */}
        <section id="news" className="scroll-mt-24 grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
          {/* Patch Notes / News */}
          <div className="lg:col-span-6 space-y-5">
            <div>
              <p className="text-xs font-mono font-bold uppercase tracking-[0.18em] text-[#008020] dark:text-[#2EE652] flex items-center gap-1.5">
                <Newspaper className="w-3.5 h-3.5 shrink-0" />
                Announcements &amp; Patch Notes
              </p>
              <h2 className="font-brand text-3xl sm:text-4xl leading-none mt-1">
                Latest Studio Updates
              </h2>
            </div>

            <div className="divide-y divide-[#0D0D12]/12 dark:divide-white/12 rounded-3xl border-2 border-[#0D0D12]/12 dark:border-white/15 bg-white dark:bg-[#14101E] overflow-hidden zepeto-card">
              {PATCH_NOTES.map((note) => (
                <article key={note.date} className="p-5 sm:p-6 space-y-2">
                  <div className="flex items-center gap-2 text-xs font-mono font-bold uppercase tracking-wider">
                    <span
                      className="inline-block w-2.5 h-2.5 rounded-sm shrink-0"
                      style={{ backgroundColor: note.accent }}
                      aria-hidden="true"
                    />
                    <span>{note.tag}</span>
                    <span aria-hidden="true" className="opacity-40">
                      ·
                    </span>
                    <span className="opacity-70">{note.date}</span>
                  </div>
                  <h3 className="font-brand text-xl sm:text-2xl leading-snug">{note.title}</h3>
                  <p className="text-sm opacity-75 leading-relaxed">{note.summary}</p>
                </article>
              ))}
            </div>
          </div>

          {/* Sister Game Showcase: My Party World */}
          <div id="sister-game" className="scroll-mt-24 lg:col-span-6 space-y-5">
            <div>
              <p className="text-xs font-mono font-bold uppercase tracking-[0.18em] text-[#C25600] dark:text-[#FF9E3D]">
                Shared Franchise Universe
              </p>
              <h2 className="font-brand text-3xl sm:text-4xl leading-none mt-1">
                Sister Game: My Party World
              </h2>
            </div>

            <div className="rounded-3xl border-2 border-[#0D0D12]/15 dark:border-white/15 bg-white dark:bg-[#14101E] overflow-hidden zepeto-card">
              <div className="relative h-56 sm:h-64 bg-gradient-to-br from-[#351754] via-[#FF00FF]/40 to-[#0068D6]">
                <img
                  src={sisterPartyImg}
                  alt="My Party World boardwalk carnival festival plaza"
                  referrerPolicy="no-referrer"
                  className="w-full h-full object-cover object-center"
                />
                <div className="absolute inset-0 bg-gradient-to-t from-[#0D0A1A]/90 via-[#0D0A1A]/25 to-transparent flex items-end p-5 sm:p-6">
                  <TvLogo size="lg" variant="mypartyworld" layout="lockup" onDark />
                </div>
              </div>

              <div className="p-5 sm:p-6 space-y-4">
                <p className="text-sm opacity-80 leading-relaxed">
                  <strong>My TV Star</strong> is the official sister game of{' '}
                  <strong>My Party World</strong>. Both games share the same rounded-squircle crest
                  design, bold display typeface, and joyful multiplayer spirit across broadcast
                  stages and boardwalk festivals.
                </p>

                {/* Side-by-Side Shared Logo Identity Comparison */}
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 pt-1">
                  <div className="p-3.5 rounded-2xl bg-zinc-50 dark:bg-[#0B0912]/70 border border-[#0D0D12]/10 dark:border-white/10 flex items-center gap-3">
                    <TvLogo size="sm" variant="mytvstar" layout="lockup" />
                  </div>
                  <div className="p-3.5 rounded-2xl bg-zinc-50 dark:bg-[#0B0912]/70 border border-[#0D0D12]/10 dark:border-white/10 flex items-center gap-3">
                    <TvLogo size="sm" variant="mypartyworld" layout="lockup" />
                  </div>
                </div>

                <div className="flex flex-wrap items-center gap-3 pt-2">
                  <button
                    type="button"
                    onClick={() => handleEnterPlace('party-world-boardwalk', 'all')}
                    className="min-h-[46px] px-5 rounded-2xl border-2 border-[#0D0D12] bg-[#FF8000] text-[#0D0D12] hover:bg-[#00E038] font-brand text-base flex items-center gap-2 mmorpg-btn whitespace-nowrap"
                  >
                    <Play className="w-4 h-4 fill-current shrink-0" />
                    <span>Visit Pier Live</span>
                  </button>
                  <button
                    type="button"
                    onClick={() => handleLaunchChannel('all')}
                    className="min-h-[46px] px-4 rounded-2xl border border-[#0D0D12]/20 dark:border-white/20 hover:bg-[#FF00FF] hover:text-[#0D0D12] font-brand text-base transition-colors whitespace-nowrap"
                  >
                    Browse All Cast
                  </button>
                </div>
              </div>
            </div>
          </div>
        </section>
      </main>

      {/* ================= CLEAN FOOTER ================= */}
      <footer className="bg-white/70 dark:bg-[#14101E]/60 text-xs">
        <FourColorBar heightClass="h-1.5" />
        <div className="py-7 px-4 sm:px-6 lg:px-8 max-w-7xl mx-auto flex flex-col sm:flex-row items-start sm:items-center justify-between gap-5">
          <div className="flex flex-wrap items-center gap-4">
            <TvLogo size="sm" variant="mytvstar" layout="lockup" />
            <span className="opacity-70 font-medium">
              mytvstar.id · Sister game of My Party World · © 2026
            </span>
          </div>
          <div className="flex flex-wrap items-center gap-5 font-bold opacity-80">
            <button
              type="button"
              onClick={() => handleLaunchChannel('all')}
              className="min-h-[36px] hover:underline"
            >
              Talent Hub
            </button>
            <button
              type="button"
              onClick={onOpenNewStarCustomizer}
              className="min-h-[36px] hover:underline"
            >
              Character Studio
            </button>
            <button
              type="button"
              onClick={onLoginProducer}
              className="min-h-[36px] hover:underline"
            >
              Sign In
            </button>
            {onOpenSupport && (
              <button
                type="button"
                onClick={onOpenSupport}
                className="min-h-[36px] hover:underline"
              >
                Support
              </button>
            )}
          </div>
        </div>
      </footer>
    </div>
  );
};
