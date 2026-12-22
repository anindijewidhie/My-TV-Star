import React, { useState, useEffect } from 'react';
import { CharacterProfile, IsometricAngle } from '../types';
import { AvatarVisual } from './AvatarVisual';
import { BackgroundSceneLayer } from './BackgroundSceneLayer';
import { IsometricPlaceCanvas } from './IsometricPlaceCanvas';
import { BACKGROUND_STYLES } from '../data/characterOptions';
import { WORLD_PLACES, WorldPlace, getWorldPlaceById } from '../data/worldPlaces';
import { OUTFIT_COLOR_MAP, resolveHexColor } from '../utils/colorUtils';
import { generateLiveTeleprompterScript } from '../services/aiService';
import { TvLogo } from './TvLogo';
import { FourColorBar } from './FourColorBar';
import {
  Tv,
  Radio,
  Sparkles,
  Shirt,
  Square,
  Image as ImageIcon,
  MapPin,
  PlusCircle,
  Edit3,
  Layers,
} from 'lucide-react';

interface StudioViewProps {
  character: CharacterProfile;
  sessionTime: number;
  onEndStream: () => void;
  onUpdateCharacter: (updated: CharacterProfile) => void;
  parentalControlMode?: boolean;
  initialPlaceId?: string;
  onChangePlace?: (placeId: string) => void;
  allPlaces?: WorldPlace[];
  onOpenNewPlaceCreator?: () => void;
  onEditPlace?: (place: WorldPlace) => void;
}

