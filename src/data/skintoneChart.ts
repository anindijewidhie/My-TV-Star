export const SKIN_UNDERTONES = [
  'Warm',
  'Neutral Warm',
  'Neutral',
  'Neutral Cool',
  'Cool',
  'Cool Olive',
  'Neutral Olive',
  'Warm Olive',
] as const;

export type SkinUndertone = (typeof SKIN_UNDERTONES)[number];

export interface SkintoneChartLevel {
  code: string;
  label: string;
  step: number;
}

export const SKINTONE_CHART_LEVELS: SkintoneChartLevel[] = [
  { code: '01 - 00', label: '01 - 00 (lightest skintone)', step: 0 },
  { code: '02 - 05', label: '02 - 05', step: 1 },
  { code: '03 - 10', label: '03 - 10', step: 2 },
  { code: '04 - 15', label: '04 - 15', step: 3 },
  { code: '05 - 20', label: '05 - 20', step: 4 },
  { code: '06 - 25', label: '06 - 25', step: 5 },
  { code: '07 - 30', label: '07 - 30', step: 6 },
  { code: '08 - 35', label: '08 - 35', step: 7 },
  { code: '09 - 40', label: '09 - 40', step: 8 },
  { code: '10 - 45', label: '10 - 45', step: 9 },
  { code: '11 - 50', label: '11 - 50', step: 10 },
  { code: '12 - 55', label: '12 - 55', step: 11 },
  { code: '13 - 60', label: '13 - 60', step: 12 },
  { code: '14 - 65', label: '14 - 65', step: 13 },
  { code: '15 - 70', label: '15 - 70 (darkest skintone)', step: 14 },
];

const UNDERTONE_OFFSETS: Record<SkinUndertone, [number, number, number]> = {
  Warm: [12, 3, -15],
  'Neutral Warm': [7, 2, -8],
  Neutral: [3, 0, -2],
  'Neutral Cool': [4, -4, 4],
  Cool: [8, -8, 10],
  'Cool Olive': [-6, 5, 3],
  'Neutral Olive': [-3, 7, -6],
  'Warm Olive': [4, 7, -13],
};

function clampByte(n: number): number {
  return Math.max(0, Math.min(255, Math.round(n)));
}

function rgbToHex(r: number, g: number, b: number): string {
  return `#${clampByte(r).toString(16).padStart(2, '0')}${clampByte(g)
    .toString(16)
    .padStart(2, '0')}${clampByte(b).toString(16).padStart(2, '0')}`.toUpperCase();
}

function hexToRgbTuple(hex: string): [number, number, number] {
  const clean = hex.replace('#', '');
  if (clean.length !== 6) return [216, 179, 132];
  return [
    parseInt(clean.slice(0, 2), 16),
    parseInt(clean.slice(2, 4), 16),
    parseInt(clean.slice(4, 6), 16),
  ];
}

/**
 * Generates an accurate skin hex for any of the 15 Skintone Chart depths (01 - 00 to 15 - 70)
 * combined with any of the 8 undertones.
 */
export function getSkintoneChartHex(
  levelCode: string,
  undertone: SkinUndertone
): string {
  const found =
    SKINTONE_CHART_LEVELS.find((l) => l.code === levelCode) ||
    SKINTONE_CHART_LEVELS[4];
  const t = found.step / 14; // 0 (lightest 01-00) -> 1 (darkest 15-70)

  // Smooth neutral skin luminance ramp from alabaster (251, 236, 224) to deep ebony (48, 28, 20)
  const baseR = 251 - t * 203;
  const baseG = 236 - t * 208;
  const baseB = 224 - t * 204;

  // Chroma envelope: subtle at extreme lightest/darkest ends, stronger in mid-tones
  const chromaScale = 0.55 + Math.sin(t * Math.PI) * 0.75;
  const [dr, dg, db] = UNDERTONE_OFFSETS[undertone] || UNDERTONE_OFFSETS.Neutral;

  return rgbToHex(
    baseR + dr * chromaScale,
    baseG + dg * chromaScale,
    baseB + db * chromaScale
  );
}

export function findNearestChartEntry(hex: string): {
  code: string;
  undertone: SkinUndertone;
  hex: string;
} {
  const [r, g, b] = hexToRgbTuple(hex);
  let best = {
    code: SKINTONE_CHART_LEVELS[4].code,
    undertone: 'Neutral' as SkinUndertone,
    hex: getSkintoneChartHex(SKINTONE_CHART_LEVELS[4].code, 'Neutral'),
    dist: Infinity,
  };

  for (const level of SKINTONE_CHART_LEVELS) {
    for (const ut of SKIN_UNDERTONES) {
      const candidateHex = getSkintoneChartHex(level.code, ut);
      const [cr, cg, cb] = hexToRgbTuple(candidateHex);
      const dist = (r - cr) ** 2 + (g - cg) ** 2 + (b - cb) ** 2;
      if (dist < best.dist) {
        best = { code: level.code, undertone: ut, hex: candidateHex, dist };
      }
    }
  }

  return { code: best.code, undertone: best.undertone, hex: best.hex };
}
