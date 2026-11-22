import React, { useState } from 'react';
import { FacialFeatureAdjustments, MetricBodyMeasurements } from '../types';
import {
  MIN_HEIGHT_CM,
  MAX_HEIGHT_CM,
  DEFAULT_FACIAL_ADJUSTMENTS,
  clamp,
  clampHeightCm,
  deriveMetricSizing,
  formatHeightCmLabel,
  resolveEffectiveMetricSizing,
} from '../utils/metricSizing';
import { Ruler, RotateCcw, Sliders } from 'lucide-react';

interface MetricSizingControlProps {
  bodySize: string;
  bodyShape: string;
  bodyType: string;
  heightStr: string;
  heightCm?: number;
  metricSizing?: MetricBodyMeasurements;
  facialAdjustments?: FacialFeatureAdjustments;
  onChangeMetric: (
    nextHeightLabel: string,
    nextHeightCm: number,
    nextMetrics: Required<MetricBodyMeasurements>
  ) => void;
  onChangeFacialAdjustments: (nextFace: FacialFeatureAdjustments) => void;
}

const HEIGHT_PRESET_CM = [120, 130, 140, 150, 160, 170, 180, 190, 200];

export const MetricSizingControl: React.FC<MetricSizingControlProps> = ({
  bodySize,
  bodyShape,
  bodyType,
  heightStr,
  heightCm,
  metricSizing,
  facialAdjustments,
  onChangeMetric,
  onChangeFacialAdjustments,
}) => {
  const [subTab, setSubTab] = useState<'body' | 'face'>('body');

  const effective = resolveEffectiveMetricSizing({
    bodySize,
    bodyShape,
    bodyType,
    height: heightStr,
    heightCm,
    metricSizing,
  });

  const effectiveFace: FacialFeatureAdjustments = {
    ...DEFAULT_FACIAL_ADJUSTMENTS,
    ...(facialAdjustments || {}),
  };

  const currentHeightCm = clampHeightCm(effective.heightCm);

  const updateBodyField = (
    field: keyof Required<MetricBodyMeasurements>,
    rawVal: number
  ) => {
    const val = Number.isFinite(rawVal) ? rawVal : effective[field];
    const next: Required<MetricBodyMeasurements> = {
      ...effective,
      [field]:
        field === 'heightCm'
          ? clampHeightCm(val)
          : field === 'weightKg'
          ? Math.round(clamp(val, 30, 180))
          : field === 'shoulderCm'
          ? Math.round(clamp(val, 32, 64))
          : field === 'bustCm'
          ? Math.round(clamp(val, 70, 140))
          : field === 'waistCm'
          ? Math.round(clamp(val, 52, 145))
          : field === 'hipCm'
          ? Math.round(clamp(val, 70, 155))
          : field === 'neckWidth'
          ? Number(clamp(val, 0.7, 1.45).toFixed(2))
          : Number(clamp(val, 0.7, 1.5).toFixed(2)),
    };
    onChangeMetric(formatHeightCmLabel(next.heightCm), next.heightCm, next);
  };

  const updateFaceField = (
    field: keyof FacialFeatureAdjustments,
    rawVal: number
  ) => {
    const bounds: Record<keyof FacialFeatureAdjustments, [number, number]> = {
      headWidth: [0.8, 1.25],
      jawWidth: [0.75, 1.3],
      eyeSize: [0.65, 1.45],
      eyeSpacing: [0.7, 1.35],
      eyeTilt: [-15, 15],
      earSize: [0.6, 1.55],
      noseWidth: [0.65, 1.5],
      noseLength: [0.65, 1.5],
      lipFullness: [0.6, 1.6],
      lipWidth: [0.7, 1.4],
      browThickness: [0.6, 1.6],
    };
    const [min, max] = bounds[field];
    const nextVal =
      field === 'eyeTilt'
        ? Math.round(clamp(rawVal, min, max))
        : Number(clamp(rawVal, min, max).toFixed(2));
    onChangeFacialAdjustments({
      ...effectiveFace,
      [field]: nextVal,
    });
  };

  const handleResetToPreset = () => {
    const synced = deriveMetricSizing(bodySize, bodyShape, bodyType, currentHeightCm);
    onChangeMetric(formatHeightCmLabel(synced.heightCm), synced.heightCm, {
      ...effective,
      ...synced,
      bustCm: synced.bustCm ?? 92,
      armScale: synced.armScale ?? 1.0,
      legScale: synced.legScale ?? 1.0,
      neckWidth: synced.neckWidth ?? 1.0,
    });
    onChangeFacialAdjustments({ ...DEFAULT_FACIAL_ADJUSTMENTS });
  };

  const bodyMetricSliders: Array<{
    key: keyof Required<MetricBodyMeasurements>;
    label: string;
    unit: string;
    min: number;
    max: number;
    step: number;
    format?: (v: number) => string;
  }> = [
    { key: 'bustCm', label: 'Bust / Chest', unit: 'cm', min: 70, max: 140, step: 1 },
    { key: 'waistCm', label: 'Waist', unit: 'cm', min: 52, max: 145, step: 1 },
    { key: 'hipCm', label: 'Hip', unit: 'cm', min: 70, max: 155, step: 1 },
    { key: 'shoulderCm', label: 'Shoulder Span', unit: 'cm', min: 32, max: 64, step: 1 },
    { key: 'weightKg', label: 'Body Mass', unit: 'kg', min: 30, max: 180, step: 1 },
    {
      key: 'armScale',
      label: 'Arm Size',
      unit: '%',
      min: 0.7,
      max: 1.5,
      step: 0.02,
      format: (v) => `${Math.round(v * 100)}%`,
    },
    {
      key: 'legScale',
      label: 'Leg Size',
      unit: '%',
      min: 0.7,
      max: 1.5,
      step: 0.02,
      format: (v) => `${Math.round(v * 100)}%`,
    },
    {
      key: 'neckWidth',
      label: 'Neck Width',
      unit: '%',
      min: 0.7,
      max: 1.45,
      step: 0.02,
      format: (v) => `${Math.round(v * 100)}%`,
    },
  ];

  const faceSliders: Array<{
    key: keyof FacialFeatureAdjustments;
    label: string;
    min: number;
    max: number;
    step: number;
    format: (v: number) => string;
  }> = [
    {
      key: 'eyeSize',
      label: 'Eyes Size',
      min: 0.65,
      max: 1.45,
      step: 0.02,
      format: (v) => `${Math.round(v * 100)}%`,
    },
    {
      key: 'eyeSpacing',
      label: 'Eye Spacing',
      min: 0.7,
      max: 1.35,
      step: 0.02,
      format: (v) => `${Math.round(v * 100)}%`,
    },
    {
      key: 'eyeTilt',
      label: 'Eye Tilt Angle',
      min: -15,
      max: 15,
      step: 1,
      format: (v) => `${v > 0 ? `+${v}` : v}°`,
    },
    {
      key: 'browThickness',
      label: 'Eyebrow Thickness',
      min: 0.6,
      max: 1.6,
      step: 0.02,
      format: (v) => `${Math.round(v * 100)}%`,
    },
    {
      key: 'noseLength',
      label: 'Nose Length',
      min: 0.65,
      max: 1.5,
      step: 0.02,
      format: (v) => `${Math.round(v * 100)}%`,
    },
    {
      key: 'noseWidth',
      label: 'Nose Width',
      min: 0.65,
      max: 1.5,
      step: 0.02,
      format: (v) => `${Math.round(v * 100)}%`,
    },
    {
      key: 'lipFullness',
      label: 'Lips Fullness',
      min: 0.6,
      max: 1.6,
      step: 0.02,
      format: (v) => `${Math.round(v * 100)}%`,
    },
    {
      key: 'lipWidth',
      label: 'Lips Width',
      min: 0.7,
      max: 1.4,
      step: 0.02,
      format: (v) => `${Math.round(v * 100)}%`,
    },
    {
      key: 'earSize',
      label: 'Ears Size',
      min: 0.6,
      max: 1.55,
      step: 0.02,
      format: (v) => `${Math.round(v * 100)}%`,
    },
    {
      key: 'headWidth',
      label: 'Head Width',
      min: 0.8,
      max: 1.25,
      step: 0.02,
      format: (v) => `${Math.round(v * 100)}%`,
    },
    {
      key: 'jawWidth',
      label: 'Jawline Width',
      min: 0.75,
      max: 1.3,
      step: 0.02,
      format: (v) => `${Math.round(v * 100)}%`,
    },
  ];

  return (
    <div className="md:col-span-2 p-4 sm:p-5 rounded-2xl border-2 border-[#0D0D12]/25 dark:border-white/25 bg-zinc-50 dark:bg-[#0C0A12]/80 space-y-4">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
        <div className="flex items-center gap-2.5">
          <div className="w-8 h-8 rounded-lg bg-[#99FF00] text-[#0D0D12] border-2 border-[#0D0D12] flex items-center justify-center shrink-0">
            <Ruler className="w-4 h-4" />
          </div>
          <div>
            <label className="text-xs font-bold uppercase tracking-wider block">
              Full Anatomy &amp; Metric Sizing Studio (120–200 cm)
            </label>
            <p className="text-[11px] opacity-65 font-mono tabular-nums">
              {currentHeightCm} cm · {effective.weightKg} kg · B/W/H {effective.bustCm}/{effective.waistCm}/{effective.hipCm} cm
            </p>
          </div>
        </div>

        <button
          type="button"
          onClick={handleResetToPreset}
          className="px-3 py-1.5 rounded-lg border-2 border-[#0D0D12] bg-white dark:bg-[#161220] hover:bg-[#2652FF] hover:text-white transition-colors font-bebas text-lg flex items-center gap-1.5 whitespace-nowrap self-start sm:self-center"
        >
          <RotateCcw className="w-3.5 h-3.5" />
          <span>Reset / Sync Preset</span>
        </button>
      </div>

      {/* Height 120 - 200 cm Slider + Stepper + Number Input + Quick Cm Buttons */}
      <div className="p-3.5 rounded-xl border-2 border-[#0D0D12]/20 dark:border-white/20 bg-white dark:bg-[#161220] space-y-3">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <span className="text-xs font-bold uppercase tracking-wider">
            Height ({MIN_HEIGHT_CM}–{MAX_HEIGHT_CM} cm · Metric)
          </span>
          <div className="flex items-center gap-1.5">
            <button
              type="button"
              onClick={() => updateBodyField('heightCm', currentHeightCm - 1)}
              aria-label="Decrease height by 1 cm"
              className="w-7 h-7 rounded-lg border-2 border-[#0D0D12]/30 dark:border-white/30 bg-zinc-100 dark:bg-[#0C0A12] hover:bg-[#99FF00] hover:text-[#0D0D12] font-mono font-bold text-sm flex items-center justify-center"
            >
              -
            </button>
            <input
              type="number"
              min={MIN_HEIGHT_CM}
              max={MAX_HEIGHT_CM}
              value={currentHeightCm}
              onChange={(e) => {
                const raw = parseInt(e.target.value, 10);
                if (!Number.isNaN(raw)) {
                  const next = { ...effective, heightCm: clampHeightCm(raw) };
                  onChangeMetric(formatHeightCmLabel(next.heightCm), next.heightCm, next);
                }
              }}
              className="w-18 px-2 py-1 rounded-lg border-2 border-[#0D0D12]/30 dark:border-white/30 bg-zinc-50 dark:bg-[#0C0A12] font-mono text-sm font-bold text-right tabular-nums outline-none focus:border-[#FF00FF]"
            />
            <button
              type="button"
              onClick={() => updateBodyField('heightCm', currentHeightCm + 1)}
              aria-label="Increase height by 1 cm"
              className="w-7 h-7 rounded-lg border-2 border-[#0D0D12]/30 dark:border-white/30 bg-zinc-100 dark:bg-[#0C0A12] hover:bg-[#99FF00] hover:text-[#0D0D12] font-mono font-bold text-sm flex items-center justify-center"
            >
              +
            </button>
            <span className="font-mono text-xs font-bold opacity-75 ml-1 tabular-nums">
              cm ({(currentHeightCm / 100).toFixed(2)} m)
            </span>
          </div>
        </div>

        <input
          type="range"
          min={MIN_HEIGHT_CM}
          max={MAX_HEIGHT_CM}
          step={1}
          value={currentHeightCm}
          onChange={(e) => updateBodyField('heightCm', parseInt(e.target.value, 10))}
          className="w-full h-3 bg-zinc-200 dark:bg-zinc-700 rounded-full appearance-none cursor-pointer accent-[#FF00FF]"
        />

        <div className="flex flex-wrap gap-1.5">
          {HEIGHT_PRESET_CM.map((cm) => (
            <button
              key={cm}
              type="button"
              onClick={() => updateBodyField('heightCm', cm)}
              className={`px-2.5 py-1 rounded-lg text-[11px] font-mono font-bold border transition-colors tabular-nums ${
                currentHeightCm === cm
                  ? 'bg-[#FF00FF] text-[#0D0D12] border-[#0D0D12]'
                  : 'bg-zinc-100 dark:bg-[#0C0A12] border-[#0D0D12]/20 dark:border-white/20 hover:border-[#2652FF]'
              }`}
            >
              {cm} cm
            </button>
          ))}
        </div>
      </div>

      {/* Sub-Tabs: Body Sizing vs Facial Fine-Tuning */}
      <div className="flex items-center gap-2 p-1 rounded-xl bg-zinc-200/70 dark:bg-[#161220] border border-[#0D0D12]/15 dark:border-white/15">
        <button
          type="button"
          onClick={() => setSubTab('body')}
          className={`flex-1 py-2 px-3 rounded-lg font-bebas text-lg flex items-center justify-center gap-1.5 transition-colors whitespace-nowrap ${
            subTab === 'body'
              ? 'bg-[#99FF00] text-[#0D0D12]'
              : 'opacity-75 hover:opacity-100'
          }`}
        >
          <Ruler className="w-4 h-4" />
          <span>Body: Bust, Waist, Hip, Shoulders &amp; Limbs</span>
        </button>
        <button
          type="button"
          onClick={() => setSubTab('face')}
          className={`flex-1 py-2 px-3 rounded-lg font-bebas text-lg flex items-center justify-center gap-1.5 transition-colors whitespace-nowrap ${
            subTab === 'face'
              ? 'bg-[#FF00FF] text-[#0D0D12]'
              : 'opacity-75 hover:opacity-100'
          }`}
        >
          <Sliders className="w-4 h-4" />
          <span>Face: Eyes, Nose, Lips, Ears, Jaw &amp; Head</span>
        </button>
      </div>

      {subTab === 'body' ? (
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
          {bodyMetricSliders.map((item) => {
            const val = effective[item.key];
            const display = item.format ? item.format(val) : `${val} ${item.unit}`;
            return (
              <div
                key={item.key}
                className="p-3 rounded-xl border border-[#0D0D12]/20 dark:border-white/20 bg-white dark:bg-[#161220] space-y-2"
              >
                <div className="flex items-center justify-between text-xs font-bold">
                  <span className="uppercase tracking-wider">{item.label}</span>
                  <span className="font-mono tabular-nums text-[#2652FF] dark:text-[#5278FF]">{display}</span>
                </div>
                <input
                  type="range"
                  min={item.min}
                  max={item.max}
                  step={item.step}
                  value={val}
                  onChange={(e) => updateBodyField(item.key, parseFloat(e.target.value))}
                  className="w-full h-2.5 bg-zinc-200 dark:bg-zinc-700 rounded-full appearance-none cursor-pointer accent-[#2652FF]"
                />
              </div>
            );
          })}
        </div>
      ) : (
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
          {faceSliders.map((item) => {
            const val = effectiveFace[item.key];
            return (
              <div
                key={item.key}
                className="p-3 rounded-xl border border-[#0D0D12]/20 dark:border-white/20 bg-white dark:bg-[#161220] space-y-2"
              >
                <div className="flex items-center justify-between text-xs font-bold">
                  <span className="uppercase tracking-wider">{item.label}</span>
                  <span className="font-mono tabular-nums text-[#C800C8] dark:text-[#FF4DFF]">
                    {item.format(val)}
                  </span>
                </div>
                <input
                  type="range"
                  min={item.min}
                  max={item.max}
                  step={item.step}
                  value={val}
                  onChange={(e) => updateFaceField(item.key, parseFloat(e.target.value))}
                  className="w-full h-2.5 bg-zinc-200 dark:bg-zinc-700 rounded-full appearance-none cursor-pointer accent-[#FF00FF]"
                />
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
};
