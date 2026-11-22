export const HAIR_COLOR_MAP: Record<string, string> = {
  'Johnny Golden Blonde': '#FFD700',
  'Buttercup Midnight Black': '#141418',
  'Dark Espresso Brown': '#3B2314',
  'Warm Chestnut Brown': '#6D3D1E',
  'Honey Caramel': '#C68642',
  'Blossom Crimson Red': '#E60000',
  'Powerpuff Orange Flame': '#FF5500',
  'Copper Auburn': '#B5471D',
  'Bubbles Bright Lemon': '#FFF000',
  'Platinum Blonde': '#F5E8B8',
  'Dexter Fire Red': '#FF3300',
  'Raven Shadow Purple': '#4B0082',
  'Starfire Electric Orange': '#FF6600',
  'Electric Cyan': '#00E5FF',
  'Neon Hot Pink': '#FF007F',
  'Emerald Green': '#00E676',
  'Lavender Violet': '#B388FF',
  'Silver Fox': '#CFD8DC',
  'Pure Snow White': '#FFFFFF',
  'Sunset Amber': '#FF9900',
};

export const SKIN_TONE_MAP: Record<string, string> = {
  'Porcelain Alabaster': '#FFF0E6',
  'Porcelain Ivory': '#FFE4D6',
  'Townsville Peach': '#FFD2B2',
  'Fair Cool Rose': '#F7C9B6',
  'Warm Olive': '#D8B384',
  'Golden Olive': '#C69C4D',
  'Warm Almond': '#E0AC69',
  'Honey Bronze': '#D7995B',
  'Caramel Amber': '#B87A4B',
  'Rich Chestnut': '#965A38',
  'Warm Sienna': '#7D4728',
  'Deep Espresso': '#5C3A28',
  'Deep Ebony': '#3B2219',
  'Courage Pale Pink': '#FFC0CB',
  'Beast Boy Lime Green': '#76FF03',
  'Alien Magenta': '#E91E63',
  'Synthetic Chrome': '#80DEEA',
  'Ghostly Pale White': '#F0F8FF',
  'Cosmic Violet': '#B388FF',
};

export const OUTFIT_COLOR_MAP: Record<string, string> = {
  'Townsville Blossom Pink': '#FF1493',
  'Townsville Bubbles Blue': '#00BFFF',
  'Townsville Buttercup Green': '#32CD32',
  'Johnny Black & Blue': '#18181D',
  'Dexter Lab White & Violet': '#8A2BE2',
  'Omnitrix Neon Green & Black': '#00E640',
  'Samurai Pure White': '#F5F5F5',
  'Royal Gold': '#FFD700',
  'Cyber Teal': '#00E5FF',
  'Deep Crimson': '#B71C1C',
  'Midnight Black': '#141414',
  'Electric Yellow': '#FFEA00',
};

export const EYE_COLOR_MAP: Record<string, string> = {
  'Powerpuff Giant Pink Eyes': '#FF007F',
  'Powerpuff Giant Blue Eyes': '#00BFFF',
  'Powerpuff Giant Green Eyes': '#00E639',
  'Dark Brown': '#3E2723',
  'Warm Amber Gold': '#D97706',
  'Hazel Brown': '#795548',
  'Sapphire Blue': '#2979FF',
  'Ice Blue': '#7DD3FC',
  'Emerald Green': '#00E676',
  'Stormy Grey': '#64748B',
  'Obsidian Black': '#1A1A1A',
  'Johnny Black Shades Dots': '#181818',
  'Omnitrix Glowing Green': '#39FF14',
  'Electric Purple': '#D500F9',
  'Cyber Neon Red': '#FF1744',
};

export const UNIVERSAL_COLOR_SWATCHES: string[] = [
  '#FF0080', // Hot Magenta
  '#FF1493', // Blossom Pink
  '#FF3B30', // Crimson Red
  '#FF6B00', // Flame Orange
  '#FFD700', // Johnny Gold
  '#FFEA00', // Electric Yellow
  '#76FF03', // Lime Toon
  '#00FF7F', // Studio Mint
  '#00C853', // Buttercup Green
  '#00E5FF', // Bubbles Cyan
  '#0088FF', // Hero Blue
  '#3F51B5', // Indigo
  '#8A2BE2', // Dexter Violet
  '#D500F9', // Neon Purple
  '#FFFFFF', // Pure White
  '#BDBDBD', // Silver Chrome
  '#5D4037', // Espresso Brown
  '#141418', // Johnny Black
];

