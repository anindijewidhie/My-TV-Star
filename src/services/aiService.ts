import {
  CharacterAppearance,
  CharacterOutfit,
  EyelidType,
  Gender,
  RaceMixEntry,
  StarProfile,
} from '../types';
import {
  GENDERS,
  HUMAN_PHENOTYPE_GROUPS,
  RACES_ETHNICITIES,
  BODY_SHAPES,
  BODY_SIZES,
  BODY_TYPES,
  PROPRIETARY_AVATAR_STYLE,
  FACE_SHAPES,
  HAIR_STYLES,
  HAIR_COLORS,
  SKIN_TONES,
  EYE_SHAPES,
  EYELID_TYPES,
  EYE_COLORS,
  NOSE_SHAPES,
  MOUTH_SHAPES,
  EXPRESSIONS,
  FACIAL_HAIR_STYLES,
  MAKEUP_FACIAL_HAIR,
  HEIGHTS,
  OUTFITS,
  OUTFIT_COLORS,
  EYEWEAR,
  HEADWEAR,
  PROPS,
  BADGES,
  BACKGROUND_STYLES,
  SHOW_GENRES,
  PERSONALITY_TRAITS,
  CATCHPHRASES,
  SIGNATURE_MOVES,
  VOICE_TONES,
  FANBASE_DEMOGRAPHICS,
  CONTRACT_PERKS,
} from '../data/characterOptions';
import {
  computeRaceBlend,
  formatRaceMixLabel,
  normalizeRaceMix,
} from '../data/phenotypeMixer';
import {
  DEFAULT_FACIAL_ADJUSTMENTS,
  clampHairLengthCm,
  clampHeightCm,
  deriveMetricSizing,
  formatHeightCmLabel,
  getDefaultHairLengthCm,
  parseHeightCm,
  resolveEffectiveEyelidType,
} from '../utils/metricSizing';
import {
  SKIN_UNDERTONES,
  SKINTONE_CHART_LEVELS,
  SkinUndertone,
  findNearestChartEntry,
  getSkintoneChartHex,
} from '../data/skintoneChart';
import { SKIN_TONE_MAP, resolveHexColor, randomVibrantHex } from '../utils/colorUtils';

export interface PhotoAnalysisResult {
  appearancePatch: Partial<CharacterAppearance>;
  outfitPatch: Partial<CharacterOutfit>;
  suggestedName?: string;
  suggestedStageTitle?: string;
  suggestedBio?: string;
  analysisNotes: string;
}

function pickExactOrDefault<T extends string>(candidate: unknown, list: readonly T[], fallback: T): T {
  if (typeof candidate !== 'string') return fallback;
  const trimmed = candidate.trim();
  const exact = list.find((item) => item.toLowerCase() === trimmed.toLowerCase());
  if (exact) return exact;
  const partial = list.find(
    (item) =>
      item.toLowerCase().includes(trimmed.toLowerCase()) ||
      trimmed.toLowerCase().includes(item.toLowerCase())
  );
  return partial ?? fallback;
}

function parseRaceMixField(rawMix: unknown): RaceMixEntry[] | undefined {
  if (!Array.isArray(rawMix) || rawMix.length < 2) return undefined;
  const cleaned = rawMix
    .slice(0, 4)
    .map((item) => ({
      phenotype: pickExactOrDefault(
        item?.phenotype,
        RACES_ETHNICITIES,
        'Multiracial / Blended Phenotype'
      ),
      percentage: Math.max(1, Number(item?.percentage) || 25),
    }))
    .filter((item) => item.phenotype !== 'Multiracial / Blended Phenotype');

  if (cleaned.length < 2) return undefined;
  return normalizeRaceMix(cleaned);
}

async function postJson<T>(url: string, body: unknown): Promise<T> {
  const response = await fetch(url, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(body),
  });
  const payload = await response.json().catch(() => ({}));
  if (!response.ok) {
    throw new Error(payload?.error || `Request failed (${response.status})`);
  }
  return payload as T;
}