export const StudioView: React.FC<StudioViewProps> = ({
  character,
  sessionTime,
  onEndStream,
  onUpdateCharacter,
  parentalControlMode = false,
  initialPlaceId = 'global-plaza',
  onChangePlace,
  allPlaces = WORLD_PLACES,
  onOpenNewPlaceCreator,
  onEditPlace,
}) => {
  const { profile } = character;
  const [activePlaceId, setActivePlaceId] = useState<string>(initialPlaceId);
  const [useCustomBackdrop, setUseCustomBackdrop] = useState<boolean>(false);
  const [stageMode, setStageMode] = useState<'iso' | 'art'>('iso');
  const [isoAngle, setIsoAngle] = useState<IsometricAngle>(
    profile.appearance.isometricAngle ?? 'left'
  );
  const activePlace = getWorldPlaceById(activePlaceId, allPlaces);

  const [teleprompterScript, setTeleprompterScript] = useState<string>(
    `"${profile.contract.catchphrase} Live from ${activePlace.name} on mytvstar.id!"`
  );
  const [isLoadingScript, setIsLoadingScript] = useState(false);
  const [viewerCount, setViewerCount] = useState(124500);
  const [networkRating, setNetworkRating] = useState(98.4);
  const [activeMove, setActiveMove] = useState(false);
  const [currentSegment, setCurrentSegment] = useState(activePlace.defaultSegment);

  useEffect(() => {
    setActivePlaceId(initialPlaceId);
    setUseCustomBackdrop(false);
    const place = getWorldPlaceById(initialPlaceId, allPlaces);
    setCurrentSegment(place.defaultSegment);
  }, [initialPlaceId, allPlaces]);

  const progress = ((sessionTime % 600) / 600) * 100;
  const remainingSeconds = 600 - (sessionTime % 600);
  const minutes = Math.floor(remainingSeconds / 60);
  const seconds = remainingSeconds % 60;

  useEffect(() => {
    const interval = setInterval(() => {
      const charismaBonus = (profile.skills.charisma - 50) * 50;
      const flux = Math.floor((Math.random() - 0.48) * 1500) + charismaBonus;
      setViewerCount((prev) => Math.max(10000, prev + flux));
    }, 3000);
    return () => clearInterval(interval);
  }, [profile.skills.charisma]);

  const handleTriggerCatchphrase = async (overrideSegment?: string, overridePlaceName?: string) => {
    const seg = overrideSegment || currentSegment;
    const placeName = overridePlaceName || activePlace.name;
    setActiveMove(true);
    setViewerCount((prev) => prev + Math.floor(Math.random() * 25000 + 10000));
    setNetworkRating((prev) => Math.min(99.9, +(prev + 0.3).toFixed(1)));

    setIsLoadingScript(true);
    try {
      const newScript = await generateLiveTeleprompterScript(profile, `${seg} at ${placeName}`);
      setTeleprompterScript(newScript);
    } catch {
      setTeleprompterScript(
        `"${profile.contract.catchphrase} Live from ${placeName} during ${seg} across mytvstar.id!"`
      );
    } finally {
      setIsLoadingScript(false);
    }

    setTimeout(() => {
      setActiveMove(false);
    }, 1500);
  };

  const handleSegmentChange = (seg: string) => {
    setCurrentSegment(seg);
    handleTriggerCatchphrase(seg);
  };

  const handleSelectPlace = (placeId: string) => {
    const place = getWorldPlaceById(placeId, allPlaces);
    setActivePlaceId(place.id);
    setUseCustomBackdrop(false);
    setCurrentSegment(place.defaultSegment);
    if (onChangePlace) onChangePlace(place.id);
    setTeleprompterScript(
      `"${profile.contract.catchphrase} Now live from ${place.name} on mytvstar.id!"`
    );
    setActiveMove(true);
    setTimeout(() => setActiveMove(false), 900);
  };

  const handleQuickOutfitChange = (newOutfitName: string) => {
    const updated = {
      ...character,
      profile: {
        ...character.profile,
        outfit: {
          ...character.profile.outfit,
          outfit: newOutfitName,
        },
      },
    };
    onUpdateCharacter(updated);
  };

  const handleQuickBackgroundChange = (nextBgStyle: string) => {
    setUseCustomBackdrop(true);
    const updated = {
      ...character,
      profile: {
        ...character.profile,
        outfit: {
          ...character.profile.outfit,
          backdropStyle: nextBgStyle,
        },
      },
    };
    onUpdateCharacter(updated);
  };

  const stageBgPrimary = useCustomBackdrop
    ? resolveHexColor(
        profile.outfit.backdropColor,
        OUTFIT_COLOR_MAP,
        resolveHexColor(profile.outfit.outfitColor, OUTFIT_COLOR_MAP, activePlace.accent)
      )
    : activePlace.accent;
  const stageBgSecondary = useCustomBackdrop
    ? resolveHexColor(profile.outfit.backdropSecondaryColor, OUTFIT_COLOR_MAP, activePlace.secondaryHex)
    : activePlace.secondaryHex;

  return (
    <div className="min-h-screen bg-[#0B0912] text-white flex flex-col font-sans selection:bg-[#FF00FF] selection:text-[#0D0D12]">
      {/* Full-Width 4-Color Square Color Theory Top Bar */}
      <FourColorBar heightClass="h-2" />

      <header className="min-h-16 sm:h-20 border-b border-white/15 flex items-center justify-between gap-3 px-4 sm:px-6 lg:px-12 py-2 bg-[#14101E]/95 backdrop-blur-md sticky top-0 z-50">
        <div className="flex items-center gap-3 sm:gap-5 min-w-0">
          <TvLogo
            size="sm"
            variant={activePlace.sisterGame ? 'mypartyworld' : 'mytvstar'}
            layout="lockup"
            onDark
            className="hidden sm:inline-flex"
          />
          <div className="flex items-center gap-1.5 sm:gap-2 bg-[#FF8000] text-[#0D0D12] border border-[#0D0D12]/25 px-2.5 sm:px-3.5 py-1 rounded-xl shrink-0">
            <Radio className="w-3.5 h-3.5 sm:w-4 sm:h-4" />
            <span className="font-brand text-base sm:text-xl tracking-wide leading-none">
              ON AIR
            </span>
          </div>
          <div className="hidden lg:flex items-center gap-2 text-xs font-mono text-zinc-300 truncate">
            <MapPin className="w-3.5 h-3.5 text-[#2EE652] shrink-0" />
            <span className="font-bold text-white truncate">{activePlace.name}</span>
            <span aria-hidden="true">·</span>
            <span className="truncate">{activePlace.districtLabel}</span>
          </div>
        </div>

        <div className="flex items-center gap-2.5 sm:gap-4 shrink-0">
          {parentalControlMode && (
            <span className="bg-[#00E038] text-[#0D0D12] px-3 py-1 rounded-xl font-bebas text-lg tracking-wide hidden sm:block">
              PG-3+ Safe
            </span>
          )}
          <button
            type="button"
            onClick={onEndStream}
            className="min-h-[44px] font-bebas text-lg sm:text-2xl border border-white/25 bg-[#0B0912] rounded-xl px-4 sm:px-6 py-2 hover:bg-[#FF8000] hover:text-[#0D0D12] hover:border-[#FF8000] transition-colors flex items-center gap-2 whitespace-nowrap cn-press"
          >
            <Square className="w-3.5 h-3.5 sm:w-4 sm:h-4 fill-current" />
            <span>Exit Place</span>
          </button>
        </div>
      </header>

      {/* Main Studio Stage (Responsive Mobile -> Tablet 2-Col Controls -> Desktop 12-Col) */}
      <main className="flex-1 max-w-7xl mx-auto w-full px-4 sm:px-6 lg:px-10 py-5 sm:py-8 lg:py-10 grid grid-cols-1 lg:grid-cols-12 gap-6 lg:gap-8 items-start">
        {/* Left Stage: Full ZEPETO-Proportioned Character Performing Live Inside Selected Place */}
        <div
          className="lg:col-span-7 bg-[#14101E] rounded-3xl border-2 border-white/20 flex flex-col items-center justify-center relative overflow-hidden min-h-[500px] sm:min-h-[580px] cn-shadow"
          style={{
            backgroundImage: `linear-gradient(145deg, ${activePlace.accent}33, #0B0912 60%, ${activePlace.secondaryHex}33)`,
          }}
        >
          <FourColorBar heightClass="h-2" className="relative z-30" />

          {/* Live World Place Backdrop: Isometric 3D World, Key-Art Image, or Custom Scene Override */}
          {useCustomBackdrop ? (
            <>
              <BackgroundSceneLayer
                styleName={profile.outfit.backdropStyle}
                primaryHex={stageBgPrimary}
                secondaryHex={stageBgSecondary}
                className="opacity-75"
              />
              <div className="absolute inset-0 bg-gradient-to-t from-[#0B0912]/82 via-[#0B0912]/12 to-[#0B0912]/38 pointer-events-none" />
            </>
          ) : stageMode === 'art' && activePlace.imageUrl ? (
            <>
              <img
                src={activePlace.imageUrl}
                alt={activePlace.name}
                referrerPolicy="no-referrer"
                className="absolute inset-0 w-full h-full object-cover object-center scale-[1.01]"
              />
              <div className="absolute inset-0 bg-gradient-to-t from-[#0B0912]/90 via-[#0B0912]/28 to-[#0B0912]/55 pointer-events-none" />
            </>
          ) : (
            <>
              <div className="absolute inset-0">
                <IsometricPlaceCanvas
                  data={activePlace.data}
                  showGridLines
                />
              </div>
              <div className="absolute inset-0 bg-gradient-to-t from-[#0B0912]/85 via-transparent to-[#0B0912]/40 pointer-events-none" />
            </>
          )}

          {/* Grounded Studio Spotlight Floor Ring */}
          <div
            className="pointer-events-none absolute bottom-24 sm:bottom-28 left-1/2 -translate-x-1/2 w-56 sm:w-72 h-14 rounded-full blur-md opacity-55 z-10"
            style={{
              background: `radial-gradient(ellipse at center, ${activePlace.accent}99 0%, transparent 72%)`,
            }}
          />

          <div className="w-full p-5 sm:p-8 flex-1 flex flex-col items-center justify-between relative z-20">
            <div className="w-full flex flex-wrap justify-between items-center gap-2 text-[11px] sm:text-xs font-mono">
              <div className="flex flex-wrap items-center gap-2">
                <span
                  className="px-2.5 py-1 rounded-lg font-bold flex items-center gap-1.5"
                  style={{
                    backgroundColor: activePlace.accent,
                    color: activePlace.textDark ? '#0D0D12' : '#FFFFFF',
                  }}
                >
                  <MapPin className="w-3.5 h-3.5 shrink-0" />
                  <span className="truncate">{activePlace.name}</span>
                </span>
                {activePlace.imageUrl && !useCustomBackdrop && (
                  <button
                    type="button"
                    onClick={() => setStageMode((m) => (m === 'iso' ? 'art' : 'iso'))}
                    className="px-2.5 py-1 rounded-lg bg-[#0B0912]/80 border border-white/25 text-white font-bold flex items-center gap-1 cursor-pointer hover:border-[#00E038]"
                  >
                    <Layers className="w-3 h-3" />
                    <span>{stageMode === 'iso' ? 'Key Art' : 'Iso 3D'}</span>
                  </button>
                )}
              </div>

              <div className="flex items-center gap-1 p-1 rounded-lg bg-[#0B0912]/75 border border-white/20">
                {(
                  [
                    { id: 'left', label: 'Iso L' },
                    { id: 'front', label: 'Front' },
                    { id: 'right', label: 'Iso R' },
                  ] as const
                ).map((ang) => (
                  <button
                    key={ang.id}
                    type="button"
                    onClick={() => setIsoAngle(ang.id)}
                    className={`px-2 py-0.5 rounded text-[10px] font-bold cursor-pointer transition-colors ${
                      isoAngle === ang.id
                        ? 'bg-[#00E038] text-[#0D0D12]'
                        : 'text-white/75 hover:text-white'
                    }`}
                  >
                    {ang.label}
                  </button>
                ))}
              </div>
            </div>

            <div className="my-2 flex flex-col items-center">
              <AvatarVisual
                profile={profile}
                size="lg"
                framing="full"
                isLive={true}
                transparentBg={true}
                isometric={true}
                isometricAngle={isoAngle}
                activeMoveAnimation={activeMove}
                className="w-60 h-80 sm:w-72 sm:h-96 drop-shadow-[0_18px_32px_rgba(0,0,0,0.65)]"
              />
            </div>

            <div className="flex flex-col items-center text-center space-y-1.5 max-w-full">
              <h2 className="font-brand text-4xl sm:text-5xl lg:text-6xl tracking-tight leading-none truncate drop-shadow-[0_3px_12px_rgba(0,0,0,0.65)]">
                {profile.name}
              </h2>
              <div className="text-xs font-mono text-[#2EE652] font-bold drop-shadow">
                {profile.contract.signatureMove}
              </div>
              <div className="text-[11px] font-mono text-white/85">
                {character.creatorName
                  ? `Created by ${character.creatorName} · ${character.playCount ?? 0} Community Plays`
                  : activePlace.sisterGame
                  ? 'Cross-play guest on My Party World Boardwalk'
                  : 'Official Network Showcase Star'}
              </div>

              <button
                type="button"
                onClick={() => handleTriggerCatchphrase()}
                className="mt-3 sm:mt-4 min-h-[50px] px-6 sm:px-8 py-3 rounded-2xl bg-[#FF00FF] text-[#0D0D12] font-brand text-2xl sm:text-3xl border-2 border-[#0D0D12] hover:bg-[#00E038] transition-all mmorpg-btn flex items-center gap-2.5"
              >
                <Sparkles className="w-5 h-5 sm:w-6 sm:h-6 shrink-0" />
                <span>Deliver Catchphrase</span>
              </button>
            </div>
          </div>
        </div>

        {/* Right Studio Controls (2-column grid on md tablet, stacked on mobile & desktop sidebar) */}
        <div className="lg:col-span-5 grid grid-cols-1 md:grid-cols-2 lg:grid-cols-1 gap-4 sm:gap-5">
          {/* Live Teleprompter */}
          <div className="md:col-span-2 lg:col-span-1 bg-[#14101E] rounded-2xl border border-white/15 p-4 sm:p-5 space-y-3">
            <div className="flex justify-between items-center border-b border-white/10 pb-2 gap-2">
              <span className="font-bebas text-2xl text-[#4DA6FF] tracking-wide flex items-center gap-2">
                <Tv className="w-5 h-5" />
                <span>Teleprompter</span>
              </span>
              <span className="text-[11px] font-mono opacity-65">mytvstar.id · Live Script</span>
            </div>
            <div className="min-h-[84px] text-sm font-mono text-[#FF9E3D] leading-relaxed italic bg-[#0B0912]/80 p-3.5 sm:p-4 rounded-xl border border-white/10">
              {isLoadingScript ? 'Updating teleprompter script...' : teleprompterScript}
            </div>
          </div>

          {/* Ratings & Viewers */}
          <div className="grid grid-cols-2 gap-3.5 sm:gap-4 tabular-nums">
            <div className="bg-[#14101E] rounded-2xl border border-white/15 p-4 sm:p-5 text-center">
              <span className="text-xs font-bold opacity-60 block mb-1">Live Viewers</span>
              <span className="font-bebas text-3xl sm:text-4xl text-[#2EE652]">
                {viewerCount.toLocaleString()}
              </span>
            </div>
            <div className="bg-[#14101E] rounded-2xl border border-white/15 p-4 sm:p-5 text-center">
              <span className="text-xs font-bold opacity-60 block mb-1">Network Share</span>
              <span className="font-bebas text-3xl sm:text-4xl text-[#FF5CFF]">{networkRating}%</span>
            </div>
          </div>

          {/* $5.00 / 10-Min Reward Counter */}
          <div className="bg-[#14101E] rounded-2xl border border-[#00E038]/55 p-4 sm:p-5 space-y-3 tabular-nums">
            <div className="flex justify-between items-center text-xs font-bold">
              <span className="opacity-70">Session Reward Timer</span>
              <span className="text-[#2EE652]">$5.00 per 10 mins</span>
            </div>

            <div className="w-full h-3 rounded-full bg-white/10 overflow-hidden">
              <div
                className="h-full bg-[#00E038] transition-all duration-1000"
                style={{ width: `${progress}%` }}
              />
            </div>

            <div className="flex justify-between items-center">
              <span className="font-bebas text-3xl tracking-wider">
                {minutes}:{seconds.toString().padStart(2, '0')}
              </span>
              <span className="text-xs font-mono text-[#FF9E3D]">Next payout countdown</span>
            </div>
          </div>

          {/* World Place Switcher (Unlimited Built-In + Custom Isometric Places Playable Live) */}
          <div className="md:col-span-2 lg:col-span-1 bg-[#14101E] rounded-2xl border border-white/15 p-4 sm:p-5 space-y-3">
            <div className="flex flex-wrap justify-between items-center gap-2">
              <span className="font-brand text-xl text-[#2EE652] flex items-center gap-2">
                <MapPin className="w-4 h-4 shrink-0" />
                <span>In-Game Places ({allPlaces.length})</span>
              </span>
              <div className="flex items-center gap-1.5">
                {onEditPlace && (
                  <button
                    type="button"
                    onClick={() => onEditPlace(activePlace)}
                    className="px-2.5 py-1 rounded-lg border border-white/25 hover:border-[#0080FF] text-[11px] font-bold flex items-center gap-1 cursor-pointer whitespace-nowrap"
                  >
                    <Edit3 className="w-3 h-3" />
                    <span>{activePlace.isCustom ? 'Edit' : 'Remix'}</span>
                  </button>
                )}
                {onOpenNewPlaceCreator && (
                  <button
                    type="button"
                    onClick={onOpenNewPlaceCreator}
                    className="px-2.5 py-1 rounded-lg bg-[#00E038] text-[#0D0D12] text-[11px] font-bold flex items-center gap-1 cursor-pointer whitespace-nowrap hover:bg-[#FF00FF]"
                  >
                    <PlusCircle className="w-3 h-3" />
                    <span>New Place</span>
                  </button>
                )}
              </div>
            </div>
            <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-2 gap-2 max-h-60 overflow-y-auto pr-1">
              {allPlaces.map((place) => {
                const isActive = place.id === activePlace.id && !useCustomBackdrop;
                return (
                  <button
                    key={place.id}
                    type="button"
                    onClick={() => handleSelectPlace(place.id)}
                    className={`min-h-[44px] px-3 py-2 rounded-xl border text-left transition-all cursor-pointer ${
                      isActive
                        ? 'border-white shadow-sm'
                        : 'border-white/15 bg-[#0B0912]/70 hover:border-white/45'
                    }`}
                    style={
                      isActive
                        ? {
                            backgroundColor: place.accent,
                            color: place.textDark ? '#0D0D12' : '#FFFFFF',
                          }
                        : undefined
                    }
                  >
                    <div className="font-brand text-sm leading-tight truncate">
                      {place.shortName}
                    </div>
                    <div
                      className={`text-[10px] font-mono truncate mt-0.5 ${
                        isActive ? 'opacity-90 font-bold' : 'opacity-60'
                      }`}
                    >
                      {place.isCustom ? 'Custom · Iso' : place.districtLabel}
                    </div>
                  </button>
                );
              })}
            </div>
          </div>

          {/* Segment Selector */}
          <div className="bg-[#14101E] rounded-2xl border border-white/15 p-4 sm:p-5 space-y-3">
            <span className="text-xs font-bold opacity-65 block">Studio Segment</span>
            <div className="grid grid-cols-2 gap-2">
              {[
                'Opening Monologue',
                'Celebrity Interview',
                'Townsville Rescue',
                'Grand Finale Showdown',
              ].map((seg) => (
                <button
                  key={seg}
                  type="button"
                  onClick={() => handleSegmentChange(seg)}
                  className={`min-h-[44px] p-2.5 rounded-xl text-xs font-bold border text-left transition-colors ${
                    currentSegment === seg
                      ? 'bg-[#FF00FF] text-[#0D0D12] border-[#FF00FF]'
                      : 'border-white/15 hover:border-[#0080FF]'
                  }`}
                >
                  {seg}
                </button>
              ))}
            </div>
          </div>

          {/* Custom Stage Backdrop Override */}
          <div className="bg-[#14101E] rounded-2xl border border-white/15 p-4 sm:p-5 space-y-3">
            <div className="flex justify-between items-center gap-2">
              <span className="text-xs font-bold opacity-65">Custom Set Override</span>
              <ImageIcon className="w-4 h-4 text-[#FF5CFF]" />
            </div>
            <select
              value={profile.outfit.backdropStyle || BACKGROUND_STYLES[0]}
              onChange={(e) => handleQuickBackgroundChange(e.target.value)}
              className="w-full min-h-[44px] p-2.5 rounded-xl font-mono text-xs border border-white/20 bg-[#0B0912] text-white outline-none focus:border-[#FF00FF]"
            >
              {BACKGROUND_STYLES.map((bgStyle) => (
                <option key={bgStyle} value={bgStyle} className="bg-[#14101E] text-white">
                  {bgStyle}
                </option>
              ))}
            </select>
          </div>

          {/* Quick Backstage Wardrobe Swap */}
          <div className="md:col-span-2 lg:col-span-1 bg-[#14101E] rounded-2xl border border-white/15 p-4 sm:p-5 space-y-3">
            <div className="flex justify-between items-center">
              <span className="text-xs font-bold opacity-65">Backstage Wardrobe Swap</span>
              <Shirt className="w-4 h-4 text-[#4DA6FF]" />
            </div>
            <div className="flex flex-wrap gap-2">
              {[
                'Tailored Blazer & High-Waist Trousers',
                'Oversized Hoodie & Baggy Cargo Pants',
                'Haute Couture Satin Evening Gown',
                'Pleated Mini Skirt & Preppy Knit Vest',
                'K-Pop Stage Crop Jacket & Cargo Skirt',
                'Three-Piece Tailored Tuxedo',
              ].map((o) => (
                <button
                  key={o}
                  type="button"
                  onClick={() => handleQuickOutfitChange(o)}
                  className={`min-h-[40px] px-3 py-1.5 rounded-xl text-xs font-bold border transition-colors ${
                    character.profile.outfit.outfit === o
                      ? 'bg-[#FF8000] text-[#0D0D12] border-[#FF8000]'
                      : 'border-white/15 hover:border-white/50'
                  }`}
                >
                  {o}
                </button>
              ))}
            </div>
          </div>
        </div>
      </main>
    </div>
  );
};
