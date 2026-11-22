import React, { useState, useEffect } from 'react';
import { CharacterProfile } from '../types';
import { AvatarVisual } from './AvatarVisual';
import { BackgroundSceneLayer } from './BackgroundSceneLayer';
import { BACKGROUND_STYLES } from '../data/characterOptions';
import { OUTFIT_COLOR_MAP, resolveHexColor } from '../utils/colorUtils';
import { generateLiveTeleprompterScript } from '../services/aiService';
import { Tv, Radio, Sparkles, Shirt, Square, Image as ImageIcon } from 'lucide-react';

interface StudioViewProps {
  character: CharacterProfile;
  sessionTime: number;
  onEndStream: () => void;
  onUpdateCharacter: (updated: CharacterProfile) => void;
  parentalControlMode?: boolean;
}

export const StudioView: React.FC<StudioViewProps> = ({
  character,
  sessionTime,
  onEndStream,
  onUpdateCharacter,
  parentalControlMode = false,
}) => {
  const { profile } = character;
  const [teleprompterScript, setTeleprompterScript] = useState<string>(
    `"${profile.contract.catchphrase} Welcome live to ${profile.contract.preferredGenre} on mytvstar.id!"`
  );
  const [isLoadingScript, setIsLoadingScript] = useState(false);
  const [viewerCount, setViewerCount] = useState(124500);
  const [networkRating, setNetworkRating] = useState(98.4);
  const [activeMove, setActiveMove] = useState(false);
  const [currentSegment, setCurrentSegment] = useState('Opening Monologue');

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

  const handleTriggerCatchphrase = async () => {
    setActiveMove(true);
    setViewerCount((prev) => prev + Math.floor(Math.random() * 25000 + 10000));
    setNetworkRating((prev) => Math.min(99.9, +(prev + 0.3).toFixed(1)));

    setIsLoadingScript(true);
    try {
      const newScript = await generateLiveTeleprompterScript(profile, currentSegment);
      setTeleprompterScript(newScript);
    } catch {
      setTeleprompterScript(
        `"${profile.contract.catchphrase} Live on ${currentSegment} across mytvstar.id!"`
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
    handleTriggerCatchphrase();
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

  const stageBgPrimary = resolveHexColor(
    profile.outfit.backdropColor,
    OUTFIT_COLOR_MAP,
    resolveHexColor(profile.outfit.outfitColor, OUTFIT_COLOR_MAP, '#FF00FF')
  );
  const stageBgSecondary = resolveHexColor(
    profile.outfit.backdropSecondaryColor,
    OUTFIT_COLOR_MAP,
    '#99FF00'
  );

  return (
    <div className="min-h-screen bg-[#0C0A12] text-white flex flex-col font-sans selection:bg-[#FF00FF] selection:text-[#0D0D12]">
      {/* 1990s–2000s Cartoon Network Checkerboard + Fuchsia Pentadic Calibration Bar */}
      <div className="h-2.5 w-full flex">
        <div className="w-32 sm:w-48 h-full cn-checker-sm border-r-2 border-[#0D0D12] shrink-0" />
        <div className="flex-1 h-full townsville-stripe" />
      </div>

      <header className="h-20 border-b-[3px] border-white/20 flex items-center justify-between px-6 lg:px-12 bg-[#161220]">
        <div className="flex items-center gap-5">
          <div className="flex items-center gap-2 bg-[#FF3300] text-white border-2 border-white px-3.5 py-1 rounded-lg">
            <Radio className="w-4 h-4" />
            <span className="font-bebas text-2xl tracking-wider leading-none">ON AIR</span>
          </div>
          <div className="hidden md:flex items-center gap-2 text-xs font-mono text-zinc-300">
            <span>MYTVSTAR.ID</span>
            <span aria-hidden="true">·</span>
            <span>90s–00s Broadcast Stage</span>
          </div>
        </div>

        <div className="flex items-center gap-4">
          {parentalControlMode && (
            <span className="bg-[#00FF99] text-[#0D0D12] px-3 py-1 rounded-lg font-bebas text-lg tracking-wide hidden sm:block">
              PG-3+ Safe
            </span>
          )}
          <button
            type="button"
            onClick={onEndStream}
            className="font-bebas text-2xl border-2 border-white bg-zinc-900 rounded-xl px-6 py-2 hover:bg-[#99FF00] hover:text-[#0D0D12] hover:border-[#0D0D12] transition-colors flex items-center gap-2 whitespace-nowrap cn-press"
          >
            <Square className="w-4 h-4 fill-current" />
            <span>End Broadcast</span>
          </button>
        </div>
      </header>

      {/* Main Studio Stage */}
      <main className="flex-1 max-w-7xl mx-auto w-full p-6 lg:p-10 grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
        {/* Left Stage: Full Human-Proportioned Character Performing Live */}
        <div className="lg:col-span-7 bg-[#161220] rounded-2xl border-4 border-white/30 flex flex-col items-center justify-center relative overflow-hidden min-h-[560px] cn-shadow-gold">
          <div className="w-full h-2.5 flex border-b-2 border-[#0D0D12] relative z-20">
            <div className="w-24 h-full cn-checker-sm border-r-2 border-[#0D0D12]" />
            <div className="flex-1 h-full townsville-stripe" />
          </div>

          <BackgroundSceneLayer
            styleName={profile.outfit.backdropStyle}
            primaryHex={stageBgPrimary}
            secondaryHex={stageBgSecondary}
            className="opacity-30"
          />
          <div className="absolute inset-0 cn-crt-scan pointer-events-none z-10" />

          <div className="w-full p-8 flex-1 flex flex-col items-center justify-center relative z-10">
            <div className="w-full flex justify-between items-center mb-4 text-xs font-mono text-[#99FF00]">
              <span>Segment: {currentSegment}</span>
              <span>{profile.contract.preferredGenre}</span>
            </div>

            <div className="my-2">
              <AvatarVisual
                profile={profile}
                size="xl"
                framing="full"
                isLive={true}
                activeMoveAnimation={activeMove}
                className="rounded-2xl"
              />
            </div>

            <div className="text-center space-y-1 mt-4">
              <h2 className="font-bebas text-5xl lg:text-6xl tracking-tight uppercase leading-none">
                {profile.name}
              </h2>
              <div className="text-xs font-mono text-[#00FF99] font-bold">
                {profile.contract.signatureMove}
              </div>
              <div className="text-[11px] font-mono text-zinc-300">
                {character.creatorName
                  ? `Created by ${character.creatorName} · ${character.playCount ?? 0} Community Plays`
                  : 'Official Network Showcase Star'}
              </div>
            </div>

            <button
              type="button"
              onClick={handleTriggerCatchphrase}
              className="mt-6 px-8 py-3.5 rounded-xl bg-[#FF00FF] text-[#0D0D12] font-bebas text-3xl border-[3px] border-[#0D0D12] hover:bg-[#99FF00] transition-all cn-press flex items-center gap-2.5 z-20"
            >
              <Sparkles className="w-6 h-6" />
              <span>Deliver Catchphrase</span>
            </button>
          </div>
        </div>

        {/* Right Studio Controls */}
        <div className="lg:col-span-5 space-y-5">
          {/* Live Teleprompter */}
          <div className="bg-[#161220] rounded-2xl border-[3px] border-white/25 p-5 space-y-3">
            <div className="flex justify-between items-center border-b border-white/15 pb-2">
              <span className="font-bebas text-2xl text-[#5278FF] tracking-wide flex items-center gap-2">
                <Tv className="w-5 h-5" />
                <span>Teleprompter</span>
              </span>
              <span className="text-[11px] font-mono opacity-65">mytvstar.id · Live Script</span>
            </div>
            <div className="min-h-[84px] text-sm font-mono text-[#99FF00] leading-relaxed italic bg-black/60 p-4 rounded-xl border border-white/15">
              {isLoadingScript ? 'Updating teleprompter script...' : teleprompterScript}
            </div>
          </div>

          {/* Ratings & Viewers */}
          <div className="grid grid-cols-2 gap-4 tabular-nums">
            <div className="bg-[#161220] rounded-2xl border-[3px] border-white/25 p-5 text-center">
              <span className="text-xs font-bold opacity-60 block mb-1">Live Viewers</span>
              <span className="font-bebas text-4xl text-[#00FF99]">
                {viewerCount.toLocaleString()}
              </span>
            </div>
            <div className="bg-[#161220] rounded-2xl border-[3px] border-white/25 p-5 text-center">
              <span className="text-xs font-bold opacity-60 block mb-1">Network Share</span>
              <span className="font-bebas text-4xl text-[#FF4DFF]">{networkRating}%</span>
            </div>
          </div>

          {/* $5.00 / 10-Min Reward Counter */}
          <div className="bg-[#161220] rounded-2xl border-[3px] border-[#00FF99] p-5 space-y-3 tabular-nums">
            <div className="flex justify-between items-center text-xs font-bold">
              <span className="opacity-70">Session Reward Timer</span>
              <span className="text-[#00FF99]">$5.00 per 10 mins</span>
            </div>

            <div className="w-full h-3.5 rounded-full bg-white/10 overflow-hidden">
              <div
                className="h-full bg-[#00FF99] transition-all duration-1000"
                style={{ width: `${progress}%` }}
              />
            </div>

            <div className="flex justify-between items-center">
              <span className="font-bebas text-3xl tracking-wider">
                {minutes}:{seconds.toString().padStart(2, '0')}
              </span>
              <span className="text-xs font-mono text-[#99FF00]">Next payout countdown</span>
            </div>
          </div>

          {/* Segment Selector */}
          <div className="bg-[#161220] rounded-2xl border-[3px] border-white/25 p-5 space-y-3">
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
                  className={`p-2.5 rounded-lg text-xs font-bold border-2 text-left transition-colors ${
                    currentSegment === seg
                      ? 'bg-[#FF00FF] text-[#0D0D12] border-[#FF00FF]'
                      : 'border-white/20 hover:border-[#5278FF]'
                  }`}
                >
                  {seg}
                </button>
              ))}
            </div>
          </div>

          {/* Quick Backstage Wardrobe Swap */}
          <div className="bg-[#161220] rounded-2xl border-[3px] border-white/25 p-5 space-y-3">
            <div className="flex justify-between items-center">
              <span className="text-xs font-bold opacity-65">Backstage Wardrobe Swap</span>
              <Shirt className="w-4 h-4 text-[#5278FF]" />
            </div>
            <div className="flex flex-wrap gap-2">
              {[
                'Hybrid ZEPETO-CN Broadcast Suit',
                'Haute Couture Runway Gown',
                'Sparkling K-Pop Idol Stage Look',
                'Oversized Streetwear Hoodie & Cargo',
                'Prime Time Tuxedo',
                'Powerpuff Heroic Dress',
              ].map((o) => (
                <button
                  key={o}
                  type="button"
                  onClick={() => handleQuickOutfitChange(o)}
                  className={`px-3 py-1.5 rounded-lg text-xs font-bold border-2 transition-colors ${
                    character.profile.outfit.outfit === o
                      ? 'bg-[#99FF00] text-[#0D0D12] border-[#99FF00]'
                      : 'border-white/20 hover:border-white/60'
                  }`}
                >
                  {o}
                </button>
              ))}
            </div>
          </div>

          {/* Live Stage Background Selector */}
          <div className="bg-[#161220] rounded-2xl border-[3px] border-white/25 p-5 space-y-3">
            <div className="flex justify-between items-center">
              <span className="text-xs font-bold opacity-65">Live Stage Background</span>
              <ImageIcon className="w-4 h-4 text-[#FF4DFF]" />
            </div>
            <select
              value={profile.outfit.backdropStyle || BACKGROUND_STYLES[0]}
              onChange={(e) => handleQuickBackgroundChange(e.target.value)}
              className="w-full p-2.5 rounded-xl font-mono text-xs border-2 border-white/25 bg-black/50 text-white outline-none focus:border-[#FF00FF]"
            >
              {BACKGROUND_STYLES.map((bgStyle) => (
                <option key={bgStyle} value={bgStyle} className="bg-[#161220] text-white">
                  {bgStyle}
                </option>
              ))}
            </select>
          </div>
        </div>
      </main>
    </div>
  );
};