export async function analyzePhotoForCharacter(input: {
  imageDataUrl?: string;
  imageUrl?: string;
}): Promise<PhotoAnalysisResult> {
  const data = await postJson<Record<string, any>>('/api/ai/analyze-photo', input);

  const isHex = (v: unknown): v is string =>
    typeof v === 'string' && /^#[0-9A-Fa-f]{6}$/.test(v.trim());

  const parsedMix = parseRaceMixField(data.raceMix);
  const resolvedRaceLabel = parsedMix
    ? formatRaceMixLabel(parsedMix)
    : pickExactOrDefault(
        data.raceEthnicity,
        RACES_ETHNICITIES,
        'Multiracial / Blended Phenotype'
      );

  const bodyShape = pickExactOrDefault(data.bodyShape, BODY_SHAPES, BODY_SHAPES[0]);
  const bodySize = pickExactOrDefault(data.bodySize, BODY_SIZES, BODY_SIZES[3]);
  const bodyType = pickExactOrDefault(data.bodyType, BODY_TYPES, BODY_TYPES[0]);
  const heightCm = parseHeightCm(
    typeof data.height === 'string' ? data.height : undefined,
    typeof data.heightCm === 'number' ? data.heightCm : undefined
  );

  const rawSkinTone = isHex(data.skinTone)
    ? data.skinTone.toUpperCase()
    : pickExactOrDefault(data.skinTone, SKIN_TONES, SKIN_TONES[2]);
  const resolvedSkinHex = resolveHexColor(rawSkinTone, SKIN_TONE_MAP, '#FFD2B2');
  const nearestChart = findNearestChartEntry(resolvedSkinHex);
  const skinToneCode = pickExactOrDefault(
    data.skinToneCode,
    SKINTONE_CHART_LEVELS.map((l) => l.code),
    nearestChart.code
  );
  const skinUndertone = pickExactOrDefault(
    data.skinUndertone,
    SKIN_UNDERTONES,
    nearestChart.undertone
  );

  const appearancePatch: Partial<CharacterAppearance> = {
    gender: pickExactOrDefault(data.gender, GENDERS, GENDERS[0]) as Gender,
    raceEthnicity: resolvedRaceLabel,
    raceMix: parsedMix,
    bodyShape,
    bodySize,
    bodyType,
    heightCm,
    height: formatHeightCmLabel(heightCm),
    metricSizing: deriveMetricSizing(bodySize, bodyShape, bodyType, heightCm),
    facialAdjustments: { ...DEFAULT_FACIAL_ADJUSTMENTS },
    avatarStyle: PROPRIETARY_AVATAR_STYLE,
    faceShape: pickExactOrDefault(data.faceShape, FACE_SHAPES, FACE_SHAPES[0]),
    hairStyle: pickExactOrDefault(data.hairStyle, HAIR_STYLES, HAIR_STYLES[0]),
    hairLengthCm:
      typeof data.hairLengthCm === 'number' && Number.isFinite(data.hairLengthCm)
        ? clampHairLengthCm(data.hairLengthCm)
        : getDefaultHairLengthCm(
            pickExactOrDefault(data.hairStyle, HAIR_STYLES, HAIR_STYLES[0])
          ),
    hairColor: isHex(data.hairColor)
      ? data.hairColor.toUpperCase()
      : pickExactOrDefault(data.hairColor, HAIR_COLORS, HAIR_COLORS[0]),
    skinTone: rawSkinTone,
    skinToneCode,
    skinUndertone,
    eyeShape: pickExactOrDefault(data.eyeShape, EYE_SHAPES, EYE_SHAPES[0]),
    eyelidType: data.eyelidType
      ? (pickExactOrDefault(data.eyelidType, EYELID_TYPES, 'Double Eyelid') as EyelidType)
      : resolveEffectiveEyelidType({
          eyeShape: pickExactOrDefault(data.eyeShape, EYE_SHAPES, EYE_SHAPES[0]),
        }),
    eyeColor: isHex(data.eyeColor)
      ? data.eyeColor.toUpperCase()
      : pickExactOrDefault(data.eyeColor, EYE_COLORS, EYE_COLORS[3]),
    secondaryEyeColor: isHex(data.secondaryEyeColor)
      ? data.secondaryEyeColor.toUpperCase()
      : '',
    noseShape: pickExactOrDefault(data.noseShape, NOSE_SHAPES, NOSE_SHAPES[0]),
    mouthShape: pickExactOrDefault(data.mouthShape, MOUTH_SHAPES, MOUTH_SHAPES[0]),
    expression: pickExactOrDefault(data.expression, EXPRESSIONS, EXPRESSIONS[7]),
    facialHair: pickExactOrDefault(
      data.facialHair,
      FACIAL_HAIR_STYLES,
      FACIAL_HAIR_STYLES[0]
    ),
    makeupFacialHair: pickExactOrDefault(
      data.makeupFacialHair,
      MAKEUP_FACIAL_HAIR,
      MAKEUP_FACIAL_HAIR[0]
    ),
    makeupColor: isHex(data.makeupColor) ? data.makeupColor.toUpperCase() : '',
    makeupSecondaryColor: isHex(data.makeupSecondaryColor)
      ? data.makeupSecondaryColor.toUpperCase()
      : '',
  };

  const outfitPatch: Partial<CharacterOutfit> = {
    outfit: pickExactOrDefault(data.outfit, OUTFITS, OUTFITS[0]),
    outfitColor: isHex(data.outfitColor)
      ? data.outfitColor.toUpperCase()
      : pickExactOrDefault(data.outfitColor, OUTFIT_COLORS, OUTFIT_COLORS[0]),
    outfitAccentColor: isHex(data.outfitAccentColor)
      ? data.outfitAccentColor.toUpperCase()
      : undefined,
    eyewear: pickExactOrDefault(data.eyewear, EYEWEAR, 'None'),
    headwear: pickExactOrDefault(data.headwear, HEADWEAR, 'None'),
    backdropStyle: pickExactOrDefault(data.backdropStyle, BACKGROUND_STYLES, BACKGROUND_STYLES[0]),
    backdropColor: isHex(data.backdropColor) ? data.backdropColor.toUpperCase() : undefined,
    backdropSecondaryColor: isHex(data.backdropSecondaryColor)
      ? data.backdropSecondaryColor.toUpperCase()
      : undefined,
  };

  return {
    appearancePatch,
    outfitPatch,
    suggestedName: typeof data.suggestedName === 'string' ? data.suggestedName : undefined,
    suggestedStageTitle:
      typeof data.suggestedStageTitle === 'string' ? data.suggestedStageTitle : undefined,
    suggestedBio: typeof data.suggestedBio === 'string' ? data.suggestedBio : undefined,
    analysisNotes:
      typeof data.analysisNotes === 'string' && data.analysisNotes.trim()
        ? data.analysisNotes
        : `Matched humanphenotypes.net classification: ${appearancePatch.raceEthnicity}`,
  };
}

