import {
  CharacterAppearance,
  EyelidType,
  FacialFeatureAdjustments,
  MetricBodyMeasurements,
} from '../types';

export const MIN_HEIGHT_CM = 120;
export const MAX_HEIGHT_CM = 200;
export const MIN_HAIR_LENGTH_CM = 0;
export const MAX_HAIR_LENGTH_CM = 120;

export const DEFAULT_FACIAL_ADJUSTMENTS: FacialFeatureAdjustments = {
  headWidth: 1.0,
  jawWidth: 1.0,
  eyeSize: 1.0,
  eyeSpacing: 1.0,
  eyeTilt: 0,
  earSize: 1.0,
  noseWidth: 1.0,
  noseLength: 1.0,
  lipFullness: 1.0,
  lipWidth: 1.0,
  browThickness: 1.0,
};

export function clamp(val: number, min: number, max: number): number {
  return Math.max(min, Math.min(max, val));
}

export function clampHeightCm(val: number): number {
  if (!Number.isFinite(val)) return 170;
  return Math.round(clamp(val, MIN_HEIGHT_CM, MAX_HEIGHT_CM));
}

export function parseHeightCm(heightStr?: string, explicitCm?: number): number {
  if (typeof explicitCm === 'number' && Number.isFinite(explicitCm)) {
    return clampHeightCm(explicitCm);
  }
  const s = (heightStr || '').trim();
  const cmMatch = s.match(/(\d{3})\s*cm/i);
  if (cmMatch) {
    return clampHeightCm(parseInt(cmMatch[1], 10));
  }
  if (s.includes("4'8")) return 142;
  if (s.includes("5'0")) return 152;
  if (s.includes("5'4")) return 163;
  if (s.includes("5'8")) return 173;
  if (s.includes("6'0")) return 183;
  if (s.includes("6'2")) return 188;
  if (s.includes("6'10")) return 200;
  return 170;
}

export function formatHeightCmLabel(cm: number): string {
  const safe = clampHeightCm(cm);
  return `${safe} cm`;
}

