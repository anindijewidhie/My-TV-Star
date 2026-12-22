import React, { useState } from 'react';
import {
  resolveHexColor,
  isValidHex,
  expandHex,
  randomVibrantHex,
  hexToHsl,
  hexToRgb,
  hslToHex,
  generateShadeRamp,
} from '../utils/colorUtils';
import { Dices, SlidersHorizontal, RotateCcw } from 'lucide-react';

interface ColorPickerControlProps {
  label: string;
  value: string;
  onChange: (newValue: string) => void;
  presets?: string[];
  presetMap: Record<string, string>;
  swatches: string[];
  defaultFallback: string;
  allowClear?: boolean;
  compact?: boolean;
}

export const ColorPickerControl: React.FC<ColorPickerControlProps> = ({
  label,
  value,
  onChange,
  presets = [],
  presetMap,
  swatches,
  defaultFallback,
  allowClear = false,
  compact = false,
}) => {
  const [showProHsl, setShowProHsl] = useState(false);

  const resolvedHex = resolveHexColor(value, presetMap, defaultFallback);
  const pickerValue = isValidHex(resolvedHex) ? expandHex(resolvedHex) : expandHex(defaultFallback);
  const isPreset = presets.includes(value);
  const [h, s, l] = hexToHsl(pickerValue);
  const [r, g, b] = hexToRgb(pickerValue);
  const shadeRamp = generateShadeRamp(pickerValue);

  const updateFromHsl = (nextH: number, nextS: number, nextL: number) => {
    onChange(hslToHex(nextH, nextS, nextL));
  };

  return (
    <div
      className={`space-y-2 rounded-2xl border border-[#0D0D12]/12 dark:border-white/15 bg-white dark:bg-[#14101E] ${
        compact ? 'p-3' : 'p-3.5'
      }`}
    >
      <div className="flex items-center justify-between gap-2">
        <label className="text-[11px] font-bold uppercase tracking-wider truncate">
          {label}
        </label>
        <div className="flex items-center gap-1 shrink-0">
          <button
            type="button"
            onClick={() => setShowProHsl((prev) => !prev)}
            className={`px-2 py-0.5 rounded-md text-[10px] font-bold border transition-colors flex items-center gap-1 cursor-pointer ${
              showProHsl
                ? 'bg-[#0068D6] text-white border-[#0068D6]'
                : 'border-[#0D0D12]/20 dark:border-white/20 hover:border-[#0080FF]'
            }`}
            title="Toggle full HSL sliders"
          >
            <SlidersHorizontal className="w-3 h-3" />
            <span>HSL</span>
          </button>
          {allowClear && value && (
            <button
              type="button"
              onClick={() => onChange('')}
              className="px-1.5 py-0.5 rounded-md text-[10px] font-bold border border-[#0D0D12]/20 dark:border-white/20 hover:bg-[#FF8000] hover:text-[#0D0D12] transition-colors flex items-center gap-0.5 cursor-pointer"
              title="Reset to automatic color"
            >
              <RotateCcw className="w-2.5 h-2.5" />
              <span>Auto</span>
            </button>
          )}
          <button
            type="button"
            onClick={() => onChange(randomVibrantHex())}
            className="px-2 py-0.5 rounded-md text-[10px] font-bold border border-[#0D0D12]/20 dark:border-white/20 bg-[#FF8000] text-[#0D0D12] hover:bg-[#FF00FF] transition-colors flex items-center gap-1 cursor-pointer"
            title="Pick a random color"
          >
            <Dices className="w-3 h-3" />
            <span className="hidden sm:inline">Random</span>
          </button>
        </div>
      </div>

      {/* Native Full-Spectrum Picker + Hex Input + Preset Select */}
      <div className="flex items-center gap-2">
        <label
          className="relative w-10 h-9 rounded-xl border border-[#0D0D12]/25 dark:border-white/30 cursor-pointer shrink-0 overflow-hidden shadow-inner"
          style={{ backgroundColor: pickerValue }}
          title="Open full-spectrum color wheel (16.7M colors)"
        >
          <input
            type="color"
            value={pickerValue}
            onChange={(e) => onChange(e.target.value.toUpperCase())}
            className="absolute inset-0 w-full h-full opacity-0 cursor-pointer"
          />
        </label>

        <input
          type="text"
          value={isValidHex(value) ? value.toUpperCase() : pickerValue}
          onChange={(e) => onChange(e.target.value)}
          placeholder="#FF00FF"
          maxLength={7}
          className="w-20 sm:w-22 p-2 rounded-xl font-mono text-[11px] font-bold border border-[#0D0D12]/20 dark:border-white/20 bg-zinc-50 dark:bg-[#0B0912] outline-none focus:border-[#FF00FF] uppercase tabular-nums"
          aria-label={`${label} hex code`}
        />

        {presets.length > 0 ? (
          <select
            value={isPreset ? value : '__custom__'}
            onChange={(e) => {
              if (e.target.value !== '__custom__') {
                onChange(e.target.value);
              }
            }}
            className="flex-1 min-w-0 p-2 rounded-xl font-mono text-[11px] border border-[#0D0D12]/20 dark:border-white/20 bg-zinc-50 dark:bg-[#0B0912] outline-none focus:border-[#0080FF]"
          >
            {!isPreset && (
              <option value="__custom__">
                {value ? pickerValue : 'Auto'}
              </option>
            )}
            {presets.map((preset) => (
              <option key={preset} value={preset}>
                {preset}
              </option>
            ))}
          </select>
        ) : (
          <span className="flex-1 min-w-0 text-[10px] font-mono opacity-65 tabular-nums truncate text-right">
            RGB {r},{g},{b}
          </span>
        )}
      </div>

      {/* Expandable Full-Spectrum HSL Precision Sliders */}
      {showProHsl && (
        <div className="space-y-2 p-2.5 rounded-xl bg-zinc-50 dark:bg-[#0B0912] border border-[#0D0D12]/10 dark:border-white/10">
          <div className="flex items-center justify-between text-[10px] font-mono opacity-75 tabular-nums">
            <span>HSL({h}°, {s}%, {l}%)</span>
            <span>RGB({r}, {g}, {b})</span>
          </div>

          <div className="space-y-1">
            <div className="flex justify-between text-[10px] font-bold opacity-70">
              <span>Hue</span>
              <span className="font-mono tabular-nums">{h}°</span>
            </div>
            <input
              type="range"
              min={0}
              max={360}
              value={h}
              onChange={(e) => updateFromHsl(Number(e.target.value), s, l)}
              className="w-full h-2.5 rounded-full appearance-none cursor-pointer"
              style={{
                background:
                  'linear-gradient(to right, #ff0000 0%, #ffff00 17%, #00ff00 33%, #00ffff 50%, #0000ff 67%, #ff00ff 83%, #ff0000 100%)',
              }}
            />
          </div>

          <div className="space-y-1">
            <div className="flex justify-between text-[10px] font-bold opacity-70">
              <span>Saturation</span>
              <span className="font-mono tabular-nums">{s}%</span>
            </div>
            <input
              type="range"
              min={0}
              max={100}
              value={s}
              onChange={(e) => updateFromHsl(h, Number(e.target.value), l)}
              className="w-full h-2.5 rounded-full appearance-none cursor-pointer"
              style={{
                background: `linear-gradient(to right, ${hslToHex(h, 0, l)}, ${hslToHex(h, 100, l)})`,
              }}
            />
          </div>

          <div className="space-y-1">
            <div className="flex justify-between text-[10px] font-bold opacity-70">
              <span>Lightness</span>
              <span className="font-mono tabular-nums">{l}%</span>
            </div>
            <input
              type="range"
              min={2}
              max={98}
              value={l}
              onChange={(e) => updateFromHsl(h, s, Number(e.target.value))}
              className="w-full h-2.5 rounded-full appearance-none cursor-pointer"
              style={{
                background: `linear-gradient(to right, ${hslToHex(h, s, 4)}, ${hslToHex(h, s, 50)}, ${hslToHex(h, s, 96)})`,
              }}
            />
          </div>
        </div>
      )}

      {/* Auto Shade / Tint Ramp + Quick All-Color Swatch Grid */}
      <div className="space-y-1.5 pt-0.5">
        <div className="flex items-center gap-1">
          <span className="text-[9px] font-mono uppercase opacity-55 mr-1 shrink-0">
            Shades
          </span>
          {shadeRamp.map((hex) => (
            <button
              key={hex}
              type="button"
              onClick={() => onChange(hex)}
              style={{ backgroundColor: hex }}
              title={`Shade ${hex}`}
              className={`flex-1 h-3.5 rounded-sm border transition-transform cursor-pointer ${
                pickerValue === hex
                  ? 'border-[#FF00FF] scale-y-125'
                  : 'border-[#0D0D12]/20 dark:border-white/25 hover:scale-y-125'
              }`}
            />
          ))}
        </div>

        <div className="flex flex-wrap gap-1">
          {swatches.map((hex) => {
            const active = pickerValue.toUpperCase() === hex.toUpperCase();
            return (
              <button
                key={hex}
                type="button"
                onClick={() => onChange(hex)}
                style={{ backgroundColor: hex }}
                title={hex}
                className={`w-4 h-4 rounded-sm border transition-transform cursor-pointer ${
                  active
                    ? 'border-[#FF00FF] ring-2 ring-[#FF00FF]/55 scale-125 z-10'
                    : 'border-[#0D0D12]/25 dark:border-white/30 hover:scale-115'
                }`}
              />
            );
          })}
        </div>
      </div>
    </div>
  );
};
