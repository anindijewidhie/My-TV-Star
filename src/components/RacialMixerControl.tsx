import React from 'react';
import { RaceMixEntry } from '../types';
import {
  HUMAN_PHENOTYPE_GROUPS,
  PHENOTYPE_DESCRIPTIONS,
  RACES_ETHNICITIES,
} from '../data/characterOptions';
import {
  computeRaceBlend,
  formatRaceMixLabel,
  getPhenotypeBaseline,
  normalizeRaceMix,
} from '../data/phenotypeMixer';
import { Dices, Plus, Trash2, Palette, Scale } from 'lucide-react';

interface RacialMixerControlProps {
  raceEthnicity: string;
  raceMix?: RaceMixEntry[];
  onChangeRace: (nextLabel: string, nextMix?: RaceMixEntry[]) => void;
  onApplyBlendedColors: (skinHex: string, hairHex: string, eyeHex: string) => void;
}

const CLASSIC_MIX_PRESETS: Array<{ label: string; mix: RaceMixEntry[] }> = [
  {
    label: 'Congolid + Sinid (50/50)',
    mix: [
      { phenotype: 'Congolid', percentage: 50 },
      { phenotype: 'Sinid', percentage: 50 },
    ],
  },
  {
    label: 'Nordid + Bantuid (50/50)',
    mix: [
      { phenotype: 'Nordid', percentage: 50 },
      { phenotype: 'Bantuid', percentage: 50 },
    ],
  },
  {
    label: 'Centralid + Mediterranid + Congolid',
    mix: [
      { phenotype: 'Centralid', percentage: 40 },
      { phenotype: 'Mediterranid', percentage: 35 },
      { phenotype: 'Congolid', percentage: 25 },
    ],
  },
  {
    label: 'Indid + Alpinid (50/50)',
    mix: [
      { phenotype: 'Indid', percentage: 50 },
      { phenotype: 'Alpinid', percentage: 50 },
    ],
  },
  {
    label: 'Polynesid + SouthMongolid (50/50)',
    mix: [
      { phenotype: 'Polynesid', percentage: 50 },
      { phenotype: 'SouthMongolid', percentage: 50 },
    ],
  },
];

