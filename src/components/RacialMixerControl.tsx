import React, { useMemo, useState } from 'react';
import { EyelidType, RaceMixEntry } from '../types';
import {
  ALL_519_PHENOTYPES,
  PHENOTYPE_519_GROUPS,
  PHENOTYPE_MACRO_REGIONS,
  PhenotypeMacroRegion,
  TOTAL_HUMAN_PHENOTYPES,
  lookupPhenotype519,
} from '../data/phenotypes519';
import {
  computeRaceBlend,
  formatRaceMixLabel,
  getPhenotypeBaseline,
  normalizeRaceMix,
} from '../data/phenotypeMixer';
import {
  Dices,
  Plus,
  Trash2,
  Palette,
  Scale,
  Search,
  X,
  Check,
} from 'lucide-react';

interface RacialMixerControlProps {
  raceEthnicity: string;
  raceMix?: RaceMixEntry[];
  onChangeRace: (nextLabel: string, nextMix?: RaceMixEntry[]) => void;
  onApplyBlendedColors: (
    skinHex: string,
    hairHex: string,
    eyeHex: string,
    eyelidType?: EyelidType
  ) => void;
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
    label: 'Hallstatt Nordid + Bantuid',
    mix: [
      { phenotype: 'Hallstatt Nordid', percentage: 50 },
      { phenotype: 'Bantuid', percentage: 50 },
    ],
  },
  {
    label: 'Javanid + Atlanto-Mediterranid',
    mix: [
      { phenotype: 'Javanid', percentage: 55 },
      { phenotype: 'Atlanto-Mediterranid', percentage: 45 },
    ],
  },
  {
    label: 'Centralid + East Mediterranid + Yorubid',
    mix: [
      { phenotype: 'Centralid', percentage: 40 },
      { phenotype: 'East Mediterranid', percentage: 35 },
      { phenotype: 'Yorubid', percentage: 25 },
    ],
  },
  {
    label: 'North Indid + Koreanid',
    mix: [
      { phenotype: 'North Indid', percentage: 50 },
      { phenotype: 'Koreanid', percentage: 50 },
    ],
  },
];

const SHORT_REGION_LABELS: Record<PhenotypeMacroRegion, string> = {
  'Sub-Saharan Africa': 'Africa',
  Europe: 'Europe',
  'Middle East & North Africa': 'MENA',
  'South Asia': 'South Asia',
  'East & Central Asia': 'East/C. Asia',
  'Southeast Asia': 'SE Asia',
  'Oceania & Pacific': 'Oceania',
  'The Americas': 'Americas',
};

const PAGE_SIZE = 36;

