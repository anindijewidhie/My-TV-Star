import heroPlazaImg from '../assets/images/mytvstar_mmorpg_hero_1797864208672.jpg';
import sisterPartyImg from '../assets/images/mypartyworld_sister_banner_1797864209758.jpg';
import worldZonesImg from '../assets/images/mytvstar_world_zones_1797864211283.jpg';
import {
  CustomPlaceData,
  CustomPlaceRecord,
  PlaceItem,
  PlaceItemKind,
  PlaceLightingMood,
  PlaceTilePattern,
  PlaceWeatherFx,
} from '../types';

export type WorldEraFilter = 'all' | 'hybrid' | '90s' | '00s';

export interface WorldPlace {
  id: string;
  name: string;
  shortName: string;
  districtLabel: string;
  description: string;
  filter: WorldEraFilter;
  accent: string;
  secondaryHex: string;
  textDark: boolean;
  /** Optional key-art image URL bundled by Vite; falls back to IsometricPlaceCanvas */
  imageUrl?: string;
  backdropStyle: string;
  defaultSegment: string;
  sisterGame?: boolean;
  isStarter?: boolean;
  isCustom?: boolean;
  creatorUid?: string;
  creatorName?: string;
  isPublic?: boolean;
  visitCount?: number;
  data: CustomPlaceData;
}

export const PLACE_ITEM_CATALOG: Array<{
  kind: PlaceItemKind;
  label: string;
  defaultColor: string;
  category: 'Broadcast' | 'World' | 'Leisure' | 'Build';
}> = [
  { kind: 'stage', label: 'Broadcast Stage', defaultColor: '#FF00FF', category: 'Broadcast' },
  { kind: 'screen', label: 'LED Screen Wall', defaultColor: '#0080FF', category: 'Broadcast' },
  { kind: 'camera', label: 'Studio Camera', defaultColor: '#334155', category: 'Broadcast' },
  { kind: 'spotlight', label: 'Spotlight Tower', defaultColor: '#FFD400', category: 'Broadcast' },
  { kind: 'podium', label: 'Star Podium', defaultColor: '#FF8000', category: 'Broadcast' },
  { kind: 'arch', label: 'Glow Arch', defaultColor: '#FF00FF', category: 'World' },
  { kind: 'ferris', label: 'Ferris Wheel', defaultColor: '#FF8000', category: 'World' },
  { kind: 'fountain', label: 'Plaza Fountain', defaultColor: '#00A8FF', category: 'World' },
  { kind: 'tree', label: 'Stylized Tree', defaultColor: '#00C853', category: 'World' },
  { kind: 'palm', label: 'Boardwalk Palm', defaultColor: '#2EE652', category: 'World' },
  { kind: 'planter', label: 'Flower Planter', defaultColor: '#FF5C8D', category: 'World' },
  { kind: 'booth', label: 'Cafe Booth', defaultColor: '#FF8000', category: 'Leisure' },
  { kind: 'sofa', label: 'Lounge Sofa', defaultColor: '#EC4899', category: 'Leisure' },
  { kind: 'balloons', label: 'Balloon Cluster', defaultColor: '#FF00FF', category: 'Leisure' },
  { kind: 'lamp', label: 'Street Lamp', defaultColor: '#FFE066', category: 'Leisure' },
  { kind: 'block', label: 'Voxel Block', defaultColor: '#0080FF', category: 'Build' },
];

export const PLACE_TILE_PATTERNS: Array<{ id: PlaceTilePattern; label: string }> = [
  { id: 'square4', label: '4-Color Square' },
  { id: 'checker', label: 'Checkerboard' },
  { id: 'plaza', label: 'Plaza Tiles' },
  { id: 'runway', label: 'Runway Carpet' },
  { id: 'wood', label: 'Boardwalk Wood' },
  { id: 'grid', label: 'Neon Grid' },
  { id: 'grass', label: 'Park Lawn' },
  { id: 'sand', label: 'Sunset Sand' },
  { id: 'solid', label: 'Smooth Matte' },
];