export const RacialMixerControl: React.FC<RacialMixerControlProps> = ({
  raceEthnicity,
  raceMix,
  onChangeRace,
  onApplyBlendedColors,
}) => {
  const isMixedMode = Array.isArray(raceMix) && raceMix.length >= 2;
  const activeMix: RaceMixEntry[] = isMixedMode
    ? normalizeRaceMix(raceMix!)
    : [
        {
          phenotype: RACES_ETHNICITIES.includes(raceEthnicity)
            ? raceEthnicity
            : 'Congolid',
          percentage: 50,
        },
        {
          phenotype: raceEthnicity === 'Sinid' ? 'Mediterranid' : 'Sinid',
          percentage: 50,
        },
      ];

  const blend = computeRaceBlend(isMixedMode ? activeMix : undefined, raceEthnicity);

  const commitMix = (entries: RaceMixEntry[], autoApplyColors = false) => {
    const normalized = normalizeRaceMix(entries);
    onChangeRace(formatRaceMixLabel(normalized), normalized);
    if (autoApplyColors) {
      const nextBlend = computeRaceBlend(normalized);
      onApplyBlendedColors(nextBlend.skinHex, nextBlend.hairHex, nextBlend.eyeHex);
    }
  };

  const handleEnableMixedMode = () => {
    const base =
      RACES_ETHNICITIES.includes(raceEthnicity) &&
      raceEthnicity !== 'Multiracial / Blended Phenotype'
        ? raceEthnicity
        : 'Congolid';
    const partner = base === 'Sinid' ? 'Mediterranid' : 'Sinid';
    commitMix([
      { phenotype: base, percentage: 50 },
      { phenotype: partner, percentage: 50 },
    ]);
  };

  const handleSwitchToSingle = () => {
    const dominant = activeMix.slice().sort((a, b) => b.percentage - a.percentage)[0];
    onChangeRace(dominant?.phenotype || 'Multiracial / Blended Phenotype', undefined);
  };

  const handleWeightSliderChange = (index: number, newPctRaw: number) => {
    const minOthers = activeMix.length - 1;
    const clampedTarget = Math.max(1, Math.min(100 - minOthers, Math.round(newPctRaw)));
    const remaining = 100 - clampedTarget;
    const othersSum = activeMix.reduce(
      (sum, item, idx) => (idx === index ? sum : sum + item.percentage),
      0
    );

    const updated = activeMix.map((entry, idx) => {
      if (idx === index) return { ...entry, percentage: clampedTarget };
      if (othersSum <= 0) {
        return { ...entry, percentage: Math.max(1, Math.round(remaining / minOthers)) };
      }
      return {
        ...entry,
        percentage: Math.max(1, Math.round((entry.percentage / othersSum) * remaining)),
      };
    });

    // Ensure exact sum = 100 while preserving the user's chosen target weight at `index`
    const currentSum = updated.reduce((s, e) => s + e.percentage, 0);
    let diff = 100 - currentSum;
    if (diff !== 0) {
      const otherIndex = updated.findIndex((_, i) => i !== index);
      if (otherIndex !== -1) {
        updated[otherIndex].percentage = Math.max(1, updated[otherIndex].percentage + diff);
      }
    }

    commitMix(updated);
  };

  const handleEqualSplit = () => {
    const count = activeMix.length;
    const base = Math.floor(100 / count);
    const updated = activeMix.map((entry, idx) => ({
      ...entry,
      percentage: idx === 0 ? 100 - base * (count - 1) : base,
    }));
    commitMix(updated);
  };

  const handleRandomMix = () => {
    const humanTypes = HUMAN_PHENOTYPE_GROUPS.slice(0, 5).flatMap((g) => g.types);
    const count = Math.random() > 0.55 ? 3 : 2;
    const pool = [...humanTypes];
    const picked: string[] = [];
    for (let i = 0; i < count && pool.length > 0; i++) {
      const rIdx = Math.floor(Math.random() * pool.length);
      picked.push(pool.splice(rIdx, 1)[0]);
    }
    const rawWeights = picked.map(() => Math.floor(Math.random() * 55) + 15);
    const entries = picked.map((phenotype, idx) => ({
      phenotype,
      percentage: rawWeights[idx],
    }));
    commitMix(entries, true);
  };

  const handleAddComponent = () => {
    if (activeMix.length >= 4) return;
    const humanTypes = HUMAN_PHENOTYPE_GROUPS.slice(0, 5).flatMap((g) => g.types);
    const unused = humanTypes.find((t) => !activeMix.some((e) => e.phenotype === t)) || 'Polynesid';
    const next = normalizeRaceMix([...activeMix, { phenotype: unused, percentage: 20 }]);
    commitMix(next);
  };

  const handleRemoveComponent = (index: number) => {
    if (activeMix.length <= 2) return;
    const next = activeMix.filter((_, idx) => idx !== index);
    commitMix(next);
  };

  return (
    <div className="md:col-span-2 p-4 sm:p-5 rounded-2xl border-2 border-[#0D0D12]/25 dark:border-white/25 bg-zinc-50 dark:bg-[#0C0A12]/80 space-y-4">
      {/* Header & Single vs Racial Mixer Toggle */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <div>
          <label className="text-xs font-bold uppercase tracking-wider block">
            Race / Phenotype (humanphenotypes.net)
          </label>
          <p className="text-[11px] opacity-65">
            Choose a single humanphenotypes.net type or combine 2–4 heritages with the Racial Mixer.
          </p>
        </div>

        <div className="flex items-center gap-1 p-1 rounded-xl bg-white dark:bg-[#161220] border-2 border-[#0D0D12]/30 dark:border-white/30 self-start sm:self-center">
          <button
            type="button"
            onClick={handleSwitchToSingle}
            className={`px-3 py-1 rounded-lg text-xs font-bold transition-colors whitespace-nowrap ${
              !isMixedMode
                ? 'bg-[#2652FF] text-white'
                : 'opacity-70 hover:opacity-100'
            }`}
          >
            Single Race
          </button>
          <button
            type="button"
            onClick={handleEnableMixedMode}
            className={`px-3 py-1 rounded-lg text-xs font-bold transition-colors whitespace-nowrap ${
              isMixedMode
                ? 'bg-[#FF00FF] text-[#0D0D12]'
                : 'opacity-70 hover:opacity-100'
            }`}
          >
            Racial Mixer
          </button>
        </div>
      </div>

      {/* Mode A: Single Phenotype Selector */}
      {!isMixedMode ? (
        <div className="space-y-2.5">
          <select
            value={raceEthnicity || 'Multiracial / Blended Phenotype'}
            onChange={(e) => {
              const val = e.target.value;
              if (val === 'Multiracial / Blended Phenotype') {
                handleEnableMixedMode();
              } else {
                onChangeRace(val, undefined);
              }
            }}
            className="w-full p-3 rounded-xl font-mono text-sm border-2 border-[#0D0D12]/30 dark:border-white/30 bg-white dark:bg-[#161220] outline-none"
          >
            {HUMAN_PHENOTYPE_GROUPS.map((group) => (
              <optgroup key={group.region} label={group.region}>
                {group.types.map((t) => (
                  <option key={t} value={t}>
                    {t}
                  </option>
                ))}
              </optgroup>
            ))}
            {raceEthnicity && !RACES_ETHNICITIES.includes(raceEthnicity) && (
              <option value={raceEthnicity}>{raceEthnicity}</option>
            )}
          </select>

          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
            <p className="text-[11px] opacity-70 leading-snug">
              {PHENOTYPE_DESCRIPTIONS[raceEthnicity] ||
                'Blend traits across multiple humanphenotypes.net classifications.'}
            </p>
            <button
              type="button"
              onClick={handleEnableMixedMode}
              className="text-xs font-bold text-[#C800C8] dark:text-[#FF4DFF] hover:underline whitespace-nowrap self-start sm:self-center"
            >
              + Mix Multiple Races in Racial Mixer
            </button>
          </div>
        </div>
      ) : (
        /* Mode B: Racial Mixer (2-4 Heritage Blend) */
        <div className="space-y-4">
          {/* Proportional Heritage Band Visualizer */}
          <div className="space-y-1.5">
            <div className="h-4 w-full rounded-full overflow-hidden border-2 border-[#0D0D12] flex">
              {activeMix.map((entry, idx) => {
                const skin = getPhenotypeBaseline(entry.phenotype).skinHex;
                return (
                  <div
                    key={`${entry.phenotype}-${idx}`}
                    style={{
                      width: `${entry.percentage}%`,
                      backgroundColor: skin,
                    }}
                    title={`${entry.phenotype} (${entry.percentage}%)`}
                    className="h-full border-r border-[#0D0D12]/40 last:border-r-0 transition-all duration-200"
                  />
                );
              })}
            </div>
            <div className="text-xs font-mono font-bold text-[#C800C8] dark:text-[#FF4DFF] truncate">
              {formatRaceMixLabel(activeMix)}
            </div>
          </div>

          {/* Heritage Component Rows */}
          <div className="space-y-2.5">
            {activeMix.map((entry, idx) => {
              const rowSkin = getPhenotypeBaseline(entry.phenotype).skinHex;
              return (
                <div
                  key={idx}
                  className="p-3 rounded-xl border-2 border-[#0D0D12]/20 dark:border-white/20 bg-white dark:bg-[#161220] flex flex-col sm:flex-row sm:items-center gap-3"
                >
                  <div className="flex items-center gap-2 flex-1 min-w-0">
                    <span
                      className="w-5 h-5 rounded-full border-2 border-[#0D0D12] shrink-0"
                      style={{ backgroundColor: rowSkin }}
                    />
                    <select
                      value={entry.phenotype}
                      onChange={(e) => {
                        const updated = activeMix.map((item, i) =>
                          i === idx ? { ...item, phenotype: e.target.value } : item
                        );
                        commitMix(updated);
                      }}
                      className="w-full p-2 rounded-lg font-mono text-xs border border-[#0D0D12]/25 dark:border-white/25 bg-zinc-50 dark:bg-[#0C0A12] outline-none"
                    >
                      {HUMAN_PHENOTYPE_GROUPS.map((group) => (
                        <optgroup key={group.region} label={group.region}>
                          {group.types.map((t) => (
                            <option key={t} value={t}>
                              {t}
                            </option>
                          ))}
                        </optgroup>
                      ))}
                    </select>
                  </div>

                  <div className="flex items-center gap-3 sm:w-52 shrink-0">
                    <input
                      type="range"
                      min="1"
                      max={100 - (activeMix.length - 1)}
                      value={entry.percentage}
                      onChange={(e) =>
                        handleWeightSliderChange(idx, parseInt(e.target.value, 10))
                      }
                      className="w-full h-2.5 bg-zinc-200 dark:bg-zinc-700 rounded-full appearance-none cursor-pointer accent-[#FF00FF]"
                    />
                    <span className="font-bebas text-xl w-11 text-right tabular-nums shrink-0">
                      {entry.percentage}%
                    </span>
                    {activeMix.length > 2 && (
                      <button
                        type="button"
                        onClick={() => handleRemoveComponent(idx)}
                        className="p-1.5 rounded-lg text-[#D12A00] dark:text-[#FF5C33] hover:bg-[#FF3300]/15 transition-colors shrink-0"
                        title="Remove heritage component"
                      >
                        <Trash2 className="w-4 h-4" />
                      </button>
                    )}
                  </div>
                </div>
              );
            })}
          </div>

          {/* Mixer Controls & Preset Combos */}
          <div className="flex flex-wrap items-center gap-2">
            {activeMix.length < 4 && (
              <button
                type="button"
                onClick={handleAddComponent}
                className="px-3 py-1.5 rounded-lg border-2 border-[#0D0D12] bg-white dark:bg-[#161220] hover:bg-[#2652FF] hover:text-white transition-colors font-bebas text-lg flex items-center gap-1 whitespace-nowrap"
              >
                <Plus className="w-4 h-4" />
                <span>Add Heritage ({activeMix.length}/4)</span>
              </button>
            )}

            <button
              type="button"
              onClick={handleEqualSplit}
              className="px-3 py-1.5 rounded-lg border-2 border-[#0D0D12] bg-white dark:bg-[#161220] hover:bg-[#99FF00] hover:text-[#0D0D12] transition-colors font-bebas text-lg flex items-center gap-1.5 whitespace-nowrap"
            >
              <Scale className="w-4 h-4" />
              <span>Equal Split</span>
            </button>

            <button
              type="button"
              onClick={handleRandomMix}
              className="px-3 py-1.5 rounded-lg border-2 border-[#0D0D12] bg-[#99FF00] text-[#0D0D12] hover:bg-[#FF00FF] transition-colors font-bebas text-lg flex items-center gap-1.5 whitespace-nowrap"
            >
              <Dices className="w-4 h-4" />
              <span>Random Mix &amp; Blend</span>
            </button>

            <button
              type="button"
              onClick={() =>
                onApplyBlendedColors(blend.skinHex, blend.hairHex, blend.eyeHex)
              }
              className="ml-auto px-4 py-1.5 rounded-lg border-2 border-[#0D0D12] bg-[#00FF99] text-[#0D0D12] hover:bg-[#2652FF] hover:text-white transition-colors font-bebas text-lg flex items-center gap-1.5 whitespace-nowrap"
            >
              <Palette className="w-4 h-4" />
              <span>Apply Blended Skin, Hair &amp; Eyes</span>
            </button>
          </div>

          {/* Blended Preview Swatches + Quick Presets */}
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 pt-2 border-t border-[#0D0D12]/15 dark:border-white/15">
            <div className="flex items-center gap-3 text-[11px] font-mono">
              <span className="opacity-65 font-bold uppercase">Mix Result:</span>
              <span className="flex items-center gap-1">
                <span
                  className="w-4 h-4 rounded-full border border-[#0D0D12]"
                  style={{ backgroundColor: blend.skinHex }}
                />
                Skin
              </span>
              <span className="flex items-center gap-1">
                <span
                  className="w-4 h-4 rounded-full border border-[#0D0D12]"
                  style={{ backgroundColor: blend.hairHex }}
                />
                Hair
              </span>
              <span className="flex items-center gap-1">
                <span
                  className="w-4 h-4 rounded-full border border-[#0D0D12]"
                  style={{ backgroundColor: blend.eyeHex }}
                />
                Eyes
              </span>
            </div>

            <div className="flex flex-wrap gap-1.5">
              {CLASSIC_MIX_PRESETS.map((preset) => (
                <button
                  key={preset.label}
                  type="button"
                  onClick={() => commitMix(preset.mix, true)}
                  className="px-2 py-1 rounded-md border border-[#0D0D12]/25 dark:border-white/25 bg-white dark:bg-[#161220] hover:border-[#FF00FF] text-[10px] font-mono font-semibold transition-colors"
                >
                  {preset.label}
                </button>
              ))}
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