export const SKIN_COLOR_SWATCHES: string[] = [
  '#FFF0E6', // Porcelain Alabaster
  '#FFE4D6', // Porcelain Ivory
  '#FFD2B2', // Townsville Peach
  '#F5C396', // Warm Cream
  '#E0AC69', // Warm Almond
  '#D8B384', // Warm Olive
  '#D7995B', // Honey Bronze
  '#B87A4B', // Caramel Amber
  '#965A38', // Rich Chestnut
  '#7D4728', // Warm Sienna
  '#5C3A28', // Deep Espresso
  '#3B2219', // Deep Ebony
  '#FFC0CB', // Courage Pink
  '#FFE066', // Toon Gold
  '#76FF03', // Alien Lime
  '#00E5FF', // Cyber Cyan
  '#B388FF', // Cosmic Lavender
  '#CFD8DC', // Android Chrome
];

export function isValidHex(color: string): boolean {
  return /^#([0-9A-Fa-f]{3}|[0-9A-Fa-f]{6})$/.test(color.trim());
}

export function expandHex(hex: string): string {
  const clean = hex.trim();
  if (/^#[0-9A-Fa-f]{6}$/.test(clean)) return clean.toUpperCase();
  if (/^#[0-9A-Fa-f]{3}$/.test(clean)) {
    const r = clean[1];
    const g = clean[2];
    const b = clean[3];
    return `#${r}${r}${g}${g}${b}${b}`.toUpperCase();
  }
  return '#FF0080';
}

export function resolveHexColor(
  value: string | undefined,
  presetMap: Record<string, string>,
  fallback: string
): string {
  if (!value) return fallback;
  const trimmed = value.trim();
  if (presetMap[trimmed]) {
    return presetMap[trimmed];
  }
  if (isValidHex(trimmed)) {
    return expandHex(trimmed);
  }
  // Support rgb(...) or CSS color names via safe lookup or fallback
  if (/^(rgb|hsl)a?\(/i.test(trimmed)) {
    return trimmed;
  }
  // Case-insensitive preset check
  const lower = trimmed.toLowerCase();
  for (const [k, v] of Object.entries(presetMap)) {
    if (k.toLowerCase() === lower) return v;
  }
  return fallback;
}

/**
 * Adjusts brightness of a #RRGGBB hex color for crisp 90s Cartoon Network cel-shading.
 */
export function adjustHex(color: string, amount: number): string {
  if (!isValidHex(color)) return color;
  const full = expandHex(color);
  const num = parseInt(full.slice(1), 16);
  const r = Math.min(255, Math.max(0, ((num >> 16) & 0xff) + amount));
  const g = Math.min(255, Math.max(0, ((num >> 8) & 0xff) + amount));
  const b = Math.min(255, Math.max(0, (num & 0xff) + amount));
  return `#${((1 << 24) + (r << 16) + (g << 8) + b).toString(16).slice(1).toUpperCase()}`;
}

export function getContrastInk(color: string): '#000000' | '#FFFFFF' {
  if (!isValidHex(color)) return '#FFFFFF';
  const full = expandHex(color);
  const num = parseInt(full.slice(1), 16);
  const r = (num >> 16) & 0xff;
  const g = (num >> 8) & 0xff;
  const b = num & 0xff;
  // Relative luminance heuristic
  const yiq = (r * 299 + g * 587 + b * 114) / 1000;
  return yiq >= 145 ? '#000000' : '#FFFFFF';
}

export function randomVibrantHex(): string {
  const h = Math.floor(Math.random() * 360);
  const s = Math.floor(Math.random() * 30 + 70);
  const l = Math.floor(Math.random() * 30 + 40);
  return hslToHex(h, s, l);
}

function hslToHex(h: number, s: number, l: number): string {
  const sNorm = s / 100;
  const lNorm = l / 100;
  const a = sNorm * Math.min(lNorm, 1 - lNorm);
  const f = (n: number) => {
    const k = (n + h / 30) % 12;
    const color = lNorm - a * Math.max(Math.min(k - 3, 9 - k, 1), -1);
    return Math.round(255 * color)
      .toString(16)
      .padStart(2, '0');
  };
  return `#${f(0)}${f(8)}${f(4)}`.toUpperCase();
}