export const PLACE_LIGHTING_MOODS: Array<{
  id: PlaceLightingMood;
  label: string;
  skyTop: string;
  skyBottom: string;
}> = [
  { id: 'sunny', label: 'Sunny Day', skyTop: '#38BDF8', skyBottom: '#E0F2FE' },
  { id: 'sunset', label: 'Golden Sunset', skyTop: '#7C3AED', skyBottom: '#FB923C' },
  { id: 'neon', label: 'Neon Night', skyTop: '#0B0912', skyBottom: '#312E81' },
  { id: 'pastel', label: 'Pastel Dawn', skyTop: '#C084FC', skyBottom: '#FCE7F3' },
  { id: 'starlight', label: 'Starlight Gala', skyTop: '#0F172A', skyBottom: '#1D4ED8' },
  { id: 'candy', label: 'Candy Pop', skyTop: '#EC4899', skyBottom: '#FDE68A' },
  { id: 'twilight', label: 'Twilight Breeze', skyTop: '#1E1B4B', skyBottom: '#0EA5E9' },
];

export const PLACE_WEATHER_FX: Array<{ id: PlaceWeatherFx; label: string }> = [
  { id: 'none', label: 'Clear Sky' },
  { id: 'sparkles', label: 'Sparkles' },
  { id: 'confetti', label: 'Confetti' },
  { id: 'bubbles', label: 'Bubbles' },
  { id: 'petals', label: 'Petals' },
  { id: 'rain', label: 'Soft Rain' },
  { id: 'snow', label: 'Snowfall' },
];

const mkItem = (
  id: string,
  kind: PlaceItemKind,
  gx: number,
  gy: number,
  color: string,
  scale = 1
): PlaceItem => ({ id, kind, gx, gy, color, scale });

function isColorLight(hex: string): boolean {
  const clean = (hex || '#00E038').replace('#', '');
  if (clean.length !== 6) return true;
  const r = parseInt(clean.slice(0, 2), 16);
  const g = parseInt(clean.slice(2, 4), 16);
  const b = parseInt(clean.slice(4, 6), 16);
  return (r * 299 + g * 587 + b * 114) / 1000 > 145;
}