export const RacialMixerControl: React.FC<RacialMixerControlProps> = ({
  raceEthnicity,
  raceMix,
  onChangeRace,
  onApplyBlendedColors,
}) => {
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedRegion, setSelectedRegion] = useState<PhenotypeMacroRegion | 'ALL'>('ALL');
  const [autoApplyTraits, setAutoApplyTraits] = useState(true);
  const [showAllFiltered, setShowAllFiltered] = useState(false);

  const isMixedMode = Array.isArray(raceMix) && raceMix.length >= 2;
  const activeEntry = lookupPhenotype519(raceEthnicity);

  const activeMix: RaceMixEntry[] = isMixedMode
    ? normalizeRaceMix(raceMix!)
    : [
        {
          phenotype: activeEntry ? activeEntry.name : 'Congolid',
          percentage: 50,
        },
        {
          phenotype: raceEthnicity === 'Koreanid' ? 'Atlanto-Mediterranid' : 'Koreanid',
          percentage: 50,
        },
      ];

  const blend = computeRaceBlend(isMixedMode ? activeMix : undefined, raceEthnicity);

  const filteredPhenotypes = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return ALL_519_PHENOTYPES.filter((item) => {
      if (selectedRegion !== 'ALL' && item.region !== selectedRegion) return false;
      if (!q) return true;
      return (
        item.name.toLowerCase().includes(q) ||
        item.subregion.toLowerCase().includes(q) ||
        item.region.toLowerCase().includes(q) ||
        item.baseType.toLowerCase().includes(q) ||
        item.description.toLowerCase().includes(q) ||
        String(item.index) === q
      );
    });
  }, [searchQuery, selectedRegion]);

  const visiblePhenotypes = showAllFiltered
    ? filteredPhenotypes
    : filteredPhenotypes.slice(0, PAGE_SIZE);

  const commitMix = (entries: RaceMixEntry[], autoApplyColors = false) => {
    const normalized = normalizeRaceMix(entries);
    onChangeRace(formatRaceMixLabel(normalized), normalized);
    if (autoApplyColors) {
      const nextBlend = computeRaceBlend(normalized);
      onApplyBlendedColors(nextBlend.skinHex, nextBlend.hairHex, nextBlend.eyeHex);
    }
  };

  const handlePickSinglePhenotype = (name: string) => {
    onChangeRace(name, undefined);
    const entry = lookupPhenotype519(name);
    if (autoApplyTraits && entry) {
      onApplyBlendedColors(entry.skinHex, entry.hairHex, entry.eyeHex, entry.defaultEyelid);
    }
  };

  const handleRandomSingle = () => {
    const pool = filteredPhenotypes.length > 0 ? filteredPhenotypes : ALL_519_PHENOTYPES;
    const picked = pool[Math.floor(Math.random() * pool.length)];
    handlePickSinglePhenotype(picked.name);
  };

  const handleEnableMixedMode = () => {
    const base = activeEntry ? activeEntry.name : 'Congolid';
    const partner = base === 'Koreanid' ? 'Atlanto-Mediterranid' : 'Koreanid';
    commitMix([
      { phenotype: base, percentage: 50 },
      { phenotype: partner, percentage: 50 },
    ]);
  };

  const handleSwitchToSingle = () => {
    const dominant = activeMix.slice().sort((a, b) => b.percentage - a.percentage)[0];
    onChangeRace(dominant?.phenotype || 'Javanid', undefined);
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

    const currentSum = updated.reduce((s, e) => s + e.percentage, 0);
    const diff = 100 - currentSum;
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
    const count = Math.random() > 0.55 ? 3 : 2;
    const pool = [...ALL_519_PHENOTYPES];
    const picked: string[] = [];
    for (let i = 0; i < count && pool.length > 0; i++) {
      const rIdx = Math.floor(Math.random() * pool.length);
      picked.push(pool.splice(rIdx, 1)[0].name);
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
    const unused =
      ALL_519_PHENOTYPES.find((t) => !activeMix.some((e) => e.phenotype === t.name))?.name ||
      'Polynesid';
    const next = normalizeRaceMix([...activeMix, { phenotype: unused, percentage: 20 }]);
    commitMix(next);
  };

  const handleRemoveComponent = (index: number) => {
    if (activeMix.length <= 2) return;
    const next = activeMix.filter((_, idx) => idx !== index);
    commitMix(next);
  };

  return (
    <div className="md:col-span-2 p-4 sm:p-5 rounded-2xl border border-[#0D0D12]/12 dark:border-white/15 bg-zinc-50/80 dark:bg-[#0B0912]/70 space-y-4">
      {/* Header & Single vs Phenotype Mixer Toggle */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <div>
          <label className="text-xs font-bold uppercase tracking-wider flex items-center gap-2">
            <span>PhenoPicky Heritage Catalog</span>
            <span className="font-mono text-[10px] font-black px-2 py-0.5 rounded-md bg-[#FF00FF] text-[#0D0D12] tabular-nums">
              {TOTAL_HUMAN_PHENOTYPES} Phenotypes
            </span>
          </label>
          <p className="text-[11px] opacity-70 mt-0.5">
            Browse all {TOTAL_HUMAN_PHENOTYPES} global human phenotypes by region or blend 2–4 heritages live.
          </p>
        </div>

        <div className="flex items-center gap-1 p-1 rounded-xl bg-white dark:bg-[#14101E] border border-[#0D0D12]/15 dark:border-white/15 self-start sm:self-center shrink-0">
          <button
            type="button"
            onClick={handleSwitchToSingle}
            className={`px-3 py-1 rounded-lg text-xs font-bold transition-colors whitespace-nowrap cursor-pointer ${
              !isMixedMode ? 'bg-[#0068D6] text-white' : 'opacity-70 hover:opacity-100'
            }`}
          >
            Browse {TOTAL_HUMAN_PHENOTYPES}
          </button>
          <button
            type="button"
            onClick={handleEnableMixedMode}
            className={`px-3 py-1 rounded-lg text-xs font-bold transition-colors whitespace-nowrap cursor-pointer ${
              isMixedMode ? 'bg-[#FF00FF] text-[#0D0D12]' : 'opacity-70 hover:opacity-100'
            }`}
          >
            Phenotype Mixer
          </button>
        </div>
      </div>

      {/* Mode A: PhenoPicky Visual Swatch Browser across all 519 Phenotypes */}
      {!isMixedMode ? (
        <div className="space-y-3">
          {/* Active Selection Summary Bar */}
          <div className="p-3 rounded-xl border border-[#0D0D12]/12 dark:border-white/15 bg-white dark:bg-[#14101E] flex flex-col sm:flex-row sm:items-center justify-between gap-2.5">
            <div className="flex items-center gap-3 min-w-0">
              <div className="flex -space-x-1.5 shrink-0">
                <span
                  className="w-6 h-6 rounded-full border-2 border-white dark:border-[#14101E]"
                  style={{ backgroundColor: blend.skinHex }}
                  title={`Skin ${blend.skinHex}`}
                />
                <span
                  className="w-6 h-6 rounded-full border-2 border-white dark:border-[#14101E]"
                  style={{ backgroundColor: blend.hairHex }}
                  title={`Hair ${blend.hairHex}`}
                />
                <span
                  className="w-6 h-6 rounded-full border-2 border-white dark:border-[#14101E]"
                  style={{ backgroundColor: blend.eyeHex }}
                  title={`Eyes ${blend.eyeHex}`}
                />
              </div>
              <div className="min-w-0">
                <div className="text-sm font-bold truncate">
                  {activeEntry ? `#${activeEntry.index} · ${activeEntry.name}` : raceEthnicity}
                </div>
                <div className="text-[11px] opacity-65 truncate">
                  {activeEntry
                    ? `${activeEntry.subregion} · ${activeEntry.description}`
                    : 'Choose any of the 519 human phenotypes below'}
                </div>
              </div>
            </div>

            <div className="flex items-center gap-2 shrink-0">
              <button
                type="button"
                onClick={() =>
                  onApplyBlendedColors(
                    blend.skinHex,
                    blend.hairHex,
                    blend.eyeHex,
                    activeEntry?.defaultEyelid
                  )
                }
                className="px-2.5 py-1.5 rounded-lg bg-[#00E038] text-[#0D0D12] border border-[#0D0D12]/20 text-[11px] font-bold flex items-center gap-1 hover:bg-[#0068D6] hover:text-white transition-colors whitespace-nowrap cursor-pointer"
              >
                <Palette className="w-3.5 h-3.5" />
                <span>Apply Colors</span>
              </button>
              <button
                type="button"
                onClick={handleRandomSingle}
                className="px-2.5 py-1.5 rounded-lg bg-[#FF8000] text-[#0D0D12] border border-[#0D0D12]/20 text-[11px] font-bold flex items-center gap-1 hover:bg-[#FF00FF] transition-colors whitespace-nowrap cursor-pointer"
              >
                <Dices className="w-3.5 h-3.5" />
                <span>Surprise Me</span>
              </button>
            </div>
          </div>

          {/* Search + Auto-Apply Toggle */}
          <div className="flex flex-col sm:flex-row gap-2">
            <div className="flex-1 flex items-center gap-2 px-3 py-2 rounded-xl border border-[#0D0D12]/20 dark:border-white/20 bg-white dark:bg-[#14101E]">
              <Search className="w-4 h-4 opacity-50 shrink-0" />
              <input
                type="text"
                value={searchQuery}
                onChange={(e) => {
                  setSearchQuery(e.target.value);
                  setShowAllFiltered(false);
                }}
                placeholder={`Search ${TOTAL_HUMAN_PHENOTYPES} phenotypes (e.g. Javanid, Hallstatt, Dinkaid, Koreanid, Maya)...`}
                className="w-full bg-transparent text-xs font-mono outline-none"
              />
              {searchQuery && (
                <button
                  type="button"
                  onClick={() => setSearchQuery('')}
                  className="opacity-60 hover:opacity-100 cursor-pointer"
                  aria-label="Clear phenotype search"
                >
                  <X className="w-3.5 h-3.5" />
                </button>
              )}
            </div>

            <label className="flex items-center gap-2 px-3 py-2 rounded-xl border border-[#0D0D12]/15 dark:border-white/15 bg-white dark:bg-[#14101E] text-[11px] font-bold cursor-pointer select-none whitespace-nowrap shrink-0">
              <input
                type="checkbox"
                checked={autoApplyTraits}
                onChange={(e) => setAutoApplyTraits(e.target.checked)}
                className="accent-[#00E038] w-3.5 h-3.5"
              />
              <span>Auto-apply skin, hair &amp; eyes</span>
            </label>
          </div>

          {/* 8 Macro-Region Filter Strip */}
          <div className="flex overflow-x-auto no-scrollbar gap-1.5 pb-1">
            <button
              type="button"
              onClick={() => {
                setSelectedRegion('ALL');
                setShowAllFiltered(false);
              }}
              className={`px-2.5 py-1 rounded-lg text-[11px] font-bold border whitespace-nowrap shrink-0 transition-colors cursor-pointer ${
                selectedRegion === 'ALL'
                  ? 'bg-[#0068D6] text-white border-[#0068D6]'
                  : 'bg-white dark:bg-[#14101E] border-[#0D0D12]/15 dark:border-white/15 hover:border-[#0080FF]'
              }`}
            >
              All ({TOTAL_HUMAN_PHENOTYPES})
            </button>
            {PHENOTYPE_MACRO_REGIONS.map((region) => {
              const count = PHENOTYPE_519_GROUPS.find((g) => g.region === region)?.items.length || 0;
              const active = selectedRegion === region;
              return (
                <button
                  key={region}
                  type="button"
                  onClick={() => {
                    setSelectedRegion(region);
                    setShowAllFiltered(false);
                  }}
                  className={`px-2.5 py-1 rounded-lg text-[11px] font-bold border whitespace-nowrap shrink-0 transition-colors cursor-pointer ${
                    active
                      ? 'bg-[#FF00FF] text-[#0D0D12] border-[#0D0D12]/25'
                      : 'bg-white dark:bg-[#14101E] border-[#0D0D12]/15 dark:border-white/15 hover:border-[#FF00FF]'
                  }`}
                >
                  {SHORT_REGION_LABELS[region]} ({count})
                </button>
              );
            })}
          </div>

          {/* Quick PhenoPicky Visual Swatch Cards Grid */}
          <div className="grid grid-cols-2 sm:grid-cols-3 gap-2 max-h-[300px] overflow-y-auto pr-1">
            {visiblePhenotypes.map((item) => {
              const isSelected = activeEntry?.id === item.id;
              return (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => handlePickSinglePhenotype(item.name)}
                  className={`p-2.5 rounded-xl border text-left transition-all cursor-pointer group ${
                    isSelected
                      ? 'border-[#FF00FF] ring-2 ring-[#FF00FF]/45 bg-white dark:bg-[#14101E]'
                      : 'border-[#0D0D12]/12 dark:border-white/15 bg-white/85 dark:bg-[#14101E]/80 hover:border-[#0080FF]'
                  }`}
                >
                  <div className="flex items-center justify-between gap-1.5 mb-1.5">
                    <div className="flex -space-x-1 shrink-0">
                      <span
                        className="w-4 h-4 rounded-full border border-[#0D0D12]/30"
                        style={{ backgroundColor: item.skinHex }}
                      />
                      <span
                        className="w-4 h-4 rounded-full border border-[#0D0D12]/30"
                        style={{ backgroundColor: item.hairHex }}
                      />
                      <span
                        className="w-4 h-4 rounded-full border border-[#0D0D12]/30"
                        style={{ backgroundColor: item.eyeHex }}
                      />
                    </div>
                    <span className="text-[9px] font-mono opacity-50 tabular-nums">
                      #{item.index}
                    </span>
                  </div>
                  <div className="flex items-center justify-between gap-1">
                    <span className="text-xs font-bold truncate">{item.name}</span>
                    {isSelected && <Check className="w-3.5 h-3.5 text-[#B800B8] dark:text-[#FF5CFF] shrink-0" />}
                  </div>
                  <div className="text-[10px] opacity-60 truncate">
                    {item.subregion}
                  </div>
                </button>
              );
            })}
            {filteredPhenotypes.length === 0 && (
              <div className="col-span-full text-center py-6 text-xs opacity-65 font-mono">
                No phenotypes matched "{searchQuery}". Try another region or name.
              </div>
            )}
          </div>

          {/* Pagination Footer */}
          <div className="flex items-center justify-between text-[11px] font-mono opacity-75">
            <span>
              Showing {visiblePhenotypes.length} of {filteredPhenotypes.length} matching phenotypes
            </span>
            {filteredPhenotypes.length > PAGE_SIZE && (
              <button
                type="button"
                onClick={() => setShowAllFiltered((prev) => !prev)}
                className="font-bold text-[#005CC4] dark:text-[#4DA6FF] hover:underline cursor-pointer"
              >
                {showAllFiltered
                  ? `Show first ${PAGE_SIZE}`
                  : `Show all ${filteredPhenotypes.length}`}
              </button>
            )}
          </div>
        </div>
      ) : (
        /* Mode B: Phenotype Mixer (2-4 Heritage Blend across all 519 phenotypes) */
        <div className="space-y-4">
          <div className="space-y-1.5">
            <div className="h-4 w-full rounded-full overflow-hidden border border-[#0D0D12]/25 dark:border-white/25 flex">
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
                    className="h-full border-r border-[#0D0D12]/30 last:border-r-0 transition-all duration-200"
                  />
                );
              })}
            </div>
            <div className="text-xs font-mono font-bold text-[#B800B8] dark:text-[#FF5CFF] truncate">
              {formatRaceMixLabel(activeMix)}
            </div>
          </div>

          <div className="space-y-2.5">
            {activeMix.map((entry, idx) => {
              const rowSkin = getPhenotypeBaseline(entry.phenotype).skinHex;
              return (
                <div
                  key={idx}
                  className="p-3 rounded-xl border border-[#0D0D12]/12 dark:border-white/15 bg-white dark:bg-[#14101E] flex flex-col sm:flex-row sm:items-center gap-3"
                >
                  <div className="flex items-center gap-2 flex-1 min-w-0">
                    <span
                      className="w-5 h-5 rounded-full border border-[#0D0D12]/30 shrink-0"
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
                      className="w-full p-2 rounded-lg font-mono text-xs border border-[#0D0D12]/18 dark:border-white/18 bg-zinc-50 dark:bg-[#0B0912] outline-none"
                    >
                      {PHENOTYPE_519_GROUPS.map((group) => (
                        <optgroup
                          key={group.region}
                          label={`${group.region} (${group.items.length})`}
                        >
                          {group.items.map((t) => (
                            <option key={t.id} value={t.name}>
                              #{t.index} {t.name} ({t.subregion})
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
                        className="p-1.5 rounded-lg text-[#C25600] dark:text-[#FF9E3D] hover:bg-[#FF8000]/15 transition-colors shrink-0 cursor-pointer"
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

          <div className="flex flex-wrap items-center gap-2">
            {activeMix.length < 4 && (
              <button
                type="button"
                onClick={handleAddComponent}
                className="px-3 py-1.5 rounded-xl border border-[#0D0D12]/20 dark:border-white/20 bg-white dark:bg-[#14101E] hover:bg-[#0068D6] hover:text-white hover:border-[#0068D6] transition-colors font-bebas text-lg flex items-center gap-1 whitespace-nowrap cursor-pointer"
              >
                <Plus className="w-4 h-4" />
                <span>Add Heritage ({activeMix.length}/4)</span>
              </button>
            )}

            <button
              type="button"
              onClick={handleEqualSplit}
              className="px-3 py-1.5 rounded-xl border border-[#0D0D12]/20 dark:border-white/20 bg-white dark:bg-[#14101E] hover:bg-[#FF8000] hover:text-[#0D0D12] transition-colors font-bebas text-lg flex items-center gap-1.5 whitespace-nowrap cursor-pointer"
            >
              <Scale className="w-4 h-4" />
              <span>Equal Split</span>
            </button>

            <button
              type="button"
              onClick={handleRandomMix}
              className="px-3 py-1.5 rounded-xl border border-[#0D0D12]/20 bg-[#FF8000] text-[#0D0D12] hover:bg-[#FF00FF] transition-colors font-bebas text-lg flex items-center gap-1.5 whitespace-nowrap cursor-pointer"
            >
              <Dices className="w-4 h-4" />
              <span>Random 519 Mix</span>
            </button>

            <button
              type="button"
              onClick={() =>
                onApplyBlendedColors(blend.skinHex, blend.hairHex, blend.eyeHex)
              }
              className="sm:ml-auto min-h-[40px] px-4 py-1.5 rounded-xl border border-[#0D0D12]/20 bg-[#00E038] text-[#0D0D12] hover:bg-[#0068D6] hover:text-white transition-colors font-bebas text-lg flex items-center gap-1.5 cursor-pointer"
            >
              <Palette className="w-4 h-4 shrink-0" />
              <span>Apply Blended Colors</span>
            </button>
          </div>

          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 pt-2 border-t border-[#0D0D12]/12 dark:border-white/15">
            <div className="flex items-center gap-3 text-[11px] font-mono">
              <span className="opacity-65 font-bold uppercase">Mix Result:</span>
              <span className="flex items-center gap-1">
                <span
                  className="w-4 h-4 rounded-full border border-[#0D0D12]/40"
                  style={{ backgroundColor: blend.skinHex }}
                />
                Skin
              </span>
              <span className="flex items-center gap-1">
                <span
                  className="w-4 h-4 rounded-full border border-[#0D0D12]/40"
                  style={{ backgroundColor: blend.hairHex }}
                />
                Hair
              </span>
              <span className="flex items-center gap-1">
                <span
                  className="w-4 h-4 rounded-full border border-[#0D0D12]/40"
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
                  className="px-2 py-1 rounded-md border border-[#0D0D12]/15 dark:border-white/20 bg-white dark:bg-[#14101E] hover:border-[#FF00FF] text-[10px] font-mono font-semibold transition-colors cursor-pointer"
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
