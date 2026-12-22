import { RaceMixEntry } from '../types';
import { lookupPhenotype519 } from './phenotypes519';

export interface PhenotypeBaseline {
  skinHex: string;
  hairHex: string;
  eyeHex: string;
  almondWeight: number;    // 0..1
  lipWeight: number;       // 0..1
  broadFaceWeight: number; // 0..1
}

export const PHENOTYPE_BASELINES: Record<string, PhenotypeBaseline> = {
  // Africa (humanphenotypes.net)
  Congolid: { skinHex: '#4E2E1E', hairHex: '#121010', eyeHex: '#2E1B12', almondWeight: 0.1, lipWeight: 0.95, broadFaceWeight: 0.35 },
  Sudanid: { skinHex: '#3E2216', hairHex: '#101012', eyeHex: '#24150E', almondWeight: 0.1, lipWeight: 0.95, broadFaceWeight: 0.25 },
  Nilotid: { skinHex: '#321B11', hairHex: '#0D0D12', eyeHex: '#1F120C', almondWeight: 0.15, lipWeight: 0.85, broadFaceWeight: 0.1 },
  Bantuid: { skinHex: '#5A3623', hairHex: '#141212', eyeHex: '#311D13', almondWeight: 0.15, lipWeight: 0.9, broadFaceWeight: 0.25 },
  Ethiopid: { skinHex: '#7A4C32', hairHex: '#181414', eyeHex: '#382216', almondWeight: 0.2, lipWeight: 0.7, broadFaceWeight: 0.1 },
  Bambutid: { skinHex: '#6F442C', hairHex: '#151212', eyeHex: '#2F1C12', almondWeight: 0.15, lipWeight: 0.9, broadFaceWeight: 0.45 },
  Khoid: { skinHex: '#B68658', hairHex: '#1B1715', eyeHex: '#452B1B', almondWeight: 0.7, lipWeight: 0.75, broadFaceWeight: 0.5 },
  Sanid: { skinHex: '#C29262', hairHex: '#1D1815', eyeHex: '#3E2719', almondWeight: 0.85, lipWeight: 0.75, broadFaceWeight: 0.55 },

  // Europe (humanphenotypes.net)
  Nordid: { skinHex: '#FADBC4', hairHex: '#F3C952', eyeHex: '#4D94FF', almondWeight: 0.05, lipWeight: 0.15, broadFaceWeight: 0.1 },
  Mediterranid: { skinHex: '#E5BC9A', hairHex: '#2A1D17', eyeHex: '#4E3422', almondWeight: 0.15, lipWeight: 0.3, broadFaceWeight: 0.15 },
  Alpinid: { skinHex: '#F4CEB3', hairHex: '#5C3C24', eyeHex: '#637A4B', almondWeight: 0.1, lipWeight: 0.25, broadFaceWeight: 0.75 },
  Dinarid: { skinHex: '#EBC2A1', hairHex: '#34231A', eyeHex: '#4A3624', almondWeight: 0.1, lipWeight: 0.25, broadFaceWeight: 0.2 },
  EastEuropid: { skinHex: '#FBE4D5', hairHex: '#C99B58', eyeHex: '#75AADB', almondWeight: 0.25, lipWeight: 0.25, broadFaceWeight: 0.65 },
  Lappid: { skinHex: '#ECC8AF', hairHex: '#463226', eyeHex: '#5A6D7E', almondWeight: 0.65, lipWeight: 0.3, broadFaceWeight: 0.8 },

  // Asia & Middle East (humanphenotypes.net)
  Orientalid: { skinHex: '#DFB08A', hairHex: '#1E1614', eyeHex: '#3A2316', almondWeight: 0.2, lipWeight: 0.4, broadFaceWeight: 0.15 },
  Armenoid: { skinHex: '#E2B48E', hairHex: '#1C1513', eyeHex: '#382215', almondWeight: 0.15, lipWeight: 0.35, broadFaceWeight: 0.35 },
  Turanid: { skinHex: '#E6BD94', hairHex: '#231A16', eyeHex: '#472E1C', almondWeight: 0.75, lipWeight: 0.35, broadFaceWeight: 0.65 },
  Indid: { skinHex: '#AE764D', hairHex: '#161313', eyeHex: '#331E13', almondWeight: 0.25, lipWeight: 0.45, broadFaceWeight: 0.15 },
  IndoMelanid: { skinHex: '#683E26', hairHex: '#131112', eyeHex: '#29170E', almondWeight: 0.2, lipWeight: 0.75, broadFaceWeight: 0.3 },
  Veddid: { skinHex: '#7B4A2E', hairHex: '#181414', eyeHex: '#2E1B11', almondWeight: 0.25, lipWeight: 0.65, broadFaceWeight: 0.45 },
  Sinid: { skinHex: '#F3D0B1', hairHex: '#141418', eyeHex: '#2A1B14', almondWeight: 0.95, lipWeight: 0.35, broadFaceWeight: 0.45 },
  SouthMongolid: { skinHex: '#D8A67D', hairHex: '#151417', eyeHex: '#2D1D14', almondWeight: 0.9, lipWeight: 0.5, broadFaceWeight: 0.65 },
  Tungid: { skinHex: '#E4B88E', hairHex: '#161518', eyeHex: '#2E1E14', almondWeight: 0.95, lipWeight: 0.35, broadFaceWeight: 0.9 },
  Sibirid: { skinHex: '#E6BE98', hairHex: '#1B1717', eyeHex: '#352318', almondWeight: 0.9, lipWeight: 0.35, broadFaceWeight: 0.75 },
  Ainuid: { skinHex: '#E7BF9D', hairHex: '#261C18', eyeHex: '#3E2A1D', almondWeight: 0.4, lipWeight: 0.4, broadFaceWeight: 0.5 },
  Negritid: { skinHex: '#5E3824', hairHex: '#121012', eyeHex: '#28170F', almondWeight: 0.45, lipWeight: 0.8, broadFaceWeight: 0.55 },

  // Oceania (humanphenotypes.net)
  Polynesid: { skinHex: '#C58A5E', hairHex: '#191413', eyeHex: '#372317', almondWeight: 0.4, lipWeight: 0.7, broadFaceWeight: 0.55 },
  Melanesid: { skinHex: '#5B3522', hairHex: '#141111', eyeHex: '#2A1810', almondWeight: 0.2, lipWeight: 0.85, broadFaceWeight: 0.5 },
  Australid: { skinHex: '#6B3F28', hairHex: '#1C1614', eyeHex: '#301C12', almondWeight: 0.2, lipWeight: 0.8, broadFaceWeight: 0.5 },

  // The Americas (humanphenotypes.net)
  Silvid: { skinHex: '#C88D64', hairHex: '#161313', eyeHex: '#321E14', almondWeight: 0.65, lipWeight: 0.45, broadFaceWeight: 0.45 },
  Pacifid: { skinHex: '#CEA076', hairHex: '#171414', eyeHex: '#342015', almondWeight: 0.7, lipWeight: 0.45, broadFaceWeight: 0.7 },
  Centralid: { skinHex: '#BF8459', hairHex: '#171313', eyeHex: '#352014', almondWeight: 0.7, lipWeight: 0.55, broadFaceWeight: 0.55 },
  Margid: { skinHex: '#B67B51', hairHex: '#181414', eyeHex: '#321E13', almondWeight: 0.65, lipWeight: 0.5, broadFaceWeight: 0.45 },
  Eskimid: { skinHex: '#DFB38A', hairHex: '#161416', eyeHex: '#332016', almondWeight: 0.95, lipWeight: 0.4, broadFaceWeight: 0.8 },
  Andid: { skinHex: '#BD8256', hairHex: '#151314', eyeHex: '#2F1C12', almondWeight: 0.75, lipWeight: 0.5, broadFaceWeight: 0.65 },
  Amazonid: { skinHex: '#BE845A', hairHex: '#161313', eyeHex: '#331F14', almondWeight: 0.7, lipWeight: 0.6, broadFaceWeight: 0.6 },
  Lagid: { skinHex: '#B0744B', hairHex: '#171313', eyeHex: '#311D12', almondWeight: 0.6, lipWeight: 0.6, broadFaceWeight: 0.5 },
  Patagonid: { skinHex: '#C18B62', hairHex: '#181414', eyeHex: '#331F14', almondWeight: 0.65, lipWeight: 0.5, broadFaceWeight: 0.7 },

  // Admixed & Cosmic
  'Multiracial / Blended Phenotype': { skinHex: '#C68C60', hairHex: '#2A1D17', eyeHex: '#593A23', almondWeight: 0.45, lipWeight: 0.55, broadFaceWeight: 0.45 },
  'Cartoon / Cosmic Heritage': { skinHex: '#FFD2B2', hairHex: '#FF1E8A', eyeHex: '#00B8FF', almondWeight: 0.3, lipWeight: 0.4, broadFaceWeight: 0.35 },
};

