import React, { useState } from 'react';
import {
  SKINTONE_CHART_LEVELS,
  SKIN_UNDERTONES,
  SkinUndertone,
  findNearestChartEntry,
  getSkintoneChartHex,
} from '../data/skintoneChart';
import { SKIN_TONES } from '../data/characterOptions';
import { SKIN_COLOR_SWATCHES, SKIN_TONE_MAP, resolveHexColor } from '../utils/colorUtils';
import { ColorPickerControl } from './ColorPickerControl';
import { Grid, Sparkles } from 'lucide-react';

interface SkintoneChartControlProps {
  skinTone: string;
  skinToneCode?: string;
  skinUndertone?: string;
  onChangeSkinTone: (
    nextSkinTone: string,
    nextCode?: string,
    nextUndertone?: SkinUndertone
  ) => void;
}

export const SkintoneChartControl: React.FC<SkintoneChartControlProps> = ({
  skinTone,
  skinToneCode,
  skinUndertone,
  onChangeSkinTone,
}) => {
  const currentHex = resolveHexColor(skinTone, SKIN_TONE_MAP, '#FFD2B2');
  const nearest = findNearestChartEntry(currentHex);
  const activeUndertone: SkinUndertone = SKIN_UNDERTONES.includes(
    skinUndertone as SkinUndertone
  )
    ? (skinUndertone as SkinUndertone)
    : nearest.undertone;
  const activeCode =
    SKINTONE_CHART_LEVELS.some((l) => l.code === skinToneCode)
      ? (skinToneCode as string)
      : nearest.code;

  const [viewMatrix, setViewMatrix] = useState(false);

  const handleSelectCell = (code: string, undertone: SkinUndertone) => {
    const hex = getSkintoneChartHex(code, undertone);
    onChangeSkinTone(hex, code, undertone);
  };

  return (
    <div className="md:col-span-2 p-4 sm:p-5 rounded-2xl border border-[#0D0D12]/12 dark:border-white/15 bg-zinc-50/80 dark:bg-[#0B0912]/70 space-y-4">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
        <div className="flex items-center gap-2.5">
          <div
            className="w-9 h-9 rounded-xl border border-[#0D0D12]/25 dark:border-white/25 shrink-0"
            style={{ backgroundColor: currentHex }}
            title={`Active Skin Hex: ${currentHex}`}
          />
          <div>
            <label className="text-xs font-bold uppercase tracking-wider block">
              Skintone Chart (01 - 00 Lightest to 15 - 70 Darkest) &amp; 8 Undertones
            </label>
            <p className="text-[11px] opacity-70 font-mono tabular-nums">
              Active: {activeCode} · {activeUndertone} · {currentHex}
            </p>
          </div>
        </div>

        <button
          type="button"
          onClick={() => setViewMatrix((v) => !v)}
          className={`px-3 py-1.5 rounded-xl border border-[#0D0D12]/20 dark:border-white/20 font-bebas text-lg flex items-center gap-1.5 transition-colors whitespace-nowrap self-start sm:self-center ${
            viewMatrix
              ? 'bg-[#FF00FF] text-[#0D0D12]'
              : 'bg-white dark:bg-[#14101E] hover:bg-[#FF8000] hover:text-[#0D0D12]'
          }`}
        >
          <Grid className="w-3.5 h-3.5" />
          <span>{viewMatrix ? 'Show Focused Undertone' : 'Show Full 15×8 Matrix'}</span>
        </button>
      </div>

      {/* 8 Skin Undertones Selector */}
      <div className="space-y-2">
        <span className="text-[11px] font-bold uppercase tracking-wider opacity-75 block">
          Skin Undertone (8 Undertones)
        </span>
        <div className="flex flex-wrap gap-1.5">
          {SKIN_UNDERTONES.map((ut) => {
            const isActive = activeUndertone === ut;
            const previewHex = getSkintoneChartHex(activeCode, ut);
            return (
              <button
                key={ut}
                type="button"
                onClick={() => handleSelectCell(activeCode, ut)}
                className={`px-2.5 py-1.5 rounded-lg border text-xs font-bold flex items-center gap-1.5 transition-colors ${
                  isActive
                    ? 'bg-[#00E038] text-[#0D0D12] border-[#0D0D12]/30'
                    : 'bg-white dark:bg-[#14101E] border-[#0D0D12]/15 dark:border-white/15 hover:border-[#0080FF]'
                }`}
              >
                <span
                  className="w-3.5 h-3.5 rounded-full border border-[#0D0D12]/35 shrink-0"
                  style={{ backgroundColor: previewHex }}
                />
                <span>{ut}</span>
              </button>
            );
          })}
        </div>
      </div>

      {/* Skintone Chart View */}
      {!viewMatrix ? (
        <div className="space-y-2">
          <div className="flex items-center justify-between text-[11px] font-mono opacity-75">
            <span>01 - 00 (lightest skintone)</span>
            <span>{activeUndertone} Undertone Scale</span>
            <span>15 - 70 (darkest skintone)</span>
          </div>
          <div className="grid grid-cols-3 sm:grid-cols-5 gap-2">
            {SKINTONE_CHART_LEVELS.map((lvl) => {
              const cellHex = getSkintoneChartHex(lvl.code, activeUndertone);
              const isSelected =
                activeCode === lvl.code && currentHex.toUpperCase() === cellHex.toUpperCase();
              return (
                <button
                  key={lvl.code}
                  type="button"
                  onClick={() => handleSelectCell(lvl.code, activeUndertone)}
                  className={`p-2 rounded-xl border text-left transition-transform hover:-translate-y-0.5 ${
                    isSelected
                      ? 'border-[#FF00FF] ring-2 ring-[#FF00FF]/45 bg-white dark:bg-[#14101E]'
                      : 'border-[#0D0D12]/12 dark:border-white/15 bg-white/85 dark:bg-[#14101E]/75 hover:border-[#0080FF]'
                  }`}
                >
                  <div
                    className="w-full h-7 rounded-lg border border-[#0D0D12]/35 mb-1.5"
                    style={{ backgroundColor: cellHex }}
                  />
                  <div className="font-mono text-[11px] font-bold leading-tight tabular-nums">
                    {lvl.code}
                  </div>
                  {lvl.step === 0 && (
                    <span className="text-[9px] opacity-70 block leading-tight">
                      Lightest
                    </span>
                  )}
                  {lvl.step === 14 && (
                    <span className="text-[9px] opacity-70 block leading-tight">
                      Darkest
                    </span>
                  )}
                </button>
              );
            })}
          </div>
        </div>
      ) : (
        <div className="overflow-x-auto pb-1">
          <div className="min-w-[540px] space-y-1">
            <div className="grid grid-cols-[110px_repeat(8,minmax(0,1fr))] gap-1 text-[10px] font-bold text-center opacity-80">
              <div className="text-left pl-1">Chart Level</div>
              {SKIN_UNDERTONES.map((ut) => (
                <div key={ut} className="truncate px-0.5" title={ut}>
                  {ut}
                </div>
              ))}
            </div>
            {SKINTONE_CHART_LEVELS.map((lvl) => (
              <div
                key={lvl.code}
                className="grid grid-cols-[110px_repeat(8,minmax(0,1fr))] gap-1 items-center"
              >
                <div className="font-mono text-[10px] font-bold pl-1 tabular-nums truncate">
                  {lvl.label}
                </div>
                {SKIN_UNDERTONES.map((ut) => {
                  const hex = getSkintoneChartHex(lvl.code, ut);
                  const selected =
                    activeCode === lvl.code &&
                    activeUndertone === ut &&
                    currentHex.toUpperCase() === hex.toUpperCase();
                  return (
                    <button
                      key={`${lvl.code}-${ut}`}
                      type="button"
                      onClick={() => handleSelectCell(lvl.code, ut)}
                      title={`${lvl.label} · ${ut} · ${hex}`}
                      style={{ backgroundColor: hex }}
                      className={`h-6 rounded-md border transition-transform ${
                        selected
                          ? 'border-[#FF00FF] border-2 scale-110 z-10'
                          : 'border-[#0D0D12]/30 hover:scale-105'
                      }`}
                    />
                  );
                })}
              </div>
            ))}
          </div>
        </div>
      )}

      {/* Custom All-Colors & Fantasy/Cartoon Override */}
      <div className="pt-2 border-t border-[#0D0D12]/12 dark:border-white/15">
        <div className="flex items-center gap-1.5 text-[11px] font-bold uppercase tracking-wider opacity-75 mb-2">
          <Sparkles className="w-3.5 h-3.5 text-[#B800B8] dark:text-[#FF5CFF]" />
          <span>Custom / Cartoon / All Colors Override</span>
        </div>
        <ColorPickerControl
          label="Exact Skin Tone (All Colors & Presets)"
          value={skinTone}
          onChange={(val) => {
            const resolved = resolveHexColor(val, SKIN_TONE_MAP, '#FFD2B2');
            const match = findNearestChartEntry(resolved);
            onChangeSkinTone(val, match.code, match.undertone);
          }}
          presets={SKIN_TONES}
          presetMap={SKIN_TONE_MAP}
          swatches={SKIN_COLOR_SWATCHES}
          defaultFallback="#FFD2B2"
        />
      </div>
    </div>
  );
};