export const WORLD_PLACES: WorldPlace[] = [
  {
    id: 'global-plaza',
    name: 'Global Broadcast Plaza',
    shortName: 'Global Plaza',
    districtLabel: 'CH 1 · Main Square',
    description: 'Sunlit online broadcast square where every player star greets the crowd live.',
    filter: 'all',
    accent: '#00E038',
    secondaryHex: '#0080FF',
    textDark: true,
    imageUrl: heroPlazaImg,
    backdropStyle: 'Townsville UPA Starburst',
    defaultSegment: 'Opening Monologue',
    isStarter: true,
    isPublic: true,
    data: {
      name: 'Global Broadcast Plaza',
      shortName: 'Global Plaza',
      districtLabel: 'CH 1 · Main Square',
      description: 'Sunlit online broadcast square where every player star greets the crowd live.',
      accent: '#00E038',
      secondaryHex: '#0080FF',
      groundColor: '#E2E8F0',
      edgeColor: '#334155',
      skyTopColor: '#38BDF8',
      skyBottomColor: '#E0F2FE',
      backdropStyle: 'Townsville UPA Starburst',
      defaultSegment: 'Opening Monologue',
      tilePattern: 'square4',
      lightingMood: 'sunny',
      weatherFx: 'confetti',
      gridSize: 7,
      tags: ['Plaza', 'Main Square', 'Isometric', 'Live'],
      items: [
        mkItem('gp-1', 'stage', 3, 1, '#FF00FF', 1.15),
        mkItem('gp-2', 'screen', 1, 1, '#0080FF', 1.1),
        mkItem('gp-3', 'fountain', 5, 2, '#00A8FF', 1.0),
        mkItem('gp-4', 'tree', 0, 2, '#00E038', 1.0),
        mkItem('gp-5', 'tree', 6, 4, '#2EE652', 1.05),
        mkItem('gp-6', 'camera', 1, 4, '#334155', 0.95),
        mkItem('gp-7', 'lamp', 5, 5, '#FFE066', 0.95),
        mkItem('gp-8', 'balloons', 2, 0, '#FF8000', 1.0),
      ],
    },
  },
  {
    id: 'fashion-runway',
    name: 'Fashion Runway Plaza',
    shortName: 'Runway Plaza',
    districtLabel: 'CH 2 · Magenta Zone',
    description: 'Walk the glossy runway bridge with 35 outfits, full-spectrum colors, and spotlights.',
    filter: 'hybrid',
    accent: '#FF00FF',
    secondaryHex: '#FF8000',
    textDark: true,
    backdropStyle: 'Hollywood Red Carpet',
    defaultSegment: 'Runway Showcase',
    isStarter: true,
    isPublic: true,
    data: {
      name: 'Fashion Runway Plaza',
      shortName: 'Runway Plaza',
      districtLabel: 'CH 2 · Magenta Zone',
      description: 'Walk the glossy runway bridge with 35 outfits, full-spectrum colors, and spotlights.',
      accent: '#FF00FF',
      secondaryHex: '#FF8000',
      groundColor: '#1E1B2E',
      edgeColor: '#0F0A1E',
      skyTopColor: '#7C3AED',
      skyBottomColor: '#F472B6',
      backdropStyle: 'Hollywood Red Carpet',
      defaultSegment: 'Runway Showcase',
      tilePattern: 'runway',
      lightingMood: 'pastel',
      weatherFx: 'sparkles',
      gridSize: 7,
      tags: ['Fashion', 'Runway', 'ZEPETO', 'Spotlight'],
      items: [
        mkItem('fr-1', 'arch', 3, 0, '#FF00FF', 1.2),
        mkItem('fr-2', 'spotlight', 1, 1, '#FFD400', 1.05),
        mkItem('fr-3', 'spotlight', 5, 1, '#FF8000', 1.05),
        mkItem('fr-4', 'camera', 1, 5, '#334155', 0.95),
        mkItem('fr-5', 'camera', 5, 5, '#334155', 0.95),
        mkItem('fr-6', 'podium', 3, 2, '#FF00FF', 1.0),
        mkItem('fr-7', 'sofa', 0, 3, '#EC4899', 1.0),
        mkItem('fr-8', 'planter', 6, 3, '#FF5C8D', 0.95),
      ],
    },
  },
  {
    id: 'townsville-avenue',
    name: 'Townsville Prime Avenue',
    shortName: 'Townsville Ave',
    districtLabel: 'CH 3 · Tangerine Zone',
    description: 'Team up along sunny downtown streets, retro talk-show sets, and hero stages.',
    filter: '90s',
    accent: '#FF8000',
    secondaryHex: '#00E038',
    textDark: true,
    backdropStyle: 'Townsville City Skyline',
    defaultSegment: 'Townsville Rescue',
    isStarter: true,
    isPublic: true,
    data: {
      name: 'Townsville Prime Avenue',
      shortName: 'Townsville Ave',
      districtLabel: 'CH 3 · Tangerine Zone',
      description: 'Team up along sunny downtown streets, retro talk-show sets, and hero stages.',
      accent: '#FF8000',
      secondaryHex: '#00E038',
      groundColor: '#FED7AA',
      edgeColor: '#7C2D12',
      skyTopColor: '#0EA5E9',
      skyBottomColor: '#FEF08A',
      backdropStyle: 'Townsville City Skyline',
      defaultSegment: 'Townsville Rescue',
      tilePattern: 'plaza',
      lightingMood: 'sunny',
      weatherFx: 'none',
      gridSize: 7,
      tags: ['Townsville', '90s', 'Avenue', 'Street'],
      items: [
        mkItem('ta-1', 'booth', 1, 1, '#FF8000', 1.05),
        mkItem('ta-2', 'screen', 4, 0, '#0080FF', 1.05),
        mkItem('ta-3', 'tree', 6, 1, '#00E038', 1.0),
        mkItem('ta-4', 'lamp', 0, 4, '#FFE066', 0.95),
        mkItem('ta-5', 'lamp', 6, 4, '#FFE066', 0.95),
        mkItem('ta-6', 'planter', 2, 5, '#FF00FF', 0.95),
        mkItem('ta-7', 'podium', 3, 2, '#00E038', 0.95),
      ],
    },
  },
  {
    id: 'starlight-dome',
    name: 'Starlight Science Dome',
    shortName: 'Starlight Dome',
    districtLabel: 'CH 4 · Cerulean Zone',
    description: 'Host live concerts and futuristic science shows inside the glowing waterfront dome.',
    filter: '00s',
    accent: '#0068D6',
    secondaryHex: '#FF00FF',
    textDark: false,
    backdropStyle: 'Cyberpunk Neon Grid',
    defaultSegment: 'Grand Finale Showdown',
    isStarter: true,
    isPublic: true,
    data: {
      name: 'Starlight Science Dome',
      shortName: 'Starlight Dome',
      districtLabel: 'CH 4 · Cerulean Zone',
      description: 'Host live concerts and futuristic science shows inside the glowing waterfront dome.',
      accent: '#0068D6',
      secondaryHex: '#FF00FF',
      groundColor: '#0F172A',
      edgeColor: '#020617',
      skyTopColor: '#0B0912',
      skyBottomColor: '#1E3A8A',
      backdropStyle: 'Cyberpunk Neon Grid',
      defaultSegment: 'Grand Finale Showdown',
      tilePattern: 'grid',
      lightingMood: 'neon',
      weatherFx: 'sparkles',
      gridSize: 7,
      tags: ['Arena', 'Lab', 'Concert', 'Neon'],
      items: [
        mkItem('sd-1', 'stage', 3, 1, '#0080FF', 1.2),
        mkItem('sd-2', 'screen', 1, 0, '#FF00FF', 1.1),
        mkItem('sd-3', 'screen', 5, 0, '#00E038', 1.1),
        mkItem('sd-4', 'spotlight', 0, 2, '#00B8FF', 1.05),
        mkItem('sd-5', 'spotlight', 6, 2, '#FF00FF', 1.05),
        mkItem('sd-6', 'arch', 3, 5, '#0080FF', 1.05),
        mkItem('sd-7', 'block', 1, 4, '#00E038', 0.9),
        mkItem('sd-8', 'block', 5, 4, '#FF8000', 0.9),
      ],
    },
  },
  {
    id: 'star-commons',
    name: 'Community Star Commons',
    shortName: 'Star Commons',
    districtLabel: 'CH 5 · Emerald Zone',
    description: 'Open hangout park for unlimited player-created characters, remixes, and live sets.',
    filter: 'all',
    accent: '#00E038',
    secondaryHex: '#FF00FF',
    textDark: true,
    backdropStyle: 'Prime-Time TV Studio Set',
    defaultSegment: 'Celebrity Interview',
    isStarter: true,
    isPublic: true,
    data: {
      name: 'Community Star Commons',
      shortName: 'Star Commons',
      districtLabel: 'CH 5 · Emerald Zone',
      description: 'Open hangout park for unlimited player-created characters, remixes, and live sets.',
      accent: '#00E038',
      secondaryHex: '#FF00FF',
      groundColor: '#86EFAC',
      edgeColor: '#166534',
      skyTopColor: '#38BDF8',
      skyBottomColor: '#DCFCE7',
      backdropStyle: 'Prime-Time TV Studio Set',
      defaultSegment: 'Celebrity Interview',
      tilePattern: 'grass',
      lightingMood: 'sunny',
      weatherFx: 'petals',
      gridSize: 7,
      tags: ['Park', 'Commons', 'Hangout', 'Nature'],
      items: [
        mkItem('sc-1', 'fountain', 3, 1, '#00B8FF', 1.1),
        mkItem('sc-2', 'tree', 0, 1, '#00C853', 1.1),
        mkItem('sc-3', 'tree', 6, 1, '#00E038', 1.05),
        mkItem('sc-4', 'sofa', 1, 4, '#FF00FF', 1.0),
        mkItem('sc-5', 'sofa', 5, 4, '#FF8000', 1.0),
        mkItem('sc-6', 'planter', 2, 0, '#FF5C8D', 0.95),
        mkItem('sc-7', 'planter', 4, 0, '#FFD400', 0.95),
        mkItem('sc-8', 'lamp', 0, 5, '#FFE066', 0.9),
      ],
    },
  },
  {
    id: 'party-world-boardwalk',
    name: 'My Party World Boardwalk',
    shortName: 'Party World',
    districtLabel: 'Sister Game · Pier',
    description: 'Visit the sister game carnival pier with sunset lights, stages, and arcade fun.',
    filter: 'all',
    accent: '#FF8000',
    secondaryHex: '#FF00FF',
    textDark: true,
    imageUrl: sisterPartyImg,
    backdropStyle: 'Tropical Sunset Beach',
    defaultSegment: 'Party World Crossover',
    sisterGame: true,
    isStarter: true,
    isPublic: true,
    data: {
      name: 'My Party World Boardwalk',
      shortName: 'Party World',
      districtLabel: 'Sister Game · Pier',
      description: 'Visit the sister game carnival pier with sunset lights, stages, and arcade fun.',
      accent: '#FF8000',
      secondaryHex: '#FF00FF',
      groundColor: '#D6A374',
      edgeColor: '#78350F',
      skyTopColor: '#7C3AED',
      skyBottomColor: '#FB923C',
      backdropStyle: 'Tropical Sunset Beach',
      defaultSegment: 'Party World Crossover',
      tilePattern: 'wood',
      lightingMood: 'sunset',
      weatherFx: 'bubbles',
      gridSize: 8,
      sisterGame: true,
      tags: ['My Party World', 'Boardwalk', 'Sister Game', 'Pier'],
      items: [
        mkItem('pw-1', 'ferris', 5, 1, '#FF8000', 1.25),
        mkItem('pw-2', 'booth', 1, 1, '#FF00FF', 1.05),
        mkItem('pw-3', 'palm', 0, 3, '#2EE652', 1.1),
        mkItem('pw-4', 'palm', 7, 2, '#00E038', 1.1),
        mkItem('pw-5', 'balloons', 2, 0, '#0080FF', 1.05),
        mkItem('pw-6', 'lamp', 1, 6, '#FFE066', 0.95),
        mkItem('pw-7', 'lamp', 6, 6, '#FFE066', 0.95),
        mkItem('pw-8', 'stage', 3, 2, '#FF00FF', 1.0),
      ],
    },
  },
  {
    id: 'studio-skyway',
    name: 'Aerial Studio Skyway',
    shortName: 'Skyway Map',
    districtLabel: 'Panorama · All Zones',
    description: 'Broadcast high above all four connected districts across the My TV Star skyline.',
    filter: 'all',
    accent: '#0080FF',
    secondaryHex: '#00E038',
    textDark: false,
    imageUrl: worldZonesImg,
    backdropStyle: 'Townsville UPA Starburst',
    defaultSegment: 'Citywide Broadcast',
    isStarter: true,
    isPublic: true,
    data: {
      name: 'Aerial Studio Skyway',
      shortName: 'Skyway Map',
      districtLabel: 'Panorama · All Zones',
      description: 'Broadcast high above all four connected districts across the My TV Star skyline.',
      accent: '#0080FF',
      secondaryHex: '#00E038',
      groundColor: '#DBEAFE',
      edgeColor: '#1E3A8A',
      skyTopColor: '#0284C7',
      skyBottomColor: '#E0F2FE',
      backdropStyle: 'Townsville UPA Starburst',
      defaultSegment: 'Citywide Broadcast',
      tilePattern: 'checker',
      lightingMood: 'twilight',
      weatherFx: 'sparkles',
      gridSize: 7,
      tags: ['Skyway', 'Aerial', 'Panorama'],
      items: [
        mkItem('ss-1', 'arch', 3, 0, '#0080FF', 1.2),
        mkItem('ss-2', 'screen', 1, 1, '#FF00FF', 1.05),
        mkItem('ss-3', 'screen', 5, 1, '#00E038', 1.05),
        mkItem('ss-4', 'block', 0, 3, '#FF8000', 1.0),
        mkItem('ss-5', 'block', 6, 3, '#FF00FF', 1.0),
        mkItem('ss-6', 'podium', 3, 3, '#FFD400', 0.95),
      ],
    },
  },
];