export function deriveMetricSizing(
  bodySize?: string,
  bodyShape?: string,
  bodyType?: string,
  heightCmInput?: number
): MetricBodyMeasurements {
  const heightCm = clampHeightCm(heightCmInput ?? 170);
  const sz = bodySize || 'Medium / M';
  const sh = bodyShape || 'Hourglass';
  const bt = bodyType || 'Balanced Hybrid';

  // Size multiplier across XXS -> 4XL
  let sizeFactor = 1.0;
  if (sz.includes('XXS')) sizeFactor = 0.74;
  else if (sz.includes('XS')) sizeFactor = 0.83;
  else if (sz.includes('Slim') || sz.includes('/ S')) sizeFactor = 0.91;
  else if (sz.includes('Medium') || sz.includes('/ M')) sizeFactor = 1.0;
  else if (sz.includes('Curvy') || sz.includes('/ L')) sizeFactor = 1.11;
  else if (sz.includes('Plus Size') || sz.endsWith('/ XL')) sizeFactor = 1.22;
  else if (sz.includes('XXL') || sz.includes('Broad /')) sizeFactor = 1.33;
  else if (sz.includes('3XL')) sizeFactor = 1.44;
  else if (sz.includes('4XL')) sizeFactor = 1.56;

  // Base measurements around M (170cm)
  let shoulderCm = 42;
  let bustCm = 90;
  let waistCm = 74;
  let hipCm = 96;

  if (sh.includes('Inverted') || sh.includes('V-Taper')) {
    shoulderCm = 49;
    bustCm = 104;
    waistCm = 76;
    hipCm = 93;
  } else if (sh.includes('Top Hourglass')) {
    shoulderCm = 45;
    bustCm = 102;
    waistCm = 67;
    hipCm = 99;
  } else if (sh.includes('Hourglass')) {
    shoulderCm = 42;
    bustCm = 96;
    waistCm = 67;
    hipCm = 100;
  } else if (sh.includes('Spoon')) {
    shoulderCm = 39;
    bustCm = 88;
    waistCm = 71;
    hipCm = 108;
  } else if (sh.includes('Pear')) {
    shoulderCm = 38;
    bustCm = 86;
    waistCm = 73;
    hipCm = 105;
  } else if (sh.includes('Rectangle')) {
    shoulderCm = 42;
    bustCm = 90;
    waistCm = 80;
    hipCm = 95;
  } else if (sh.includes('Oval')) {
    shoulderCm = 44;
    bustCm = 104;
    waistCm = 96;
    hipCm = 104;
  } else if (sh.includes('Round') || sh.includes('Apple')) {
    shoulderCm = 43;
    bustCm = 102;
    waistCm = 94;
    hipCm = 101;
  } else if (sh.includes('Diamond')) {
    shoulderCm = 40;
    bustCm = 94;
    waistCm = 91;
    hipCm = 103;
  }

  // Body type refinements
  let massMod = 1.0;
  let armScale = 1.0;
  let legScale = 1.0;
  let neckWidth = 1.0;
  if (bt.includes('Ectomorph') || bt.includes('Slender') || bt.includes('Tall & Lanky')) {
    sizeFactor *= 0.91;
    massMod = 0.88;
    armScale = 0.88;
    legScale = 0.9;
    neckWidth = 0.9;
  } else if (bt.includes('Petite / Compact')) {
    sizeFactor *= 0.9;
    massMod = 0.92;
    armScale = 0.9;
    legScale = 0.92;
    neckWidth = 0.92;
  } else if (bt.includes('Muscular') || bt.includes('Bodybuilder')) {
    shoulderCm += 6;
    bustCm += 10;
    massMod = 1.18;
    armScale = 1.24;
    legScale = 1.2;
    neckWidth = 1.22;
  } else if (bt.includes('Broad-Shouldered') || bt.includes('Swimmer')) {
    shoulderCm += 5;
    bustCm += 6;
    massMod = 1.08;
    armScale = 1.12;
    legScale = 1.08;
    neckWidth = 1.1;
  } else if (bt.includes('Mesomorph')) {
    shoulderCm += 2.5;
    bustCm += 4;
    massMod = 1.06;
    armScale = 1.1;
    legScale = 1.08;
  } else if (bt.includes('Curvy / Voluptuous')) {
    bustCm += 7;
    hipCm += 6;
    waistCm -= 2;
    massMod = 1.08;
    legScale = 1.12;
  } else if (
    bt.includes('Endomorph') ||
    bt.includes('Stocky') ||
    bt.includes('Lush')
  ) {
    sizeFactor *= 1.07;
    bustCm += 8;
    waistCm += 8;
    hipCm += 6;
    massMod = 1.16;
    armScale = 1.18;
    legScale = 1.18;
    neckWidth = 1.14;
  }

  const heightScaleRatio = heightCm / 170;
  const finalShoulder = Math.round(
    clamp(shoulderCm * (0.75 + sizeFactor * 0.25) * (0.85 + heightScaleRatio * 0.15), 32, 64)
  );
  const finalBust = Math.round(clamp(bustCm * (0.35 + sizeFactor * 0.65), 70, 140));
  const finalWaist = Math.round(clamp(waistCm * sizeFactor, 52, 145));
  const finalHip = Math.round(clamp(hipCm * (0.3 + sizeFactor * 0.7), 70, 155));

  const baseWeightAt170 = 64;
  const weightKg = Math.round(
    clamp(
      baseWeightAt170 * Math.pow(heightScaleRatio, 1.8) * Math.pow(sizeFactor, 1.35) * massMod,
      30,
      180
    )
  );

  return {
    heightCm,
    weightKg,
    shoulderCm: finalShoulder,
    bustCm: finalBust,
    waistCm: finalWaist,
    hipCm: finalHip,
    armScale: Number(clamp(armScale, 0.7, 1.5).toFixed(2)),
    legScale: Number(clamp(legScale, 0.7, 1.5).toFixed(2)),
    neckWidth: Number(clamp(neckWidth, 0.7, 1.45).toFixed(2)),
  };
}

export function resolveEffectiveMetricSizing(
  appearance: Partial<CharacterAppearance>
): Required<MetricBodyMeasurements> {
  const heightCm = parseHeightCm(
    appearance.height,
    appearance.metricSizing?.heightCm ?? appearance.heightCm
  );
  const derived = deriveMetricSizing(
    appearance.bodySize,
    appearance.bodyShape,
    appearance.bodyType,
    heightCm
  );
  if (appearance.metricSizing) {
    return {
      heightCm,
      weightKg: Math.round(clamp(appearance.metricSizing.weightKg || derived.weightKg, 30, 180)),
      shoulderCm: Math.round(clamp(appearance.metricSizing.shoulderCm || derived.shoulderCm, 32, 64)),
      bustCm: Math.round(clamp(appearance.metricSizing.bustCm ?? derived.bustCm ?? 92, 70, 140)),
      waistCm: Math.round(clamp(appearance.metricSizing.waistCm || derived.waistCm, 52, 145)),
      hipCm: Math.round(clamp(appearance.metricSizing.hipCm || derived.hipCm, 70, 155)),
      armScale: clamp(appearance.metricSizing.armScale ?? derived.armScale ?? 1.0, 0.7, 1.5),
      legScale: clamp(appearance.metricSizing.legScale ?? derived.legScale ?? 1.0, 0.7, 1.5),
      neckWidth: clamp(appearance.metricSizing.neckWidth ?? derived.neckWidth ?? 1.0, 0.7, 1.45),
    };
  }
  return {
    ...derived,
    bustCm: derived.bustCm ?? 92,
    armScale: derived.armScale ?? 1.0,
    legScale: derived.legScale ?? 1.0,
    neckWidth: derived.neckWidth ?? 1.0,
  };
}

