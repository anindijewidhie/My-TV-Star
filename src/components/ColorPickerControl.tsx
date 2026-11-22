import React from 'react';
import {
  resolveHexColor,
  isValidHex,
  expandHex,
  randomVibrantHex,
} from '../utils/colorUtils';
import { Dices } from 'lucide-react';

interface ColorPickerControlProps {
  label: string;
  value: string;
  onChange: (newValue: string) => void;
  presets?: string[];
  presetMap: Record<string, string>;
  swatches: string[];
  defaultFallback: string;
  allowClear?: boolean;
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
}) => {
  const resolvedHex = resolveHexColor(value, presetMap, defaultFallback);
  const pickerValue = isValidHex(resolvedHex) ? expandHex(resolvedHex) : defaultFallback;
  const isPreset = presets.includes(value);

  return (
    <div className="space-y-2.5 p-3.5 rounded-xl border-2 border-[#0D0D12]/20 dark:border-white/20 bg-white dark:bg-[#161220]">
      <div className="flex items-center justify-between gap-2">
        <label className="text-xs font-bold uppercase tracking-wider">{label}</label>
        <div className="flex items-center gap-1.5">
          {allowClear && value && (
            <button
              type="button"
              onClick={() => onChange('')}
              className="px-2 py-0.5 rounded-md text-[10px] font-bold border border-[#0D0D12]/30 dark:border-white/30 hover:bg-[#FF3300] hover:text-white transition-colors"
              title="Reset to auto color"
            >
              Auto
            </button>
          )}
          <button
            type="button"
            onClick={() => onChange(randomVibrantHex())}
            className="px-2.5 py-0.5 rounded-md text-[10px] font-bold border border-[#0D0D12] dark:border-white/30 bg-[#99FF00] text-[#0D0D12] hover:bg-[#FF00FF] transition-colors flex items-center gap-1"
            title="Pick a random color"
          >
            <Dices className="w-3 h-3" />
            <span>Random</span>
          </button>
        </div>
      </div>

      {/* Native Full-Spectrum Picker + Hex Input + Preset Select */}
      <div className="flex items-center gap-2">
        <label
          className="relative w-11 h-10 rounded-lg border-2 border-[#0D0D12] dark:border-white/40 cursor-pointer shrink-0 overflow-hidden"
          style={{ backgroundColor: pickerValue }}
          title="Pick any color from full spectrum"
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
          className="w-24 p-2 rounded-lg font-mono text-xs font-bold border-2 border-[#0D0D12]/30 dark:border-white/30 bg-zinc-100 dark:bg-[#0C0A12] outline-none focus:border-[#FF00FF] uppercase"
          aria-label={`${label} hex code`}
        />

        {presets.length > 0 && (
          <select
            value={isPreset ? value : '__custom__'}
            onChange={(e) => {
              if (e.target.value !== '__custom__') {
                onChange(e.target.value);
              }
            }}
            className="flex-1 min-w-0 p-2 rounded-lg font-mono text-xs border-2 border-[#0D0D12]/30 dark:border-white/30 bg-white dark:bg-[#0C0A12] outline-none"
          >
            {!isPreset && (
              <option value="__custom__">
                Custom ({value ? value.toUpperCase() : 'Auto'})
              </option>
            )}
            {presets.map((preset) => (
              <option key={preset} value={preset}>
                {preset}
              </option>
            ))}
          </select>
        )}
      </div>

      {/* Quick All-Color Swatch Grid */}
      <div className="flex flex-wrap gap-1.5 pt-1">
        {swatches.map((hex) => {
          const active = pickerValue.toUpperCase() === hex.toUpperCase();
          return (
            <button
              key={hex}
              type="button"
              onClick={() => onChange(hex)}
              style={{ backgroundColor: hex }}
              title={hex}
              className={`w-5 h-5 rounded-md border-2 transition-transform ${
                active
                  ? 'border-[#FF00FF] scale-125 z-10'
                  : 'border-[#0D0D12]/40 dark:border-white/40 hover:scale-110'
              }`}
            />
          );
        })}
      </div>
    </div>
  );
};
