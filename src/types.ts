export type View =
  | 'home'
  | 'login'
  | 'roster'
  | 'customizer'
  | 'placeCreator'
  | 'studio'
  | 'donation';

export type IsometricAngle = 'left' | 'front' | 'right';

export type Gender =
  | 'Female'
  | 'Male'
  | 'Non-Binary'
  | 'Genderfluid'
  | 'Transgender Woman'
  | 'Transgender Man'
  | 'Agender'
  | 'Bigender'
  | 'Intersex'
  | 'Two-Spirit'
  | 'Demiboy'
  | 'Demigirl'
  | 'Android'
  | 'Extraterrestrial'
  | 'Toon Creature'
  | 'Secret Agent'
  | (string & {});

export type AvatarStyle = 'ZEPETO × 90s–00s Cartoon Network Hybrid';

export interface RaceMixEntry {
  phenotype: string;
  percentage: number;
}

export interface MetricBodyMeasurements {
  heightCm: number;   // 120 - 200 cm
  weightKg: number;   // 30 - 180 kg
  shoulderCm: number; // 32 - 64 cm
  bustCm?: number;    // 70 - 140 cm
  waistCm: number;    // 52 - 145 cm
  hipCm: number;      // 70 - 155 cm
  armScale?: number;  // 0.7 - 1.5
  legScale?: number;  // 0.7 - 1.5
  neckWidth?: number; // 0.7 - 1.45
}

export interface FacialFeatureAdjustments {
  headWidth: number;     // 0.80 - 1.25
  jawWidth: number;      // 0.75 - 1.30
  eyeSize: number;       // 0.65 - 1.45
  eyeSpacing: number;    // 0.70 - 1.35
  eyeTilt: number;       // -15 to 15 degrees
  earSize: number;       // 0.60 - 1.55
  noseWidth: number;     // 0.65 - 1.50
  noseLength: number;    // 0.65 - 1.50
  lipFullness: number;   // 0.60 - 1.60
  lipWidth: number;      // 0.70 - 1.40
  browThickness: number; // 0.60 - 1.60
}

export type EyelidType = 'Double Eyelid' | 'Single Eyelid';

export interface CharacterAppearance {
  gender: Gender;
  raceEthnicity?: string;
  raceMix?: RaceMixEntry[];
  bodyShape?: string;
  bodySize?: string;
  bodyType?: string;
  heightCm?: number;
  metricSizing?: MetricBodyMeasurements;
  facialAdjustments?: FacialFeatureAdjustments;
  avatarStyle: AvatarStyle;
  isometricAngle?: IsometricAngle;
  faceShape?: string;
  hairStyle: string;
  hairLengthCm?: number;
  hairColor: string;
  hairHighlightColor?: string;
  eyebrowColor?: string;
  facialHairColor?: string;
  skinTone: string;
  skinToneCode?: string;
  skinUndertone?: string;
  blushColor?: string;
  eyeShape?: string;
  eyelidType?: EyelidType;
  eyeColor: string;
  secondaryEyeColor?: string;
  scleraColor?: string;
  eyelashColor?: string;
  noseShape?: string;
  mouthShape?: string;
  expression: string;
  facialHair?: string;
  makeupFacialHair: string;
  makeupColor?: string;
  makeupSecondaryColor?: string;
  nailColor?: string;
  height: string;
}

export interface CharacterOutfit {
  outfit: string;
  outfitColor: string;
  outfitAccentColor?: string;
  bottomsColor?: string;
  socksColor?: string;
  shoeColor?: string;
  eyewear: string;
  eyewearColor?: string;
  headwear: string;
  headwearColor?: string;
  propColor?: string;
  backdropStyle?: string;
  backdropColor?: string;
  backdropSecondaryColor?: string;
  prop: string;
  badge: string;
}

export interface CharacterSkills {
  charisma: number;
  humor: number;
  dramatics: number;
  intelligence: number;
  musicality: number;
  stunts: number;
}

export interface CharacterContract {
  preferredGenre: string;
  personalityTrait: string;
  catchphrase: string;
  signatureMove: string;
  voiceTone: string;
  fanbaseDemographic: string;
  perks: string[];
  baseSalaryRate: number; // multiplier for earnings
  stamina: number; // 0-100
  morale: number; // 0-100
}

export interface StarProfile {
  name: string;
  stageTitle: string;
  bio: string;
  appearance: CharacterAppearance;
  outfit: CharacterOutfit;
  skills: CharacterSkills;
  contract: CharacterContract;
}

export interface CharacterProfile {
  id: string;
  profile: StarProfile;
  level: number;
  earnings: number;
  totalBroadcastMinutes: number;
  showsHostedCount: number;
  createdAt: number;
  creatorUid?: string;
  creatorName?: string;
  isPublic?: boolean;
  playCount?: number;
  isStarter?: boolean;
  updatedAtMs?: number;
}

export type PlaceItemKind =
  | 'stage'
  | 'camera'
  | 'spotlight'
  | 'arch'
  | 'tree'
  | 'palm'
  | 'ferris'
  | 'booth'
  | 'sofa'
  | 'fountain'
  | 'podium'
  | 'balloons'
  | 'lamp'
  | 'screen'
  | 'planter'
  | 'block';

export type PlaceTilePattern =
  | 'square4'
  | 'checker'
  | 'plaza'
  | 'wood'
  | 'grid'
  | 'grass'
  | 'runway'
  | 'sand'
  | 'solid';

export type PlaceLightingMood =
  | 'sunny'
  | 'sunset'
  | 'neon'
  | 'pastel'
  | 'starlight'
  | 'candy'
  | 'twilight';

export type PlaceWeatherFx =
  | 'none'
  | 'sparkles'
  | 'confetti'
  | 'rain'
  | 'snow'
  | 'petals'
  | 'bubbles';

export interface PlaceItem {
  id: string;
  kind: PlaceItemKind;
  gx: number;
  gy: number;
  color: string;
  scale?: number;
  label?: string;
}

export interface CustomPlaceData {
  name: string;
  shortName: string;
  districtLabel: string;
  description: string;
  accent: string;
  secondaryHex: string;
  groundColor: string;
  edgeColor: string;
  skyTopColor: string;
  skyBottomColor: string;
  backdropStyle: string;
  defaultSegment: string;
  tilePattern: PlaceTilePattern;
  lightingMood: PlaceLightingMood;
  weatherFx: PlaceWeatherFx;
  gridSize: number;
  tags: string[];
  items: PlaceItem[];
  sisterGame?: boolean;
}

export interface CustomPlaceRecord {
  id: string;
  creatorUid?: string;
  creatorName?: string;
  isPublic?: boolean;
  isStarter?: boolean;
  visitCount?: number;
  imageUrl?: string;
  data: CustomPlaceData;
  createdAt: number;
  updatedAtMs?: number;
}

export interface BroadcastPostRecord {
  id: string;
  authorUid: string;
  authorName: string;
  starId: string;
  starName: string;
  text: string;
  isPublic: boolean;
  likesCount: number;
  repostsCount: number;
  createdAtMs: number;
}

export interface GameState {
  language: string;
  money: number;
  roster: CharacterProfile[];
  customPlaces?: CustomPlaceRecord[];
  currentProducer: string;
  theme: 'dark' | 'light';
  parentalControlUnder18: boolean;
}