const DEFAULT_BASELINE: PhenotypeBaseline = PHENOTYPE_BASELINES['Multiracial / Blended Phenotype'];

function hexToRgb(hex: string): [number, number, number] {
  const clean = hex.replace('#', '');
  const num = parseInt(clean, 16);
  if (Number.isNaN(num)) return [200, 150, 110];
  return [(num >> 16) & 255, (num >> 8) & 255, num & 255];
}

function rgbToHex(r: number, g: number, b: number): string {
  const clamp = (n: number) => Math.max(0, Math.min(255, Math.round(n)));
  return (
    '#' +
    [clamp(r), clamp(g), clamp(b)]
      .map((x) => x.toString(16).padStart(2, '0'))
      .join('')
      .toUpperCase()
  );
}

export function getPhenotypeBaseline(phenotype: string): PhenotypeBaseline {
  const exact519 = lookupPhenotype519(phenotype);
  if (exact519) {
    return {
      skinHex: exact519.skinHex,
      hairHex: exact519.hairHex,
      eyeHex: exact519.eyeHex,
      almondWeight: exact519.almondWeight,
      lipWeight: exact519.lipWeight,
      broadFaceWeight: exact519.broadFaceWeight,
    };
  }
  if (PHENOTYPE_BASELINES[phenotype]) return PHENOTYPE_BASELINES[phenotype];
  const matchedKey = Object.keys(PHENOTYPE_BASELINES).find((k) =>
    phenotype.toLowerCase().includes(k.toLowerCase())
  );
  return matchedKey ? PHENOTYPE_BASELINES[matchedKey] : DEFAULT_BASELINE;
}

