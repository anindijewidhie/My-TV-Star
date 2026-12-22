import React from 'react';
import { CharacterProfile } from '../types';
import { AvatarVisual } from './AvatarVisual';
import { FourColorBar } from './FourColorBar';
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
      className="rounded-3xl border border-[#0D0D12]/12 dark:border-white/15 flex flex-col overflow-hidden transition-transform hover:-translate-y-1 zepeto-card cn-shadow"
    >
      {/* Top Full-Width 4-Color Bar */}
      <FourColorBar heightClass="h-2" />

      {/* Top Avatar Showcase */}
      <div className="relative bg-[#14101E] border-b border-[#0D0D12]/12 dark:border-white/15 p-5 flex flex-col items-center justify-center">
        <div className="w-full flex items-center justify-between mb-3 text-xs font-mono text-zinc-300">
          <span>Level {level} · mytvstar.id</span>
          <button
            type="button"
            onClick={() => onEdit(character)}
            className="p-2 rounded-xl bg-[#FF8000] text-[#0D0D12] hover:bg-[#FF00FF] transition-colors border border-[#0D0D12]/25 cn-press"
            title="Edit & Customize Character"
          >
            <Edit3 className="w-4 h-4" />
          </button>
        </div>

        {/* Full Human-Proportioned ZEPETO Avatar Rendering */}
        <AvatarVisual profile={profile} size="md" framing="full" className="rounded-2xl" />

        <div className="mt-4 text-center w-full px-2">
          <h3 className="font-bebas text-4xl text-white leading-none tracking-tight truncate uppercase">
            {profile.name}
          </h3>
          <p className="text-xs font-medium text-[#FF9E3D] mt-1 truncate">
            {profile.stageTitle} · {profile.contract.preferredGenre}
          </p>
        </div>
      </div>

      {/* Middle Details & Attributes */}
      <div className="p-5 flex-1 flex flex-col justify-between space-y-4 text-xs">
        <div className="grid grid-cols-2 gap-2.5">
          <div className="p-2.5 rounded-xl bg-zinc-100/90 dark:bg-[#0B0912]/70 truncate">
            <span className="text-[10px] font-bold opacity-55 block uppercase">Style</span>
            <span className="font-bold text-[#B800B8] dark:text-[#FF5CFF] truncate block">
              {profile.appearance.avatarStyle}
            </span>
          </div>
          <div className="p-2.5 rounded-xl bg-zinc-100/90 dark:bg-[#0B0912]/70 truncate">
            <span className="text-[10px] font-bold opacity-55 block uppercase">Outfit</span>
            <span className="font-bold truncate block">{profile.outfit.outfit}</span>
          </div>
          <div className="p-2.5 rounded-xl bg-zinc-100/90 dark:bg-[#0B0912]/70 truncate">
            <span className="text-[10px] font-bold opacity-55 block uppercase">Prop</span>
            <span className="font-bold truncate block">{profile.outfit.prop}</span>
          </div>
          <div className="p-2.5 rounded-xl bg-zinc-100/90 dark:bg-[#0B0912]/70 truncate">
            <span className="text-[10px] font-bold opacity-55 block uppercase">Trait</span>
            <span className="font-bold text-[#005CC4] dark:text-[#4DA6FF] truncate block">
              {profile.contract.personalityTrait}
            </span>
          </div>
        </div>

        <p className="p-3 rounded-xl bg-zinc-50 dark:bg-[#0B0912]/60 italic text-xs opacity-85 truncate">
          "{profile.contract.catchphrase}"
        </p>

        {/* Key Stats */}
        <div className="space-y-2 pt-2 border-t border-[#0D0D12]/12 dark:border-white/12">
          <div>
            <div className="flex justify-between text-[11px] font-bold tabular-nums mb-1">
              <span>Charisma</span>
              <span className="text-[#B800B8] dark:text-[#FF5CFF]">{profile.skills.charisma}/100</span>
            </div>
            <div className="w-full h-2 rounded-full bg-zinc-200 dark:bg-zinc-800 overflow-hidden">
              <div className="h-full bg-[#FF00FF]" style={{ width: `${profile.skills.charisma}%` }} />
            </div>
          </div>

          <div>
            <div className="flex justify-between text-[11px] font-bold tabular-nums mb-1">
              <span>Humor</span>
              <span className="text-[#005CC4] dark:text-[#4DA6FF]">{profile.skills.humor}/100</span>
            </div>
            <div className="w-full h-2 rounded-full bg-zinc-200 dark:bg-zinc-800 overflow-hidden">
              <div className="h-full bg-[#0080FF]" style={{ width: `${profile.skills.humor}%` }} />
            </div>
          </div>
        </div>
      </div>

      {/* Footer Controls */}
      <div className={`p-5 border-t border-[#0D0D12]/12 dark:border-white/15 bg-zinc-50/80 dark:bg-[#0B0912]/60 flex justify-between items-center gap-3 ${themeStyle.text}`}>
        <div>
          <span className="text-[10px] font-bold opacity-55 uppercase block">Total Payout</span>
          <div className="font-bebas text-3xl text-[#008020] dark:text-[#2EE652] leading-none tabular-nums">
            ${earnings.toFixed(2)}
          </div>
        </div>

        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={() => onEdit(character)}
            className="px-3.5 py-2 rounded-xl border border-[#0D0D12]/20 dark:border-white/25 font-bebas text-lg hover:bg-[#0068D6] hover:text-white hover:border-[#0068D6] transition-colors whitespace-nowrap cn-press"
          >
            Customize
          </button>
          <button
            type="button"
            onClick={() => onStartStudio(character)}
            className="px-5 py-2 rounded-xl border border-[#0D0D12]/20 bg-[#FF00FF] text-[#0D0D12] hover:bg-[#00E038] transition-colors font-bebas text-xl flex items-center gap-1.5 whitespace-nowrap cn-press"
          >
            <Play className="w-4 h-4 fill-current" />
            <span>Go Live</span>
          </button>
        </div>
      </div>
    </div>
  );
};