export function customPlaceRecordToWorldPlace(record: CustomPlaceRecord): WorldPlace {
  const accent = record.data.accent || '#FF00FF';
  return {
    id: record.id,
    name: record.data.name || 'Custom Place',
    shortName: record.data.shortName || record.data.name.slice(0, 16) || 'Custom Place',
    districtLabel: record.data.districtLabel || 'Player World',
    description: record.data.description || 'Custom isometric world built by a player.',
    filter: 'all',
    accent,
    secondaryHex: record.data.secondaryHex || '#0080FF',
    textDark: isColorLight(accent),
    imageUrl: record.imageUrl,
    backdropStyle: record.data.backdropStyle || 'Prime-Time TV Studio Set',
    defaultSegment: record.data.defaultSegment || 'Custom Broadcast',
    sisterGame: record.data.sisterGame,
    isStarter: Boolean(record.isStarter),
    isCustom: !record.isStarter,
    creatorUid: record.creatorUid,
    creatorName: record.creatorName,
    isPublic: record.isPublic ?? true,
    visitCount: record.visitCount ?? 0,
    data: record.data,
  };
}

export function createBlankCustomPlace(seedIndex = 1): CustomPlaceRecord {
  const palette = [
    { accent: '#FF00FF', secondary: '#0080FF', ground: '#F1F5F9', edge: '#334155', mood: 'pastel' as PlaceLightingMood, top: '#C084FC', bot: '#FCE7F3', pat: 'square4' as PlaceTilePattern },
    { accent: '#00E038', secondary: '#FF8000', ground: '#DCFCE7', edge: '#166534', mood: 'sunny' as PlaceLightingMood, top: '#38BDF8', bot: '#E0F2FE', pat: 'grass' as PlaceTilePattern },
    { accent: '#FF8000', secondary: '#FF00FF', ground: '#FED7AA', edge: '#7C2D12', mood: 'sunset' as PlaceLightingMood, top: '#7C3AED', bot: '#FB923C', pat: 'wood' as PlaceTilePattern },
    { accent: '#0080FF', secondary: '#00E038', ground: '#0F172A', edge: '#020617', mood: 'neon' as PlaceLightingMood, top: '#0B0912', bot: '#1E3A8A', pat: 'grid' as PlaceTilePattern },
  ];
  const theme = palette[seedIndex % palette.length];
  const now = Date.now();
  return {
    id: `place-${now}-${Math.random().toString(36).slice(2, 8)}`,
    isPublic: true,
    isStarter: false,
    visitCount: 0,
    createdAt: now,
    data: {
      name: `Custom Studio #${seedIndex}`,
      shortName: `Studio #${seedIndex}`,
      districtLabel: 'Player Creation · Isometric',
      description: 'A brand-new isometric world with unlimited custom colors, objects, and weather.',
      accent: theme.accent,
      secondaryHex: theme.secondary,
      groundColor: theme.ground,
      edgeColor: theme.edge,
      skyTopColor: theme.top,
      skyBottomColor: theme.bot,
      backdropStyle: 'Townsville UPA Starburst',
      defaultSegment: 'Opening Monologue',
      tilePattern: theme.pat,
      lightingMood: theme.mood,
      weatherFx: 'sparkles',
      gridSize: 7,
      tags: ['Custom', 'Isometric', 'Creator'],
      items: [
        mkItem(`init-1-${now}`, 'stage', 3, 1, theme.accent, 1.1),
        mkItem(`init-2-${now}`, 'tree', 0, 2, '#00E038', 1.0),
        mkItem(`init-3-${now}`, 'lamp', 6, 4, '#FFE066', 0.95),
      ],
    },
  };
}