/**
 * Normalizes a list of racial mix entries so percentages are integer > 0 and sum to exactly 100.
 */
export function normalizeRaceMix(entries: RaceMixEntry[]): RaceMixEntry[] {
  const valid = entries
    .filter((e) => e.phenotype && e.phenotype.trim().length > 0)
    .map((e) => ({
      phenotype: e.phenotype.trim(),
      percentage: Math.max(1, Number(e.percentage) || 1),
    }));

  if (valid.length === 0) {
    return [
      { phenotype: 'Congolid', percentage: 50 },
      { phenotype: 'Sinid', percentage: 50 },
    ];
  }

  const total = valid.reduce((sum, e) => sum + e.percentage, 0);
  if (total <= 0) {
    const even = Math.floor(100 / valid.length);
    return valid.map((e, i) => ({
      phenotype: e.phenotype,
      percentage: i === 0 ? 100 - even * (valid.length - 1) : even,
    }));
  }

  const scaled = valid.map((e) => ({
    phenotype: e.phenotype,
    raw: (e.percentage / total) * 100,
    percentage: Math.max(1, Math.floor((e.percentage / total) * 100)),
  }));

  let diff = 100 - scaled.reduce((s, e) => s + e.percentage, 0);
  // Distribute remainder by largest fractional parts (or subtract from largest if negative)
  const order = scaled
    .map((item, idx) => ({ idx, frac: item.raw - item.percentage, pct: item.percentage }))
    .sort((a, b) => (diff >= 0 ? b.frac - a.frac : b.pct - a.pct));

  let cursor = 0;
  while (diff !== 0 && order.length > 0) {
    const targetIdx = order[cursor % order.length].idx;
    if (diff > 0) {
      scaled[targetIdx].percentage += 1;
      diff -= 1;
    } else if (scaled[targetIdx].percentage > 1) {
      scaled[targetIdx].percentage -= 1;
      diff += 1;
    }
    cursor += 1;
    if (cursor > 400) break;
  }

  return scaled.map(({ phenotype, percentage }) => ({ phenotype, percentage }));
}

export function formatRaceMixLabel(entries: RaceMixEntry[]): string {
  if (!entries || entries.length === 0) return 'Multiracial / Blended Phenotype';
  if (entries.length === 1) return entries[0].phenotype;
  const normalized = normalizeRaceMix(entries);
  return `Mixed: ${normalized.map((e) => `${e.phenotype} (${e.percentage}%)`).join(' + ')}`;
}

export interface BlendedPhenotypeResult {
  skinHex: string;
  hairHex: string;
  eyeHex: string;
  almondWeight: number;
  lipWeight: number;
  broadFaceWeight: number;
}

export function computeRaceBlend(
  raceMix?: RaceMixEntry[],
  fallbackRaceEthnicity?: string
): BlendedPhenotypeResult {
  const effectiveMix: RaceMixEntry[] =
    raceMix && raceMix.length > 0
      ? normalizeRaceMix(raceMix)
      : [{ phenotype: fallbackRaceEthnicity || 'Multiracial / Blended Phenotype', percentage: 100 }];

  let rSkin = 0;
  let gSkin = 0;
  let bSkin = 0;
  let rHair = 0;
  let gHair = 0;
  let bHair = 0;
  let rEye = 0;
  let gEye = 0;
  let bEye = 0;
  let almondWeight = 0;
  let lipWeight = 0;
  let broadFaceWeight = 0;

  for (const entry of effectiveMix) {
    const w = entry.percentage / 100;
    const base = getPhenotypeBaseline(entry.phenotype);
    const [sr, sg, sb] = hexToRgb(base.skinHex);
    const [hr, hg, hb] = hexToRgb(base.hairHex);
    const [er, eg, eb] = hexToRgb(base.eyeHex);

    rSkin += sr * w;
    gSkin += sg * w;
    bSkin += sb * w;
    rHair += hr * w;
    gHair += hg * w;
    bHair += hb * w;
    rEye += er * w;
    gEye += eg * w;
    bEye += eb * w;
    almondWeight += base.almondWeight * w;
    lipWeight += base.lipWeight * w;
    broadFaceWeight += base.broadFaceWeight * w;
  }

  return {
    skinHex: rgbToHex(rSkin, gSkin, bSkin),
    hairHex: rgbToHex(rHair, gHair, bHair),
    eyeHex: rgbToHex(rEye, gEye, bEye),
    almondWeight,
    lipWeight,
    broadFaceWeight,
  };
}