export function resolveEffectiveFacialAdjustments(
  appearance: Partial<CharacterAppearance>
): FacialFeatureAdjustments {
  const f = appearance.facialAdjustments;
  return {
    headWidth: clamp(f?.headWidth ?? DEFAULT_FACIAL_ADJUSTMENTS.headWidth, 0.8, 1.25),
    jawWidth: clamp(f?.jawWidth ?? DEFAULT_FACIAL_ADJUSTMENTS.jawWidth, 0.75, 1.3),
    eyeSize: clamp(f?.eyeSize ?? DEFAULT_FACIAL_ADJUSTMENTS.eyeSize, 0.65, 1.45),
    eyeSpacing: clamp(f?.eyeSpacing ?? DEFAULT_FACIAL_ADJUSTMENTS.eyeSpacing, 0.7, 1.35),
    eyeTilt: clamp(f?.eyeTilt ?? DEFAULT_FACIAL_ADJUSTMENTS.eyeTilt, -15, 15),
    earSize: clamp(f?.earSize ?? DEFAULT_FACIAL_ADJUSTMENTS.earSize, 0.6, 1.55),
    noseWidth: clamp(f?.noseWidth ?? DEFAULT_FACIAL_ADJUSTMENTS.noseWidth, 0.65, 1.5),
    noseLength: clamp(f?.noseLength ?? DEFAULT_FACIAL_ADJUSTMENTS.noseLength, 0.65, 1.5),
    lipFullness: clamp(f?.lipFullness ?? DEFAULT_FACIAL_ADJUSTMENTS.lipFullness, 0.6, 1.6),
    lipWidth: clamp(f?.lipWidth ?? DEFAULT_FACIAL_ADJUSTMENTS.lipWidth, 0.7, 1.4),
    browThickness: clamp(f?.browThickness ?? DEFAULT_FACIAL_ADJUSTMENTS.browThickness, 0.6, 1.6),
  };
}

export function clampHairLengthCm(val: number): number {
  if (!Number.isFinite(val)) return 30;
  return Math.round(clamp(val, MIN_HAIR_LENGTH_CM, MAX_HAIR_LENGTH_CM));
}

export function getDefaultHairLengthCm(hairStyle?: string): number {
  const hs = (hairStyle || '').toLowerCase();
  if (hs.includes('bald')) return 0;
  if (hs.includes('buzz') || hs.includes('crew cut') || hs.includes('single strand')) return 2;
  if (hs.includes('low taper') || hs.includes('comb over') || hs.includes('undercut') || hs.includes('quiff') || hs.includes('pixie')) return 8;
  if (hs.includes('high-top') || hs.includes('drop fade') || hs.includes('cornrows') || hs.includes('bantu')) return 10;
  if (hs.includes('pompadour') || hs.includes('roll') || hs.includes('mohawk') || hs.includes('faux hawk') || hs.includes('liberty spikes') || hs.includes('dexter') || hs.includes('ben 10') || hs.includes('buttercup') || hs.includes('two-block')) return 14;
  if (hs.includes('french bob') || hs.includes('spiky') || hs.includes('chop') || hs.includes('hood') || hs.includes('floppy')) return 20;
  if (hs.includes('wavy lob') || hs.includes('wolf cut') || hs.includes('curtain bangs') || hs.includes('mullet') || hs.includes('afro') || hs.includes('space buns') || hs.includes('topknot') || hs.includes('chignon') || hs.includes('halo')) return 26;
  if (hs.includes('pigtails') || hs.includes('bubbles') || hs.includes('dee dee') || hs.includes('shoulder-length') || hs.includes('turban') || hs.includes('raven') || hs.includes('number 3')) return 36;
  if (hs.includes('voluminous curls') || hs.includes('ponytail') || hs.includes('pomp-tail') || hs.includes('big bow') || hs.includes('hijab') || hs.includes('beach waves') || hs.includes('twists')) return 48;
  if (hs.includes('box braids') || hs.includes('long flowing') || hs.includes('hime') || hs.includes('starfire')) return 65;
  return 30;
}

export function resolveEffectiveHairLengthCm(appearance: Partial<CharacterAppearance>): number {
  if (typeof appearance.hairLengthCm === 'number' && Number.isFinite(appearance.hairLengthCm)) {
    return clampHairLengthCm(appearance.hairLengthCm);
  }
  return getDefaultHairLengthCm(appearance.hairStyle);
}

export function resolveEffectiveEyelidType(appearance: Partial<CharacterAppearance>): EyelidType {
  if (appearance.eyelidType === 'Single Eyelid' || appearance.eyelidType === 'Double Eyelid') {
    return appearance.eyelidType;
  }
  return appearance.eyeShape?.includes('Monolid') ? 'Single Eyelid' : 'Double Eyelid';
}