export async function generateStarWithAI(userPrompt?: string): Promise<StarProfile> {
  const data = await postJson<Record<string, any>>('/api/ai/generate-star', { userPrompt });
  const parsedMix = parseRaceMixField(data.raceMix);
  const resolvedRace = parsedMix
    ? formatRaceMixLabel(parsedMix)
    : pickExactOrDefault(
        data.raceEthnicity,
        RACES_ETHNICITIES,
        'Multiracial / Blended Phenotype'
      );

  const bodyShape = pickExactOrDefault(data.bodyShape, BODY_SHAPES, BODY_SHAPES[0]);
  const bodySize = pickExactOrDefault(data.bodySize, BODY_SIZES, BODY_SIZES[3]);
  const bodyType = pickExactOrDefault(data.bodyType, BODY_TYPES, BODY_TYPES[0]);
  const heightCm = parseHeightCm(
    typeof data.height === 'string' ? data.height : undefined,
    typeof data.heightCm === 'number' ? data.heightCm : undefined
  );

  return {
    name: data.name || 'Alex Vance',
    stageTitle: data.stageTitle || 'The Prime Time Prodigy',
    bio: data.bio || 'A natural spotlight magnet who knows how to captivate millions.',
    appearance: {
      gender: pickExactOrDefault(data.gender, GENDERS, GENDERS[0]) as Gender,
      raceEthnicity: resolvedRace,
      raceMix: parsedMix,
      bodyShape,
      bodySize,
      bodyType,
      heightCm,
      height: formatHeightCmLabel(heightCm),
      metricSizing: deriveMetricSizing(bodySize, bodyShape, bodyType, heightCm),
      facialAdjustments: { ...DEFAULT_FACIAL_ADJUSTMENTS },
      avatarStyle: PROPRIETARY_AVATAR_STYLE,
      faceShape: pickExactOrDefault(data.faceShape, FACE_SHAPES, FACE_SHAPES[0]),
      hairStyle: pickExactOrDefault(data.hairStyle, HAIR_STYLES, HAIR_STYLES[0]),
      hairLengthCm:
        typeof data.hairLengthCm === 'number' && Number.isFinite(data.hairLengthCm)
          ? clampHairLengthCm(data.hairLengthCm)
          : getDefaultHairLengthCm(
              pickExactOrDefault(data.hairStyle, HAIR_STYLES, HAIR_STYLES[0])
            ),
      hairColor: data.hairColor || HAIR_COLORS[0],
      skinTone: data.skinTone || SKIN_TONES[2],
      skinToneCode: data.skinToneCode
        ? pickExactOrDefault(
            data.skinToneCode,
            SKINTONE_CHART_LEVELS.map((l) => l.code),
            SKINTONE_CHART_LEVELS[4].code
          )
        : findNearestChartEntry(resolveHexColor(data.skinTone || SKIN_TONES[2], SKIN_TONE_MAP, '#FFD2B2')).code,
      skinUndertone: data.skinUndertone
        ? pickExactOrDefault(data.skinUndertone, SKIN_UNDERTONES, 'Neutral')
        : findNearestChartEntry(resolveHexColor(data.skinTone || SKIN_TONES[2], SKIN_TONE_MAP, '#FFD2B2')).undertone,
      eyeShape: pickExactOrDefault(data.eyeShape, EYE_SHAPES, EYE_SHAPES[0]),
      eyelidType: data.eyelidType
        ? (pickExactOrDefault(data.eyelidType, EYELID_TYPES, 'Double Eyelid') as EyelidType)
        : resolveEffectiveEyelidType({
            eyeShape: pickExactOrDefault(data.eyeShape, EYE_SHAPES, EYE_SHAPES[0]),
          }),
      eyeColor: data.eyeColor || EYE_COLORS[0],
      noseShape: pickExactOrDefault(data.noseShape, NOSE_SHAPES, NOSE_SHAPES[0]),
      mouthShape: pickExactOrDefault(data.mouthShape, MOUTH_SHAPES, MOUTH_SHAPES[0]),
      expression: pickExactOrDefault(data.expression, EXPRESSIONS, EXPRESSIONS[0]),
      facialHair: pickExactOrDefault(
        data.facialHair,
        FACIAL_HAIR_STYLES,
        FACIAL_HAIR_STYLES[0]
      ),
      makeupFacialHair: pickExactOrDefault(
        data.makeupFacialHair,
        MAKEUP_FACIAL_HAIR,
        MAKEUP_FACIAL_HAIR[0]
      ),
      makeupColor: typeof data.makeupColor === 'string' ? data.makeupColor : '',
      makeupSecondaryColor:
        typeof data.makeupSecondaryColor === 'string' ? data.makeupSecondaryColor : '',
    },
    outfit: {
      outfit: pickExactOrDefault(data.outfit, OUTFITS, OUTFITS[0]),
      outfitColor: data.outfitColor || OUTFIT_COLORS[0],
      outfitAccentColor: data.outfitAccentColor || undefined,
      eyewear: pickExactOrDefault(data.eyewear, EYEWEAR, 'None'),
      headwear: pickExactOrDefault(data.headwear, HEADWEAR, 'None'),
      backdropStyle: pickExactOrDefault(data.backdropStyle, BACKGROUND_STYLES, BACKGROUND_STYLES[0]),
      backdropColor: data.backdropColor || undefined,
      backdropSecondaryColor: data.backdropSecondaryColor || undefined,
      prop: pickExactOrDefault(data.prop, PROPS, PROPS[0]),
      badge: pickExactOrDefault(data.badge, BADGES, BADGES[0]),
    },
    skills: {
      charisma: Number(data.charisma) || 85,
      humor: Number(data.humor) || 75,
      dramatics: Number(data.dramatics) || 70,
      intelligence: Number(data.intelligence) || 80,
      musicality: Number(data.musicality) || 65,
      stunts: Number(data.stunts) || 50,
    },
    contract: {
      preferredGenre: pickExactOrDefault(data.preferredGenre, SHOW_GENRES, SHOW_GENRES[0]),
      personalityTrait: pickExactOrDefault(
        data.personalityTrait,
        PERSONALITY_TRAITS,
        PERSONALITY_TRAITS[0]
      ),
      catchphrase: data.catchphrase || CATCHPHRASES[0],
      signatureMove: pickExactOrDefault(data.signatureMove, SIGNATURE_MOVES, SIGNATURE_MOVES[0]),
      voiceTone: pickExactOrDefault(data.voiceTone, VOICE_TONES, VOICE_TONES[0]),
      fanbaseDemographic: pickExactOrDefault(
        data.fanbaseDemographic,
        FANBASE_DEMOGRAPHICS,
        FANBASE_DEMOGRAPHICS[0]
      ),
      perks:
        Array.isArray(data.perks) && data.perks.length > 0
          ? data.perks
          : [CONTRACT_PERKS[0], CONTRACT_PERKS[1]],
      baseSalaryRate: Number(data.baseSalaryRate) || 1.5,
      stamina: 100,
      morale: 100,
    },
  };
}