export function generateRandomPlaceData(currentName?: string): CustomPlaceData {
  const mood = PLACE_LIGHTING_MOODS[Math.floor(Math.random() * PLACE_LIGHTING_MOODS.length)];
  const pat = PLACE_TILE_PATTERNS[Math.floor(Math.random() * PLACE_TILE_PATTERNS.length)].id;
  const fx = PLACE_WEATHER_FX[Math.floor(Math.random() * PLACE_WEATHER_FX.length)].id;
  const vibrant = ['#FF00FF', '#FF8000', '#00E038', '#0080FF', '#FFD400', '#EC4899', '#14B8A6', '#8B5CF6'];
  const grounds = ['#F1F5F9', '#DCFCE7', '#FED7AA', '#DBEAFE', '#1E1B2E', '#FEF3C7', '#FCE7F3'];
  const edges = ['#334155', '#166534', '#7C2D12', '#1E3A8A', '#0F0A1E', '#78350F'];
  const prefixes = ['Starlight', 'Sunset', 'Emerald', 'Velvet', 'Cloud', 'Candy', 'Arcade', 'Prime', 'Prism', 'Breeze'];
  const nouns = ['Rooftop', 'Pier', 'Plaza', 'Garden', 'Dome', 'Atrium', 'Lounge', 'Runway', 'Island', 'Boardwalk'];
  const pick = <T,>(arr: T[]): T => arr[Math.floor(Math.random() * arr.length)];
  const gridSize = 6 + Math.floor(Math.random() * 4);
  const name = currentName && currentName.trim() ? currentName : `${pick(prefixes)} ${pick(nouns)}`;

  const items: PlaceItem[] = [];
  const used = new Set<string>();
  const count = 6 + Math.floor(Math.random() * 7);
  for (let i = 0; i < count; i++) {
    const gx = Math.floor(Math.random() * gridSize);
    const gy = Math.floor(Math.random() * gridSize);
    const key = `${gx},${gy}`;
    if (used.has(key)) continue;
    used.add(key);
    const entry = pick(PLACE_ITEM_CATALOG);
    items.push({
      id: `rnd-${Date.now()}-${i}-${Math.random().toString(36).slice(2, 5)}`,
      kind: entry.kind,
      gx,
      gy,
      color: pick(vibrant),
      scale: Number((0.85 + Math.random() * 0.4).toFixed(2)),
    });
  }

  return {
    name,
    shortName: name.slice(0, 16),
    districtLabel: 'Creator World · Isometric',
    description: `Randomized ${mood.label.toLowerCase()} isometric set with ${items.length} interactive pieces.`,
    accent: pick(vibrant),
    secondaryHex: pick(vibrant),
    groundColor: pick(grounds),
    edgeColor: pick(edges),
    skyTopColor: mood.skyTop,
    skyBottomColor: mood.skyBottom,
    backdropStyle: 'Townsville UPA Starburst',
    defaultSegment: 'Live World Showcase',
    tilePattern: pat,
    lightingMood: mood.id,
    weatherFx: fx,
    gridSize,
    tags: [mood.label, 'Isometric', 'Custom'],
    items,
  };
}

export const getWorldPlaceById = (
  id?: string,
  allPlaces: WorldPlace[] = WORLD_PLACES
): WorldPlace =>
  allPlaces.find((place) => place.id === id) ||
  WORLD_PLACES.find((place) => place.id === id) ||
  allPlaces[0] ||
  WORLD_PLACES[0];
