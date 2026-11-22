import React from 'react';
import { CharacterProfile } from '../types';
import { AvatarVisual } from './AvatarVisual';
import { Edit3, Play } from 'lucide-react';

interface CharacterCardProps {
  character: CharacterProfile;
  onEdit: (star: CharacterProfile) => void;
  onStartStudio: (star: CharacterProfile) => void;
  themeStyle: any;
}

export const CharacterCard: React.FC<CharacterCardProps> = ({
  character,
  onEdit,
  onStartStudio,
  themeStyle,
}) => {
  const { profile, level, earnings } = character;

  return (
    <div
      className="rounded-2xl border-[3px] border-[#0D0D12] dark:border-white/30 flex flex-col overflow-hidden transition-transform hover:-translate-y-1 bg-white dark:bg-[#161220] cn-shadow"
    >
      {/* Top 90s CN Checkerboard + Fuchsia Pentadic Spectrum Trim */}
      <div className="h-2.5 w-full flex border-b-2 border-[#0D0D12]">
        <div className="w-16 h-full cn-checker-sm border-r-2 border-[#0D0D12]" />
        <div className="flex-1 h-full townsville-stripe" />
      </div>

      {/* Top Avatar Showcase */}
      <div className="relative bg-[#130F1D] border-b-[3px] border-[#0D0D12] dark:border-white/20 p-5 flex flex-col items-center justify-center">
        <div className="w-full flex items-center justify-between mb-3 text-xs font-mono text-zinc-300">
          <span>Level {level} · mytvstar.id</span>
          <button
            type="button"
            onClick={() => onEdit(character)}
            className="p-2 rounded-lg bg-[#99FF00] text-[#0D0D12] hover:bg-[#FF00FF] transition-colors border-2 border-[#0D0D12] cn-press"
            title="Edit & Customize Character"
          >
            <Edit3 className="w-4 h-4" />
          </button>
        </div>

        {/* Full Human-Proportioned Avatar Rendering */}
        <AvatarVisual profile={profile} size="md" framing="full" className="rounded-xl" />

        <div className="mt-4 text-center w-full px-2">
          <h3 className="font-bebas text-4xl text-white leading-none tracking-tight truncate uppercase">
            {profile.name}
          </h3>
          <p className="text-xs font-medium text-[#99FF00] mt-1 truncate">
            {profile.stageTitle} · {profile.contract.preferredGenre}
          </p>
        </div>
      </div>

      {/* Middle Details & Attributes */}
      <div className="p-5 flex-1 flex flex-col justify-between space-y-4 text-xs">
        <div className="grid grid-cols-2 gap-2.5">
          <div className="p-2.5 rounded-lg bg-zinc-100 dark:bg-zinc-900/70 border border-[#0D0D12]/15 dark:border-white/10 truncate">
            <span className="text-[10px] font-bold opacity-50 block uppercase">Style</span>
            <span className="font-bold text-[#B800B8] dark:text-[#FF4DFF] truncate block">
              {profile.appearance.avatarStyle}
            </span>
          </div>
          <div className="p-2.5 rounded-lg bg-zinc-100 dark:bg-zinc-900/70 border border-[#0D0D12]/15 dark:border-white/10 truncate">
            <span className="text-[10px] font-bold opacity-50 block uppercase">Outfit</span>
            <span className="font-bold truncate block">{profile.outfit.outfit}</span>
          </div>
          <div className="p-2.5 rounded-lg bg-zinc-100 dark:bg-zinc-900/70 border border-[#0D0D12]/15 dark:border-white/10 truncate">
            <span className="text-[10px] font-bold opacity-50 block uppercase">Prop</span>
            <span className="font-bold truncate block">{profile.outfit.prop}</span>
          </div>
          <div className="p-2.5 rounded-lg bg-zinc-100 dark:bg-zinc-900/70 border border-[#0D0D12]/15 dark:border-white/10 truncate">
            <span className="text-[10px] font-bold opacity-50 block uppercase">Trait</span>
            <span className="font-bold text-[#2652FF] dark:text-[#5278FF] truncate block">
              {profile.contract.personalityTrait}
            </span>
          </div>
        </div>

        <p className="p-3 rounded-lg bg-zinc-50 dark:bg-zinc-900 border border-[#0D0D12]/15 dark:border-white/10 italic text-xs opacity-85 truncate">
          "{profile.contract.catchphrase}"
        </p>

        {/* Key Stats */}
        <div className="space-y-2 pt-2 border-t border-[#0D0D12]/15 dark:border-white/10">
          <div>
            <div className="flex justify-between text-[11px] font-bold tabular-nums mb-1">
              <span>Charisma</span>
              <span className="text-[#B800B8] dark:text-[#FF4DFF]">{profile.skills.charisma}/100</span>
            </div>
            <div className="w-full h-2 rounded-full bg-zinc-200 dark:bg-zinc-800 overflow-hidden">
              <div className="h-full bg-[#FF00FF]" style={{ width: `${profile.skills.charisma}%` }} />
            </div>
          </div>

          <div>
            <div className="flex justify-between text-[11px] font-bold tabular-nums mb-1">
              <span>Humor</span>
              <span className="text-[#2652FF] dark:text-[#5278FF]">{profile.skills.humor}/100</span>
            </div>
            <div className="w-full h-2 rounded-full bg-zinc-200 dark:bg-zinc-800 overflow-hidden">
              <div className="h-full bg-[#2652FF]" style={{ width: `${profile.skills.humor}%` }} />
            </div>
          </div>
        </div>
      </div>

      {/* Footer Controls */}
      <div className={`p-5 border-t-[3px] border-[#0D0D12] dark:border-white/20 bg-zinc-50 dark:bg-zinc-900/60 flex justify-between items-center gap-3 ${themeStyle.text}`}>
        <div>
          <span className="text-[10px] font-bold opacity-50 uppercase block">Total Payout</span>
          <div className="font-bebas text-3xl text-[#008A52] dark:text-[#00FF99] leading-none tabular-nums">
            ${earnings.toFixed(2)}
          </div>
        </div>

        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={() => onEdit(character)}
            className="px-3.5 py-2 rounded-lg border-2 border-[#0D0D12] dark:border-white/40 font-bebas text-lg hover:bg-[#99FF00] hover:text-[#0D0D12] transition-colors whitespace-nowrap cn-press"
          >
            Customize
          </button>
          <button
            type="button"
            onClick={() => onStartStudio(character)}
            className="px-5 py-2 rounded-lg border-2 border-[#0D0D12] bg-[#FF00FF] text-[#0D0D12] hover:bg-[#00FF99] transition-colors font-bebas text-xl flex items-center gap-1.5 whitespace-nowrap cn-press"
          >
            <Play className="w-4 h-4 fill-current" />
            <span>Go Live</span>
          </button>
        </div>
      </div>
    </div>
  );
};