export function getRandomStarFallback(): StarProfile {
  const pick = <T,>(arr: T[]): T => arr[Math.floor(Math.random() * arr.length)];
  const nameFirst = [
    'Johnny',
    'Dexter',
    'Blossom',
    'Bubbles',
    'Buttercup',
    'Maya',
    'Kai',
    'Amara',
    'Mateo',
    'Priya',
    'Sora',
    'Nadia',
    'Marcus',
    'Zoe',
    'Aaliyah',
    'Tariq',
    'Elena',
    'Devon',
  ];
  const nameLast = [
    'Bravo',
    'Genius',
    'Townsville',
    'Sterling',
    'Chen-Rivera',
    'Okafor',
    'Patel',
    'Takahashi',
    'Morales',
    'Al-Mansoor',
    'Vance',
    'Nova',
    'Monroe',
  ];
  const name = `${pick(nameFirst)} ${pick(nameLast)}`;

  // 45% chance to generate a mixed-race star via Racial Mixer blending
  const shouldBeMixed = Math.random() > 0.55;
  const humanPhenotypes = HUMAN_PHENOTYPE_GROUPS.slice(0, 5).flatMap((g) => g.types);
  let raceEthnicity = pick(RACES_ETHNICITIES);
  let raceMix: RaceMixEntry[] | undefined;
  const chartLevel = pick(SKINTONE_CHART_LEVELS);
  const chartUndertone = pick([...SKIN_UNDERTONES]) as SkinUndertone;
  let skinToneCode = chartLevel.code;
  let skinUndertone: SkinUndertone = chartUndertone;
  let skinTone = getSkintoneChartHex(skinToneCode, skinUndertone);
  let hairColor = pick(HAIR_COLORS);
  let eyeColor = pick(EYE_COLORS);

  if (shouldBeMixed) {
    const count = Math.random() > 0.65 ? 3 : 2;
    const pool = [...humanPhenotypes];
    const pickedMix: RaceMixEntry[] = [];
    for (let i = 0; i < count && pool.length > 0; i++) {
      const idx = Math.floor(Math.random() * pool.length);
      pickedMix.push({
        phenotype: pool.splice(idx, 1)[0],
        percentage: Math.floor(Math.random() * 50) + 20,
      });
    }
    raceMix = normalizeRaceMix(pickedMix);
    raceEthnicity = formatRaceMixLabel(raceMix);
    const blend = computeRaceBlend(raceMix);
    skinTone = blend.skinHex;
    const nearest = findNearestChartEntry(skinTone);
    skinToneCode = nearest.code;
    skinUndertone = nearest.undertone;
    if (Math.random() > 0.3) hairColor = blend.hairHex;
    if (Math.random() > 0.3) eyeColor = blend.eyeHex;
  }

  const bodyShape = pick(BODY_SHAPES);
  const bodySize = pick(BODY_SIZES);
  const bodyType = pick(BODY_TYPES);
  const heightCm = Number(pick(HEIGHTS).replace(/\D/g, '')) || clampHeightCm(170);
  const pickedHairStyle = pick(HAIR_STYLES);
  const baseHairLength = getDefaultHairLengthCm(pickedHairStyle);
  const pickedHairLengthCm =
    baseHairLength === 0
      ? 0
      : clampHairLengthCm(baseHairLength + Math.round((Math.random() - 0.35) * 24));
  const pickedEyeShape = pick(EYE_SHAPES);
  const pickedEyelidType = pick(EYELID_TYPES);

  return {
    name,
    stageTitle: pick([
      'Townsville City Savior',
      'The Genius Lab Master',
      'The Coolest Bravo Star',
      'The Prime Time Icon',
      'The Global Spotlight Star',
      'The Runway Champion',
    ]),
    bio: `A fashion-forward, human-proportioned ZEPETO × Cartoon Network hybrid star known for unstoppable studio charisma, tailored runway style, and maximum prime-time ratings.`,
    appearance: {
      gender: pick(GENDERS),
      raceEthnicity,
      raceMix,
      bodyShape,
      bodySize,
      bodyType,
      heightCm,
      height: formatHeightCmLabel(heightCm),
      metricSizing: deriveMetricSizing(bodySize, bodyShape, bodyType, heightCm),
      facialAdjustments: { ...DEFAULT_FACIAL_ADJUSTMENTS },
      avatarStyle: PROPRIETARY_AVATAR_STYLE,
      faceShape: pick(FACE_SHAPES),
      hairStyle: pickedHairStyle,
      hairLengthCm: pickedHairLengthCm,
      hairColor,
      skinTone,
      skinToneCode,
      skinUndertone,
      eyeShape: pickedEyeShape,
      eyelidType: pickedEyelidType,
      eyeColor,
      noseShape: pick(NOSE_SHAPES),
      mouthShape: pick(MOUTH_SHAPES),
      expression: pick(EXPRESSIONS),
      facialHair: Math.random() > 0.55 ? pick(FACIAL_HAIR_STYLES) : FACIAL_HAIR_STYLES[0],
      makeupFacialHair: pick(MAKEUP_FACIAL_HAIR),
      makeupColor: Math.random() > 0.4 ? randomVibrantHex() : '',
      makeupSecondaryColor: Math.random() > 0.4 ? randomVibrantHex() : '',
    },
    outfit: {
      outfit: pick(OUTFITS),
      outfitColor: pick(OUTFIT_COLORS),
      eyewear: pick(EYEWEAR),
      headwear: pick(HEADWEAR),
      backdropStyle: pick(BACKGROUND_STYLES),
      backdropColor: pick(OUTFIT_COLORS),
      backdropSecondaryColor: pick(OUTFIT_COLORS),
      prop: pick(PROPS),
      badge: pick(BADGES),
    },
    skills: {
      charisma: Math.floor(Math.random() * 30 + 70),
      humor: Math.floor(Math.random() * 40 + 60),
      dramatics: Math.floor(Math.random() * 40 + 60),
      intelligence: Math.floor(Math.random() * 30 + 70),
      musicality: Math.floor(Math.random() * 50 + 50),
      stunts: Math.floor(Math.random() * 50 + 40),
    },
    contract: {
      preferredGenre: pick(SHOW_GENRES),
      personalityTrait: pick(PERSONALITY_TRAITS),
      catchphrase: pick(CATCHPHRASES),
      signatureMove: pick(SIGNATURE_MOVES),
      voiceTone: pick(VOICE_TONES),
      fanbaseDemographic: pick(FANBASE_DEMOGRAPHICS),
      perks: [pick(CONTRACT_PERKS), pick(CONTRACT_PERKS)],
      baseSalaryRate: parseFloat((Math.random() * 1.5 + 1).toFixed(2)),
      stamina: 100,
      morale: 100,
    },
  };
}

export async function getStylistAdvice(star: StarProfile): Promise<string> {
  const data = await postJson<{ advice: string }>('/api/ai/stylist-advice', { star });
  return (
    data.advice ||
    'Your look is sharp! Try pairing neon accents with an energetic signature move for prime time peak ratings.'
  );
}

export async function generateLiveTeleprompterScript(
  star: StarProfile,
  currentSegment: string
): Promise<string> {
  const data = await postJson<{ script: string }>('/api/ai/teleprompter', {
    star,
    currentSegment,
  });
  return (
    data.script ||
    `"${star.contract.catchphrase} Welcome live to our special segment on ${currentSegment}!"`
  );
}
