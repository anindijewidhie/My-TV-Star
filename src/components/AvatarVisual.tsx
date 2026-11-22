import React, { useId } from 'react';
import { StarProfile } from '../types';
import {
  HAIR_COLOR_MAP,
  SKIN_TONE_MAP,
  OUTFIT_COLOR_MAP,
  EYE_COLOR_MAP,
  resolveHexColor,
  adjustHex,
  getContrastInk,
} from '../utils/colorUtils';
import { computeRaceBlend } from '../data/phenotypeMixer';
import {
  clamp,
  resolveEffectiveEyelidType,
  resolveEffectiveFacialAdjustments,
  resolveEffectiveHairLengthCm,
  resolveEffectiveMetricSizing,
} from '../utils/metricSizing';
import { BackgroundSceneLayer } from './BackgroundSceneLayer';

interface AvatarVisualProps {
  profile: StarProfile;
  size?: 'xs' | 'sm' | 'md' | 'lg' | 'xl' | 'full';
  framing?: 'full' | 'portrait';
  isLive?: boolean;
  activeMoveAnimation?: boolean;
  className?: string;
}

export const AvatarVisual: React.FC<AvatarVisualProps> = ({
  profile,
  size = 'md',
  framing,
  isLive = false,
  activeMoveAnimation = false,
  className = '',
}) => {
  const uid = useId().replace(/:/g, '');
  const { appearance, outfit } = profile;

  const activeFraming: 'full' | 'portrait' =
    framing ?? (size === 'xs' || size === 'sm' ? 'portrait' : 'full');

  // Resolve ALL colors (presets + ANY Hex/RGB/HSL color)
  const skinHex = resolveHexColor(appearance.skinTone, SKIN_TONE_MAP, '#FFD2B2');
  const skinShadow = adjustHex(skinHex, -28);
  const skinHighlight = adjustHex(skinHex, 20);

  const hairHex = resolveHexColor(appearance.hairColor, HAIR_COLOR_MAP, '#FFD700');
  const hairHighlight = adjustHex(hairHex, 42);
  const hairShadow = adjustHex(hairHex, -34);

  const outfitHex = resolveHexColor(outfit.outfitColor, OUTFIT_COLOR_MAP, '#FF1E8A');
  const outfitShadow = adjustHex(outfitHex, -34);
  const outfitHighlight = adjustHex(outfitHex, 30);

  const eyeHexLeft = resolveHexColor(appearance.eyeColor, EYE_COLOR_MAP, '#FF1E8A');
  const eyeDarkLeft = adjustHex(eyeHexLeft, -40);
  const eyeLightLeft = adjustHex(eyeHexLeft, 45);

  const eyeHexRight = appearance.secondaryEyeColor
    ? resolveHexColor(appearance.secondaryEyeColor, EYE_COLOR_MAP, eyeHexLeft)
    : eyeHexLeft;
  const eyeDarkRight = adjustHex(eyeHexRight, -40);
  const eyeLightRight = adjustHex(eyeHexRight, 45);

  const accentHex = resolveHexColor(
    outfit.outfitAccentColor,
    OUTFIT_COLOR_MAP,
    outfitHex === '#141414' || outfitHex === '#18181D' ? '#00B8FF' : '#0D0D12'
  );
  const eyewearHex = resolveHexColor(outfit.eyewearColor, OUTFIT_COLOR_MAP, '#111111');
  const headwearHex = resolveHexColor(outfit.headwearColor, OUTFIT_COLOR_MAP, '#FF1E8A');
  const backdropHex = resolveHexColor(outfit.backdropColor, OUTFIT_COLOR_MAP, outfitHex);
  const backdropSecondaryHex = resolveHexColor(
    outfit.backdropSecondaryColor,
    OUTFIT_COLOR_MAP,
    '#FFD400'
  );
  const hasCustomMakeupColor = Boolean(appearance.makeupColor && appearance.makeupColor.trim());
  const hasCustomLipColor = Boolean(
    appearance.makeupSecondaryColor && appearance.makeupSecondaryColor.trim()
  );
  const makeupHex = hasCustomMakeupColor
    ? resolveHexColor(appearance.makeupColor, OUTFIT_COLOR_MAP, '#FF1E8A')
    : '';
  const makeupSecondaryHex = hasCustomLipColor
    ? resolveHexColor(appearance.makeupSecondaryColor, OUTFIT_COLOR_MAP, '#D50032')
    : '';

  const dimensionClasses = {
    xs: 'w-12 h-12',
    sm: 'w-24 h-24',
    md: activeFraming === 'portrait' ? 'w-44 h-44' : 'w-44 h-60',
    lg: activeFraming === 'portrait' ? 'w-64 h-64' : 'w-60 h-80',
    xl: activeFraming === 'portrait' ? 'w-80 h-80' : 'w-72 h-96',
    full: 'w-full h-full',
  }[size];

  // Gender & Heritage attributes
  const genderStr = appearance.gender || 'Non-Binary';
  const hasEyelashes =
    genderStr === 'Female' ||
    genderStr === 'Transgender Woman' ||
    genderStr === 'Genderfluid' ||
    genderStr === 'Bigender';
  const isMascJaw =
    genderStr === 'Male' ||
    genderStr === 'Transgender Man' ||
    (appearance.faceShape || '').includes('Johnny');

  const raceStr = appearance.raceEthnicity || 'Multiracial / Blended Phenotype';
  const raceBlend = computeRaceBlend(appearance.raceMix, raceStr);
  const almondWeight = raceBlend.almondWeight;
  const lipWeight = raceBlend.lipWeight;
  const broadFaceWeight = raceBlend.broadFaceWeight;

  // Metric Body Size, Shape, Type & Height (120 - 200 cm) + Bust/Limb/Neck + Hair Length Calculations
  const bodyShapeStr = appearance.bodyShape || 'Hourglass';
  const bodyTypeStr = appearance.bodyType || 'Balanced Hybrid';
  const metrics = resolveEffectiveMetricSizing(appearance);
  const faceAdj = resolveEffectiveFacialAdjustments(appearance);
  const hairLenCm = resolveEffectiveHairLengthCm(appearance);
  const eyelidType = resolveEffectiveEyelidType(appearance);
  const isDoubleEyelid = eyelidType === 'Double Eyelid';

  // Height scaling from 120 cm (0.78x) to 200 cm (1.04x), keeping feet anchored cleanly at y=316
  const heightNorm = (metrics.heightCm - 120) / (200 - 120); // 0 .. 1
  const heightScale = 0.78 + heightNorm * 0.26;

  // Golden-ratio ZEPETO x 90s-00s CN proportions relative to ~39-44px head width
  const shHalf = clamp((metrics.shoulderCm / 42) * 30.5, 22, 44);
  const bustHalf = clamp((metrics.bustCm / 90) * 25.5, 17.5, Math.max(43, shHalf * 1.08));
  const waHalf = clamp((metrics.waistCm / 74) * 20.5, 13.5, 42);
  const hiHalf = clamp((metrics.hipCm / 96) * 26.5, 18.5, 45);

  // Overall mass/size scale factor derived from weight relative to height
  const heightMeters = metrics.heightCm / 100;
  const bmi = metrics.weightKg / (heightMeters * heightMeters);
  const sizeScale = clamp(bmi / 22.0, 0.74, 1.48);

  let limbExtra = 0;
  let muscleDef = false;
  if (bodyTypeStr.includes('Ectomorph') || bodyTypeStr.includes('Slender') || bodyTypeStr.includes('Tall & Lanky')) {
    limbExtra = -0.9;
  } else if (bodyTypeStr.includes('Muscular') || bodyTypeStr.includes('Bodybuilder') || bodyTypeStr.includes('Swimmer')) {
    limbExtra = 2.2;
    muscleDef = true;
  } else if (bodyTypeStr.includes('Mesomorph')) {
    limbExtra = 1.1;
    muscleDef = true;
  } else if (bodyTypeStr.includes('Endomorph') || bodyTypeStr.includes('Stocky') || bodyTypeStr.includes('Lush')) {
    limbExtra = 1.9;
  }

  const shL = 110 - shHalf;
  const shR = 110 + shHalf;
  const bustL = 110 - bustHalf;
  const bustR = 110 + bustHalf;
  const waL = 110 - waHalf;
  const waR = 110 + waHalf;
  const hiL = 110 - hiHalf;
  const hiR = 110 + hiHalf;

  const legWidthTop = clamp((13.4 * sizeScale + limbExtra * 0.48) * metrics.legScale, 8.5, 24);
  const legWidthAnkle = clamp(5.9 * sizeScale * (0.7 + 0.3 * metrics.legScale), 4.3, 11.5);
  const armStrokeInner = clamp((7.8 * sizeScale + limbExtra * 0.72) * metrics.armScale, 5.4, 15.2);
  const armStrokeOuter = armStrokeInner + 5.4;

  const neckHalf = clamp(6.0 * (0.72 + sizeScale * 0.28) * metrics.neckWidth, 4.4, 12.2);
  const jawRoundness =
    (sizeScale >= 1.15 ? 3.5 : isMascJaw ? 0 : 2) + broadFaceWeight * 2.2;

  // ZEPETO × Cartoon Network Face Shape geometry scaled by adjustable headWidth & jawWidth
  const faceShapeStr = appearance.faceShape || (isMascJaw ? 'Square (Strong Chiseled Jaw)' : 'Oval (Balanced)');
  let baseTempleX = 19 + jawRoundness * 0.38;
  let baseJawX = 17 + jawRoundness * 0.52;
  let baseChinW = 7.2 + jawRoundness * 0.38;
  let headChinY = 67.5;
  let headTopY = 22.5;
  let headCheekCurve = true;

  if (faceShapeStr.includes('Round')) {
    baseTempleX = 21.5;
    baseJawX = 20.5;
    baseChinW = 11.2;
    headChinY = 66;
    headCheekCurve = true;
  } else if (faceShapeStr.includes('Square')) {
    baseTempleX = 19.5;
    baseJawX = 19.5;
    baseChinW = 12;
    headChinY = 67;
    headCheekCurve = false;
  } else if (faceShapeStr.includes('Heart')) {
    baseTempleX = 21;
    baseJawX = 14.8;
    baseChinW = 4.6;
    headChinY = 68;
  } else if (faceShapeStr.includes('Diamond')) {
    baseTempleX = 17.8;
    baseJawX = 21;
    baseChinW = 5.4;
    headChinY = 68;
  } else if (faceShapeStr.includes('Oblong')) {
    baseTempleX = 17.5;
    baseJawX = 16.5;
    baseChinW = 7.4;
    headChinY = 70;
    headTopY = 20;
  } else if (faceShapeStr.includes('Triangle / Pear')) {
    baseTempleX = 16.5;
    baseJawX = 21.5;
    baseChinW = 12.2;
    headChinY = 67;
    headCheekCurve = false;
  } else if (faceShapeStr.includes('Inverted Triangle')) {
    baseTempleX = 21.5;
    baseJawX = 15;
    baseChinW = 4.8;
    headChinY = 67;
  } else if (faceShapeStr.includes('Bravo')) {
    baseTempleX = 19;
    baseJawX = 21;
    baseChinW = 14;
    headChinY = 69;
    headCheekCurve = false;
  }

  const headTempleX = baseTempleX * faceAdj.headWidth;
  const headJawX = baseJawX * faceAdj.headWidth * (0.4 + 0.6 * faceAdj.jawWidth);
  const headChinW = baseChinW * faceAdj.jawWidth;
  const earRadius = 4.5 * faceAdj.earSize;

  const headPath = headCheekCurve
    ? `M ${110 - headTempleX},43 C ${110 - headTempleX},${headTopY} ${110 + headTempleX},${headTopY} ${110 + headTempleX},43 Q ${110 + headJawX + 1.8},56 ${110 + headChinW},${headChinY} Q 110,${headChinY + 2.5} ${110 - headChinW},${headChinY} Q ${110 - headJawX - 1.8},56 ${110 - headTempleX},43 Z`
    : `M ${110 - headTempleX},43 C ${110 - headTempleX},${headTopY} ${110 + headTempleX},${headTopY} ${110 + headTempleX},43 L ${110 + headJawX},57 L ${110 + headChinW},${headChinY} L ${110 - headChinW},${headChinY} L ${110 - headJawX},57 Z`;

  // ZEPETO × CN Eye Shape geometry + adjustable eyeSize, eyeSpacing & eyeTilt + Double/Single Eyelid
  const eyeShapeStr = appearance.eyeShape || 'Powerpuff Giant Round';
  let baseEyeRx = 6 + almondWeight * 0.6;
  let baseEyeRy = 6.8 - almondWeight * 1.1;
  let baseEyeTilt = 0;
  let baseEyeSpread = 9.2;
  let hasHoodedLid = false;
  let hasDeepSetRing = false;

  if (eyeShapeStr.includes('Powerpuff')) {
    baseEyeRx = 6.3;
    baseEyeRy = 7.0;
  } else if (eyeShapeStr.includes('Almond')) {
    baseEyeRx = 6.6;
    baseEyeRy = 5.0;
    baseEyeTilt = -5;
  } else if (eyeShapeStr.includes('Cat-Eye') || eyeShapeStr.includes('Upturned')) {
    baseEyeRx = 6.5;
    baseEyeRy = 5.0;
    baseEyeTilt = -12;
  } else if (eyeShapeStr.includes('Downturned')) {
    baseEyeRx = 6.2;
    baseEyeRy = 5.3;
    baseEyeTilt = 10;
  } else if (eyeShapeStr.includes('Hooded')) {
    baseEyeRx = 6.2;
    baseEyeRy = 5.0;
    hasHoodedLid = true;
  } else if (eyeShapeStr.includes('Monolid')) {
    baseEyeRx = 6.4;
    baseEyeRy = 4.5;
  } else if (eyeShapeStr.includes('Deep-Set')) {
    baseEyeRx = 5.8;
    baseEyeRy = 5.6;
    hasDeepSetRing = true;
  } else if (eyeShapeStr.includes('Wide-Set')) {
    baseEyeRx = 5.8;
    baseEyeRy = 6.4;
    baseEyeSpread = 10.6;
  } else if (eyeShapeStr.includes('Close-Set')) {
    baseEyeRx = 5.6;
    baseEyeRy = 5.8;
    baseEyeSpread = 7.4;
  } else if (eyeShapeStr.includes('Narrow') || eyeShapeStr.includes('Squint')) {
    baseEyeRx = 6.4;
    baseEyeRy = 3.7;
  }

  const eyeRx = clamp(baseEyeRx * faceAdj.eyeSize, 3.4, 9.8);
  const eyeRy = clamp(baseEyeRy * faceAdj.eyeSize, 2.6, 10.2);
  const eyeTilt = clamp(baseEyeTilt + faceAdj.eyeTilt, -24, 24);
  const eyeSpread = clamp(baseEyeSpread * faceAdj.eyeSpacing, 5.8, Math.max(8, headTempleX - 5));

  const leftEyeX = 110 - eyeSpread;
  const rightEyeX = 110 + eyeSpread;

  // Dynamic leg & ankle horizontal anchors aligned with hip width
  const hipStanceShift = clamp((hiHalf - 26.5) * 0.38, -3, 8);
  const leftAnkleX = 97 - hipStanceShift;
  const rightAnkleX = 123 + hipStanceShift;

  const noseShapeStr = appearance.noseShape || 'Button / Petite';
  const mouthShapeStr = appearance.mouthShape || 'Balanced Medium Lips';
  const facialHairStr = appearance.facialHair || 'Clean-Shaven / None';

  // Expression states
  const isSideEye = appearance.expression.includes('Side-Eye');
  const isWink = appearance.expression.includes('Wink');
  const isShock = appearance.expression.includes('Shock');
  const isGlare =
    appearance.expression.includes('Glare') ||
    appearance.expression.includes('Serious');
  const isEvilGrin =
    appearance.expression.includes('Evil') || appearance.expression.includes('Dexter');
  const isSmirk =
    appearance.expression.includes('Smirk') || appearance.expression.includes('Johnny');
  const isCalm =
    appearance.expression.includes('Calm') || appearance.expression.includes('Samurai');

  const hs = appearance.hairStyle;
  const ofName = outfit.outfit;
  const ew = outfit.eyewear;
  const hw = outfit.headwear;
  const mf = appearance.makeupFacialHair;
  const pr = outfit.prop;

  // Hair style matching (all 54 styles)
  const isHybridPompTail = hs.includes('Pomp-Tail') || hs.includes('Hybrid');
  const isPompadour = hs.includes('Pompadour') || hs.includes('Roll') || hs.includes('Quiff') || hs.includes('Undercut');
  const isHighTop = hs.includes('High-Top') || hs.includes('Drop Fade');
  const isLowFade = hs.includes('Low Taper') || hs.includes('Comb Over');
  const isBoxBraids = hs.includes('Braids') || hs.includes('Twists');
  const isCornrows = hs.includes('Cornrows');
  const isLocs = hs.includes('Locs');
  const isBantu = hs.includes('Bantu');
  const isSpaceBuns = hs.includes('Space Buns');
  const isChignonOrHalo = hs.includes('Chignon') || hs.includes('Halo');
  const isHijab = hs.includes('Hijab') || hs.includes('Headscarf');
  const isTurban = hs.includes('Turban') || hs.includes('Headwrap');
  const isTwoBlock = hs.includes('Two-Block') || hs.includes('Curtain Bangs');
  const isHime = hs.includes('Hime');
  const isLongStraight = hs.includes('Long Flowing Straight') || isHime;
  const isLongBob = hs.includes('French Bob') || hs.includes('Wavy Lob') || hs.includes('Wolf Cut');
  const isVoluminousCurls = hs.includes('Voluminous Curls');
  const isPonytail = hs.includes('Ponytail') || hs.includes('Big Bow');
  const isPigtails = hs.includes('Pigtails') || hs.includes('Bubbles') || hs.includes('Dee Dee');
  const isSharpCrop = hs.includes('Buttercup') || hs.includes('Shaggy') || hs.includes('Pixie');
  const isMohawk = hs.includes('Mohawk') || hs.includes('Faux Hawk') || hs.includes('Liberty Spikes');
  const isSpikes = hs.includes('Spikes') || hs.includes('Anime') || hs.includes('Mullet');
  const isTopknot = hs.includes('Topknot');
  const isSleekBangs = hs.includes('Raven') || hs.includes('Number 3');
  const isWaves = hs.includes('Waves') || hs.includes('Starfire') || hs.includes('Beach Waves');
  const isBald = hs.includes('Bald') || hs.includes('Buzz') || hs.includes('Crew Cut');
  const isAfro = hs.includes('Afro');
  const isFloppyEars = hs.includes('Courage') || hs.includes('Floppy');
  const isHood = hs.includes('Hood');

  // Metric Hair Length Mapping (0 - 120 cm -> anatomical SVG head/shoulder/waist/ankle drop)
  const isShavedZeroCm = hairLenCm === 0 && !isHijab && !isTurban && !isHood;
  const hairDropY = clamp(44 + hairLenCm * 1.95, 44, 282);
  const hairTopScale = clamp(0.42 + (Math.min(hairLenCm, 40) / 16) * 0.58, 0.42, 1.55);
  const hairWidthSpread = clamp(headTempleX + 7 + (hairLenCm / 120) * 16, 26, 46);
  const hairMidY = 44 + (hairDropY - 44) * 0.52;

  // Parametric Apparel Categories (all 35 outfit styles fit any bust/waist/hip cleanly)
  const isFullGown =
    ofName.includes('Gown') ||
    ofName.includes('Ballgown') ||
    ofName.includes('Evening Dress') ||
    ofName.includes('Hanbok') ||
    ofName.includes('Sari') ||
    ofName.includes('Cheongsam') ||
    ofName.includes('Qipao') ||
    ofName.includes('Robe') ||
    ofName.includes('Kaftan');
  const isMiniSkirtOrDress =
    ofName.includes('Dress') ||
    ofName.includes('Skirt') ||
    ofName.includes('Idol Stage') ||
    ofName.includes('Kimono') ||
    ofName.includes('Cloak');
  const isDressOrRobe = isFullGown || isMiniSkirtOrDress;
  const isCropOrExposedMidriff =
    ofName.includes('Crop') ||
    ofName.includes('Corset') ||
    ofName.includes('Sari') ||
    ofName.includes('Yoga');
  const isSleevelessTop =
    ofName.includes('Tank') ||
    ofName.includes('Gown') ||
    ofName.includes('Ballgown') ||
    ofName.includes('Sari') ||
    ofName.includes('Corset') ||
    ofName.includes('Yoga') ||
    ofName.includes('Powerpuff Heroic Dress') ||
    ofName.includes('Idol');
  const isLabCoat = ofName.includes('Lab Coat');
  const isTrenchCoat = ofName.includes('Trench');
  const isJeans = ofName.includes('Jeans') || ofName.includes('Denim');
  const isShorts = ofName.includes('Shorts');
  const isLeggingsOrTightPants =
    ofName.includes('Yoga') ||
    ofName.includes('Bodysuit') ||
    ofName.includes('Superhero');
  const isBaggyOrFlarePants =
    ofName.includes('Cargo') ||
    ofName.includes('Flare') ||
    ofName.includes('Track') ||
    ofName.includes('Jumpsuit');
  const isShortSleeveTop =
    !isSleevelessTop &&
    (ofName.includes('Tee') ||
      ofName.includes('Crop') ||
      ofName.includes('Flame Racer') ||
      ofName.includes('Apron') ||
      ofName.includes('Dashiki') ||
      ofName.includes('Cheongsam') ||
      ofName.includes('Qipao'));
  const hasLongSleeves =
    !isSleevelessTop &&
    !isShortSleeveTop &&
    (isLabCoat ||
      isTrenchCoat ||
      ofName.includes('Hoodie') ||
      ofName.includes('Kimono') ||
      ofName.includes('Jacket') ||
      ofName.includes('Bomber') ||
      ofName.includes('Puffer') ||
      ofName.includes('Tuxedo') ||
      ofName.includes('Suit') ||
      ofName.includes('Blazer') ||
      ofName.includes('Hanbok') ||
      ofName.includes('Robe') ||
      ofName.includes('Cloak') ||
      ofName.includes('Sweater') ||
      ofName.includes('Cyberpunk') ||
      ofName.includes('Bodysuit') ||
      ofName.includes('Jumpsuit'));
  const hasSleeves = hasLongSleeves || isShortSleeveTop;

  const upperGarmentFill = isLabCoat
    ? '#F8FAFC'
    : ofName.includes('Trench')
    ? '#C89D7C'
    : ofName.includes('Corset') || (ofName.includes('Denim') && !ofName.includes('Bomber') && !ofName.includes('Johnny'))
    ? '#2563EB'
    : outfitHex;
  const upperGarmentShadow = isLabCoat
    ? '#CBD5E1'
    : adjustHex(upperGarmentFill, -32);
  const upperGarmentHighlight = isLabCoat
    ? '#FFFFFF'
    : adjustHex(upperGarmentFill, 28);

  const pantsFill = isJeans
    ? '#1D4ED8'
    : ofName.includes('Tuxedo') ||
      ofName.includes('Anchor Suit') ||
      ofName.includes('Biker') ||
      ofName.includes('Yoga') ||
      ofName.includes('Cargo') ||
      ofName.includes('Cyberpunk')
    ? '#18181B'
    : isLabCoat
    ? '#4C1D95'
    : isShorts
    ? skinHex
    : isCropOrExposedMidriff || isFullGown || isMiniSkirtOrDress
    ? (ofName.includes('Hanbok') || ofName.includes('Sari') || ofName.includes('Gown') || ofName.includes('Cheongsam') ? skinHex : outfitShadow)
    : outfitShadow;

  const armFill = isLabCoat
    ? '#F8FAFC'
    : isTrenchCoat
    ? '#C89D7C'
    : hasLongSleeves
    ? upperGarmentFill
    : skinHex;
  const handFill = ofName.includes('Dexter') ? '#8A2BE2' : skinHex;

  const pupilOffsetX = isSideEye ? 1.5 : 0;

  const svgViewBox =
    activeFraming === 'portrait' ? '54 0 112 114' : '0 -16 220 350';

  const bodyTransform =
    activeFraming === 'full'
      ? `translate(110, 316) scale(1, ${heightScale.toFixed(3)}) translate(-110, -316)`
      : undefined;

  // Apparel-optimized anatomical torso path: Neck Base -> Trapezius -> Deltoid Shoulder -> Bust -> Waist -> Hip -> Pelvis
  const neckBaseL = 110 - neckHalf * 1.38;
  const neckBaseR = 110 + neckHalf * 1.38;
  const isRoundedMidsection =
    bodyShapeStr.includes('Round') ||
    bodyShapeStr.includes('Oval') ||
    bodyShapeStr.includes('Diamond');
  const torsoPath = isRoundedMidsection
    ? `M ${shL},87 Q ${(shL + neckBaseL) * 0.5},82 ${neckBaseL},79 Q 110,81 ${neckBaseR},79 Q ${(shR + neckBaseR) * 0.5},82 ${shR},87 Q ${Math.max(bustR, waR + 4)},108 ${Math.max(waR + 4, bustR - 1)},134 Q ${(Math.max(waR + 4, bustR - 1) + hiR) * 0.54},152 ${hiR},167 Q 110,171 ${hiL},167 Q ${(Math.min(waL - 4, bustL + 1) + hiL) * 0.46},152 ${Math.min(waL - 4, bustL + 1)},134 Q ${Math.min(bustL, waL - 4)},108 ${shL},87 Z`
    : `M ${shL},87 Q ${(shL + neckBaseL) * 0.5},82 ${neckBaseL},79 Q 110,81 ${neckBaseR},79 Q ${(shR + neckBaseR) * 0.5},82 ${shR},87 Q ${bustR},108 ${waR},134 Q ${(waR + hiR) * 0.52},152 ${hiR},167 Q 110,171 ${hiL},167 Q ${(waL + hiL) * 0.48},152 ${waL},134 Q ${bustL},108 ${shL},87 Z`;

  return (
    <div
      className={`relative flex items-center justify-center select-none overflow-hidden border-[3px] border-[#0D0D12] ${dimensionClasses} ${
        activeMoveAnimation ? 'animate-bounce' : ''
      } ${className}`}
    >
      {/* Dynamic Selectable Background Scene */}
      <BackgroundSceneLayer
        styleName={outfit.backdropStyle}
        primaryHex={backdropHex}
        secondaryHex={backdropSecondaryHex}
      />

      {isLive && (
        <div className="absolute top-2 left-2 bg-[#FF3300] text-white px-2.5 py-0.5 text-[10px] font-mono font-bold uppercase tracking-widest border-2 border-[#0D0D12] z-20">
          ON AIR
        </div>
      )}

      <svg
        viewBox={svgViewBox}
        className="w-full h-full relative z-10"
        xmlns="http://www.w3.org/2000/svg"
      >
        <defs>
          <clipPath id={`torso-clip-${uid}`}>
            <path d={torsoPath} />
          </clipPath>
          <clipPath id={`head-clip-${uid}`}>
            <path d={headPath} />
          </clipPath>
          <clipPath id={`left-eye-clip-${uid}`}>
            <ellipse cx={leftEyeX} cy="45" rx={eyeRx} ry={eyeRy} />
          </clipPath>
          <clipPath id={`right-eye-clip-${uid}`}>
            <ellipse cx={rightEyeX} cy="45" rx={eyeRx} ry={eyeRy} />
          </clipPath>
          {/* Proprietary ZEPETO × CN 3D-Toon Cel Gradients */}
          <radialGradient id={`skin-grad-${uid}`} cx="38%" cy="32%" r="72%">
            <stop offset="0%" stopColor={skinHighlight} />
            <stop offset="55%" stopColor={skinHex} />
            <stop offset="100%" stopColor={skinShadow} />
          </radialGradient>
          <linearGradient id={`garment-grad-${uid}`} x1="0%" y1="0%" x2="100%" y2="100%">
            <stop offset="0%" stopColor={upperGarmentHighlight} />
            <stop offset="48%" stopColor={upperGarmentFill} />
            <stop offset="100%" stopColor={upperGarmentShadow} />
          </linearGradient>
          <linearGradient id={`hair-grad-${uid}`} x1="0%" y1="0%" x2="80%" y2="100%">
            <stop offset="0%" stopColor={hairHighlight} />
            <stop offset="45%" stopColor={hairHex} />
            <stop offset="100%" stopColor={hairShadow} />
          </linearGradient>
        </defs>

        <g transform={bodyTransform}>
          {/* Ground Shadow */}
          {activeFraming === 'full' && (
            <ellipse
              cx="110"
              cy="318"
              rx={Math.min(58, 38 * sizeScale)}
              ry="7"
              fill="#0D0D12"
              opacity="0.35"
            />
          )}

          {/* ================= 1. BACK HAIR LAYER (ADJUSTABLE METRIC LENGTH 0-120 CM) ================= */}
          <g id="back-hair">
            {!isShavedZeroCm && (
              <>
                {(isPonytail || isHybridPompTail) && hairLenCm >= 4 && (
                  <>
                    <path
                      d={`M 91,34 Q ${110 - hairWidthSpread * 0.95},${hairMidY} ${110 - hairWidthSpread * 0.85},${hairDropY} Q 110,${Math.min(286, hairDropY + 8)} ${110 + hairWidthSpread * 0.85},${hairDropY} Q ${110 + hairWidthSpread * 0.95},${hairMidY} 129,34 Z`}
                      fill={hairShadow}
                      stroke="#0D0D12"
                      strokeWidth="3.4"
                      strokeLinejoin="round"
                    />
                    <path
                      d={`M 96,42 Q ${110 - hairWidthSpread * 0.45},${hairMidY} ${110 - hairWidthSpread * 0.35},${Math.max(52, hairDropY - 6)}`}
                      fill="none"
                      stroke={hairHighlight}
                      strokeWidth="2.2"
                      strokeLinecap="round"
                      opacity="0.65"
                    />
                  </>
                )}

                {(isWaves || isLongStraight || isLongBob || (!isBoxBraids && !isLocs && !isPonytail && !isHybridPompTail && !isPigtails && !isVoluminousCurls && !isAfro && !isHijab && !isTurban && !isHood && hairLenCm >= 14)) && hairLenCm >= 6 && (
                  <>
                    <path
                      d={`M 86,32 Q ${110 - hairWidthSpread - (isWaves ? 5 : 0)},${hairMidY} ${110 - hairWidthSpread * 0.88},${hairDropY} Q 110,${Math.min(286, hairDropY + (isWaves ? 10 : 5))} ${110 + hairWidthSpread * 0.88},${hairDropY} Q ${110 + hairWidthSpread + (isWaves ? 5 : 0)},${hairMidY} 134,32 Z`}
                      fill={`url(#hair-grad-${uid})`}
                      stroke="#0D0D12"
                      strokeWidth="3.4"
                      strokeLinejoin="round"
                    />
                    {hairLenCm >= 28 && (
                      <>
                        <path
                          d={`M ${110 - hairWidthSpread * 0.56},66 Q ${110 - hairWidthSpread * 0.72},${hairMidY} ${110 - hairWidthSpread * 0.62},${hairDropY - 6}`}
                          fill="none"
                          stroke={hairShadow}
                          strokeWidth="1.8"
                          strokeLinecap="round"
                          opacity="0.55"
                        />
                        <path
                          d={`M ${110 + hairWidthSpread * 0.56},66 Q ${110 + hairWidthSpread * 0.72},${hairMidY} ${110 + hairWidthSpread * 0.62},${hairDropY - 6}`}
                          fill="none"
                          stroke={hairShadow}
                          strokeWidth="1.8"
                          strokeLinecap="round"
                          opacity="0.55"
                        />
                      </>
                    )}
                  </>
                )}

                {isSpaceBuns && (
                  <>
                    <circle cx="84" cy="24" r={8.5 * clamp(hairTopScale, 0.7, 1.35)} fill={hairHex} stroke="#0D0D12" strokeWidth="3.2" />
                    <circle cx="136" cy="24" r={8.5 * clamp(hairTopScale, 0.7, 1.35)} fill={hairHex} stroke="#0D0D12" strokeWidth="3.2" />
                    <path d="M 80,21 Q 84,17 88,21" fill="none" stroke={hairHighlight} strokeWidth="2" strokeLinecap="round" />
                    <path d="M 132,21 Q 136,17 140,21" fill="none" stroke={hairHighlight} strokeWidth="2" strokeLinecap="round" />
                  </>
                )}

                {isChignonOrHalo && (
                  <>
                    <circle cx="110" cy="20" r={9.5 * clamp(hairTopScale, 0.7, 1.35)} fill={hairShadow} stroke="#0D0D12" strokeWidth="3" />
                    <ellipse cx="110" cy="68" rx={12 * clamp(hairTopScale, 0.75, 1.4)} ry={6 + Math.min(hairLenCm, 40) * 0.14} fill={hairShadow} stroke="#0D0D12" strokeWidth="3" />
                  </>
                )}

                {isVoluminousCurls && hairLenCm >= 6 && (
                  <>
                    <circle cx="110" cy="28" r={18 + Math.min(hairLenCm, 45) * 0.16} fill={hairHex} stroke="#0D0D12" strokeWidth="3.2" />
                    <circle cx="83" cy="48" r={11 + Math.min(hairLenCm, 40) * 0.12} fill={hairHex} stroke="#0D0D12" strokeWidth="3.2" />
                    <circle cx="137" cy="48" r={11 + Math.min(hairLenCm, 40) * 0.12} fill={hairHex} stroke="#0D0D12" strokeWidth="3.2" />
                    {hairDropY >= 68 && (
                      <>
                        <circle cx={110 - hairWidthSpread * 0.78} cy={Math.min(hairDropY - 8, 90)} r="13" fill={hairShadow} stroke="#0D0D12" strokeWidth="3.2" />
                        <circle cx={110 + hairWidthSpread * 0.78} cy={Math.min(hairDropY - 8, 90)} r="13" fill={hairShadow} stroke="#0D0D12" strokeWidth="3.2" />
                      </>
                    )}
                    {hairDropY >= 105 && (
                      <path
                        d={`M 84,56 Q ${110 - hairWidthSpread * 1.05},${hairMidY} ${110 - hairWidthSpread * 0.85},${hairDropY} Q 110,${hairDropY + 10} ${110 + hairWidthSpread * 0.85},${hairDropY} Q ${110 + hairWidthSpread * 1.05},${hairMidY} 136,56 Z`}
                        fill={hairShadow}
                        stroke="#0D0D12"
                        strokeWidth="3.2"
                      />
                    )}
                  </>
                )}

                {isBoxBraids && hairLenCm >= 4 && (
                  <>
                    {[78, 84, 90, 130, 136, 142].map((bx, i) => {
                      const startY = 34 + (i % 2) * 2;
                      const bLen = Math.max(14, hairDropY - startY);
                      return (
                        <g key={bx}>
                          <rect
                            x={bx - 3}
                            y={startY}
                            width="6"
                            height={bLen}
                            rx="3"
                            fill={hairHex}
                            stroke="#0D0D12"
                            strokeWidth="2.4"
                          />
                          <circle cx={bx} cy={startY + bLen} r="2.6" fill={accentHex} stroke="#0D0D12" strokeWidth="1.5" />
                        </g>
                      );
                    })}
                  </>
                )}

                {isLocs && hairLenCm >= 4 && (
                  <>
                    {[79, 86, 93, 127, 134, 141].map((lx, i) => {
                      const endY = Math.max(50, hairDropY - (i % 2) * 4);
                      const ctrlX = lx + (i < 3 ? -5 : 5);
                      return (
                        <g key={lx}>
                          <path
                            d={`M ${lx},32 Q ${ctrlX},${(32 + endY) * 0.52} ${lx + (i < 3 ? -3 : 3)},${endY}`}
                            fill="none"
                            stroke="#0D0D12"
                            strokeWidth="7.5"
                            strokeLinecap="round"
                          />
                          <path
                            d={`M ${lx},32 Q ${ctrlX},${(32 + endY) * 0.52} ${lx + (i < 3 ? -3 : 3)},${endY}`}
                            fill="none"
                            stroke={hairHex}
                            strokeWidth="4"
                            strokeLinecap="round"
                          />
                        </g>
                      );
                    })}
                  </>
                )}

                {isAfro && (
                  <>
                    <circle cx="110" cy="36" r={clamp(22 + hairLenCm * 0.32, 22, 42)} fill={hairHex} stroke="#0D0D12" strokeWidth="3.5" />
                    {hairDropY >= 100 && (
                      <path
                        d={`M 82,48 Q ${110 - hairWidthSpread * 0.95},${hairMidY} ${110 - hairWidthSpread * 0.78},${hairDropY} Q 110,${hairDropY + 8} ${110 + hairWidthSpread * 0.78},${hairDropY} Q ${110 + hairWidthSpread * 0.95},${hairMidY} 138,48 Z`}
                        fill={hairShadow}
                        stroke="#0D0D12"
                        strokeWidth="3.2"
                      />
                    )}
                  </>
                )}

                {isPigtails && hairLenCm >= 4 && (
                  <>
                    {hairLenCm <= 22 ? (
                      <>
                        <circle cx="80" cy="44" r={9 + hairLenCm * 0.25} fill={hairHex} stroke="#0D0D12" strokeWidth="3.4" />
                        <circle cx="140" cy="44" r={9 + hairLenCm * 0.25} fill={hairHex} stroke="#0D0D12" strokeWidth="3.4" />
                      </>
                    ) : (
                      <>
                        <path
                          d={`M 88,40 Q 64,${44 + (hairDropY - 44) * 0.45} 74,${hairDropY} Q 86,${hairDropY + 4} 91,56 Z`}
                          fill={hairHex}
                          stroke="#0D0D12"
                          strokeWidth="3.4"
                          strokeLinejoin="round"
                        />
                        <path
                          d={`M 132,40 Q 156,${44 + (hairDropY - 44) * 0.45} 146,${hairDropY} Q 134,${hairDropY + 4} 129,56 Z`}
                          fill={hairHex}
                          stroke="#0D0D12"
                          strokeWidth="3.4"
                          strokeLinejoin="round"
                        />
                      </>
                    )}
                    <circle cx="89" cy="42" r="3" fill={accentHex} stroke="#0D0D12" strokeWidth="2" />
                    <circle cx="131" cy="42" r="3" fill={accentHex} stroke="#0D0D12" strokeWidth="2" />
                  </>
                )}

                {isFloppyEars && (
                  <>
                    <ellipse cx="83" cy={46 + Math.min(18, hairLenCm * 0.28)} rx="6.5" ry={12 + Math.min(20, hairLenCm * 0.35)} transform={`rotate(14 83 ${46 + Math.min(18, hairLenCm * 0.28)})`} fill={hairHex} stroke="#0D0D12" strokeWidth="3.2" />
                    <ellipse cx="137" cy={46 + Math.min(18, hairLenCm * 0.28)} rx="6.5" ry={12 + Math.min(20, hairLenCm * 0.35)} transform={`rotate(-14 137 ${46 + Math.min(18, hairLenCm * 0.28)})`} fill={hairHex} stroke="#0D0D12" strokeWidth="3.2" />
                  </>
                )}
              </>
            )}

            {isHijab && (
              <path
                d={`M 80,${Math.max(80, Math.min(165, hairDropY))} Q 78,18 110,18 Q 142,18 140,${Math.max(80, Math.min(165, hairDropY))} Q 124,${Math.max(88, Math.min(174, hairDropY + 8))} 110,${Math.max(86, Math.min(172, hairDropY + 6))} Q 96,${Math.max(88, Math.min(174, hairDropY + 8))} 80,${Math.max(80, Math.min(165, hairDropY))} Z`}
                fill={hairHex}
                stroke="#0D0D12"
                strokeWidth="3.5"
                strokeLinejoin="round"
              />
            )}
            {isTurban && (
              <path
                d="M 85,46 Q 82,12 110,12 Q 138,12 135,46 Q 122,38 110,40 Q 98,38 85,46 Z"
                fill={hairHex}
                stroke="#0D0D12"
                strokeWidth="3.4"
                strokeLinejoin="round"
              />
            )}
            {isHood && (
              <path
                d="M 83,76 Q 82,16 110,16 Q 138,16 137,76 Z"
                fill={upperGarmentShadow}
                stroke="#0D0D12"
                strokeWidth="3.5"
                strokeLinejoin="round"
              />
            )}
          </g>

          {/* ================= 2. CONTOURED HUMAN LEGS & DYNAMICALLY ALIGNED FOOTWEAR ================= */}
          <g id="human-legs">
            {/* Left Leg (Hip -> Thigh -> Knee -> Calf -> Ankle) */}
            <path
              d={`M ${hiL + 1.5},164 L 109.2,164 Q ${109 - legWidthTop * 0.14},200 ${109 - legWidthTop * 0.18},232 Q ${leftAnkleX + legWidthAnkle * 1.12},264 ${
                leftAnkleX + legWidthAnkle * (isBaggyOrFlarePants ? 1.32 : 0.78)
              },298 L ${
                leftAnkleX - legWidthAnkle * (isBaggyOrFlarePants ? 1.32 : 0.78)
              },298 Q ${Math.max(46, leftAnkleX - legWidthTop * (isBaggyOrFlarePants ? 1.08 : 0.84))},262 ${Math.max(48, (hiL + leftAnkleX) * 0.5 - legWidthTop * 0.52)},232 Q ${hiL - 2},198 ${hiL + 1.5},164 Z`}
              fill={pantsFill}
              stroke="#0D0D12"
              strokeWidth="3.3"
              strokeLinejoin="round"
            />
            {/* Right Leg */}
            <path
              d={`M 110.8,164 L ${hiR - 1.5},164 Q ${hiR + 2},198 ${Math.min(172, (hiR + rightAnkleX) * 0.5 + legWidthTop * 0.52)},232 Q ${Math.min(174, rightAnkleX + legWidthTop * (isBaggyOrFlarePants ? 1.08 : 0.84))},262 ${
                rightAnkleX + legWidthAnkle * (isBaggyOrFlarePants ? 1.32 : 0.78)
              },298 L ${
                rightAnkleX - legWidthAnkle * (isBaggyOrFlarePants ? 1.32 : 0.78)
              },298 Q ${rightAnkleX - legWidthAnkle * 1.12},264 ${111 + legWidthTop * 0.18},232 Q ${111 + legWidthTop * 0.14},200 110.8,164 Z`}
              fill={pantsFill}
              stroke="#0D0D12"
              strokeWidth="3.3"
              strokeLinejoin="round"
            />

            {/* ZEPETO-Style Glossy Contour Seam for Tight Leggings / Bodysuits */}
            {isLeggingsOrTightPants && (
              <>
                <line x1={hiL + 6} y1="172" x2={leftAnkleX - 4} y2="290" stroke="#FFFFFF" strokeWidth="1.5" strokeLinecap="round" opacity="0.45" />
                <line x1={hiR - 6} y1="172" x2={rightAnkleX + 4} y2="290" stroke="#FFFFFF" strokeWidth="1.5" strokeLinecap="round" opacity="0.45" />
              </>
            )}

            {/* Athletic Track / Streetwear Side Stripes or Cargo Pockets */}
            {ofName.includes('Track') && (
              <>
                <line x1={hiL + 2} y1="168" x2={leftAnkleX - 5} y2="294" stroke={accentHex === '#0D0D12' ? '#FFFFFF' : accentHex} strokeWidth="2.4" />
                <line x1={hiR - 2} y1="168" x2={rightAnkleX + 5} y2="294" stroke={accentHex === '#0D0D12' ? '#FFFFFF' : accentHex} strokeWidth="2.4" />
              </>
            )}

            {ofName.includes('Cargo') && (
              <>
                <rect x={Math.max(48, (hiL + leftAnkleX) * 0.5 - legWidthTop * 0.78)} y="204" width="10" height="15" rx="2" fill={outfitShadow} stroke="#0D0D12" strokeWidth="2" />
                <rect x={Math.min(162, (hiR + rightAnkleX) * 0.5 + legWidthTop * 0.12)} y="204" width="10" height="15" rx="2" fill={outfitShadow} stroke="#0D0D12" strokeWidth="2" />
              </>
            )}

            {isShorts && (
              <path
                d={`M ${hiL},162 L ${hiR},162 Q ${hiR + 1},184 ${(hiR + rightAnkleX) * 0.5 + legWidthTop * 0.35},204 L ${112.5},204 L 110,180 L ${107.5},204 L ${(hiL + leftAnkleX) * 0.5 - legWidthTop * 0.35},204 Q ${hiL - 1},184 ${hiL},162 Z`}
                fill={outfitShadow}
                stroke="#0D0D12"
                strokeWidth="3.2"
                strokeLinejoin="round"
              />
            )}

            {isMiniSkirtOrDress && !isFullGown && !ofName.includes('Kimono') && !ofName.includes('Cloak') && (
              <>
                <rect x={leftAnkleX - legWidthAnkle * 0.78} y="274" width={legWidthAnkle * 1.56} height="24" fill="#FFFFFF" stroke="#0D0D12" strokeWidth="2.8" />
                <rect x={rightAnkleX - legWidthAnkle * 0.78} y="274" width={legWidthAnkle * 1.56} height="24" fill="#FFFFFF" stroke="#0D0D12" strokeWidth="2.8" />
              </>
            )}

            {/* ZEPETO × CN Footwear Matched to Outfit Category & Ankle Center */}
            {ofName.includes('Gown') || ofName.includes('Evening') || ofName.includes('Ballgown') || ofName.includes('Sari') || ofName.includes('Cheongsam') || ofName.includes('Hanbok') ? (
              <>
                <path d={`M ${leftAnkleX - 6.5},295 L ${leftAnkleX + 6.5},295 L ${leftAnkleX + 7.5},314 Q ${leftAnkleX - 5},317 ${leftAnkleX - 16},313 Q ${leftAnkleX - 16},304 ${leftAnkleX - 6.5},295 Z`} fill={accentHex} stroke="#0D0D12" strokeWidth="2.7" />
                <path d={`M ${rightAnkleX - 6.5},295 L ${rightAnkleX + 6.5},295 Q ${rightAnkleX + 16},304 ${rightAnkleX + 16},313 Q ${rightAnkleX + 5},317 ${rightAnkleX - 7.5},314 Z`} fill={accentHex} stroke="#0D0D12" strokeWidth="2.7" />
              </>
            ) : isMiniSkirtOrDress && !ofName.includes('Kimono') && !ofName.includes('Cloak') ? (
              <>
                <path d={`M ${leftAnkleX - 8.5},296 L ${leftAnkleX + 7.5},296 L ${leftAnkleX + 8.5},315 Q ${leftAnkleX - 3},318 ${leftAnkleX - 14.5},314 Q ${leftAnkleX - 16.5},303 ${leftAnkleX - 8.5},296 Z`} fill="#0D0D12" stroke="#0D0D12" strokeWidth="2.8" />
                <rect x={leftAnkleX - 12.5} y="311" width="20" height="4.8" rx="2" fill="#FFFFFF" stroke="#0D0D12" strokeWidth="1.8" />
                <path d={`M ${rightAnkleX - 7.5},296 L ${rightAnkleX + 8.5},296 Q ${rightAnkleX + 16.5},303 ${rightAnkleX + 14.5},314 Q ${rightAnkleX + 3},318 ${rightAnkleX - 8.5},315 Z`} fill="#0D0D12" stroke="#0D0D12" strokeWidth="2.8" />
                <rect x={rightAnkleX - 7.5} y="311" width="20" height="4.8" rx="2" fill="#FFFFFF" stroke="#0D0D12" strokeWidth="1.8" />
              </>
            ) : (
              <>
                <path d={`M ${leftAnkleX - 9},285 L ${leftAnkleX + 8},285 L ${leftAnkleX + 9},314 Q ${leftAnkleX - 5},318 ${leftAnkleX - 18},314 Q ${leftAnkleX - 18},302 ${leftAnkleX - 9},293 Z`} fill="#141418" stroke="#0D0D12" strokeWidth="3" strokeLinejoin="round" />
                <rect x={leftAnkleX - 15.5} y="310" width="24" height="4.2" rx="2" fill={accentHex === '#0D0D12' ? '#FFFFFF' : accentHex} stroke="#0D0D12" strokeWidth="1.5" />
                <path d={`M ${rightAnkleX - 8},285 L ${rightAnkleX + 9},285 Q ${rightAnkleX + 18},302 ${rightAnkleX + 18},314 Q ${rightAnkleX + 5},318 ${rightAnkleX - 9},314 Z`} fill="#141418" stroke="#0D0D12" strokeWidth="3" strokeLinejoin="round" />
                <rect x={rightAnkleX - 8.5} y="310" width="24" height="4.2" rx="2" fill={accentHex === '#0D0D12' ? '#FFFFFF' : accentHex} stroke="#0D0D12" strokeWidth="1.5" />
              </>
            )}
          </g>

          {/* ================= 3. SYMMETRIC ARMS, 3-MODE SLEEVES & TAILORED CUFFS ================= */}
          {(() => {
            const lShX = shL + 1.5;
            const lElX = Math.max(24, shL - 12);
            const lWrX = Math.max(22, Math.min(shL - 4, hiL - 7));
            const rShX = shR - 1.5;
            const rElX = Math.min(196, shR + 12);
            const rWrX = Math.min(198, Math.max(shR + 4, hiR + 7));
            const lShortEndX = lShX * 0.58 + lWrX * 0.42 - 4;
            const rShortEndX = rShX * 0.58 + rWrX * 0.42 + 4;
            const sleeveShortStroke = armStrokeInner + 2.2;
            const sleeveShortOuter = sleeveShortStroke + 5.2;
            const cuffColor = ofName.includes('Dexter')
              ? '#8A2BE2'
              : accentHex === '#0D0D12'
              ? upperGarmentHighlight
              : accentHex;
            return (
              <g id="human-arms">
                {/* Left Full Arm Base */}
                <path
                  d={`M ${lShX},89 Q ${lElX},126 ${lWrX},163`}
                  fill="none"
                  stroke="#0D0D12"
                  strokeWidth={armStrokeOuter}
                  strokeLinecap="round"
                />
                <path
                  d={`M ${lShX},89 Q ${lElX},126 ${lWrX},163`}
                  fill="none"
                  stroke={armFill}
                  strokeWidth={armStrokeInner}
                  strokeLinecap="round"
                />
                {/* Short / Cap Sleeve Overlay (Tees, Crops, Powerpuff, Cheongsam) */}
                {isShortSleeveTop && (
                  <>
                    <path
                      d={`M ${lShX},89 Q ${(lShX + lElX) * 0.5},105 ${lShortEndX},119`}
                      fill="none"
                      stroke="#0D0D12"
                      strokeWidth={sleeveShortOuter}
                      strokeLinecap="round"
                    />
                    <path
                      d={`M ${lShX},89 Q ${(lShX + lElX) * 0.5},105 ${lShortEndX},119`}
                      fill="none"
                      stroke={upperGarmentFill}
                      strokeWidth={sleeveShortStroke}
                      strokeLinecap="round"
                    />
                  </>
                )}
                {/* Long Sleeve Tailored Wrist Cuff */}
                {hasLongSleeves && (
                  <rect
                    x={lWrX - armStrokeInner * 0.56}
                    y="157"
                    width={armStrokeInner * 1.12}
                    height="5.5"
                    rx="2"
                    fill={cuffColor}
                    stroke="#0D0D12"
                    strokeWidth="2"
                  />
                )}
                {/* Left Sculpted Hand */}
                <ellipse
                  cx={lWrX}
                  cy="168"
                  rx={Math.max(4.4, armStrokeInner * 0.52)}
                  ry={Math.max(5.4, armStrokeInner * 0.62)}
                  fill={handFill}
                  stroke="#0D0D12"
                  strokeWidth="2.6"
                />
                <circle cx={lWrX + 3.2} cy="166" r={Math.max(1.9, armStrokeInner * 0.24)} fill={handFill} stroke="#0D0D12" strokeWidth="1.9" />

                {/* Right Full Arm Base */}
                <path
                  d={`M ${rShX},89 Q ${rElX},126 ${rWrX},163`}
                  fill="none"
                  stroke="#0D0D12"
                  strokeWidth={armStrokeOuter}
                  strokeLinecap="round"
                />
                <path
                  d={`M ${rShX},89 Q ${rElX},126 ${rWrX},163`}
                  fill="none"
                  stroke={armFill}
                  strokeWidth={armStrokeInner}
                  strokeLinecap="round"
                />
                {isShortSleeveTop && (
                  <>
                    <path
                      d={`M ${rShX},89 Q ${(rShX + rElX) * 0.5},105 ${rShortEndX},119`}
                      fill="none"
                      stroke="#0D0D12"
                      strokeWidth={sleeveShortOuter}
                      strokeLinecap="round"
                    />
                    <path
                      d={`M ${rShX},89 Q ${(rShX + rElX) * 0.5},105 ${rShortEndX},119`}
                      fill="none"
                      stroke={upperGarmentFill}
                      strokeWidth={sleeveShortStroke}
                      strokeLinecap="round"
                    />
                  </>
                )}
                {hasLongSleeves && (
                  <rect
                    x={rWrX - armStrokeInner * 0.56}
                    y="157"
                    width={armStrokeInner * 1.12}
                    height="5.5"
                    rx="2"
                    fill={cuffColor}
                    stroke="#0D0D12"
                    strokeWidth="2"
                  />
                )}
                {/* Right Sculpted Hand */}
                <ellipse
                  cx={rWrX}
                  cy="168"
                  rx={Math.max(4.4, armStrokeInner * 0.52)}
                  ry={Math.max(5.4, armStrokeInner * 0.62)}
                  fill={handFill}
                  stroke="#0D0D12"
                  strokeWidth="2.6"
                />
                <circle cx={rWrX - 3.2} cy="166" r={Math.max(1.9, armStrokeInner * 0.24)} fill={handFill} stroke="#0D0D12" strokeWidth="1.9" />
              </g>
            );
          })()}

          {/* ================= 4. APPAREL-OPTIMIZED TORSO & 35 OUTFIT SILHOUETTES ================= */}
          <g id="human-torso">
            <path
              d={torsoPath}
              fill={`url(#garment-grad-${uid})`}
              stroke="#0D0D12"
              strokeWidth="3.5"
              strokeLinejoin="round"
            />

            <g clipPath={`url(#torso-clip-${uid})`}>
              {/* Soft ZEPETO 3D Rim & Bust/Chest Volume Shading */}
              <path
                d={`M 122,78 L ${shR + 12},82 L ${hiR + 12},172 L 120,172 Z`}
                fill={upperGarmentShadow}
                opacity="0.48"
              />
              <path
                d={`M ${shL - 4},84 L ${shL + 14},80 L ${hiL + 10},172 L ${hiL - 8},172 Z`}
                fill={upperGarmentHighlight}
                opacity="0.34"
              />

              {/* Midriff Exposed Band for Crop / Corset / Sari / Yoga Sets */}
              {isCropOrExposedMidriff && (
                <rect
                  x={Math.min(waL, bustL) - 10}
                  y="122"
                  width={Math.max(waR, bustR) - Math.min(waL, bustL) + 20}
                  height="22"
                  fill={skinHex}
                  stroke="#0D0D12"
                  strokeWidth="2.4"
                />
              )}

              {/* Subtle anatomical chest / bust drape line */}
              {(muscleDef || metrics.bustCm >= 94) && !isLabCoat && !ofName.includes('Trench') && (
                <g stroke="#0D0D12" strokeWidth="1.6" opacity="0.28" fill="none">
                  <path d={`M ${110 - bustHalf * 0.58},105 Q ${110 - bustHalf * 0.25},112 109,106`} />
                  <path d={`M 111,106 Q ${110 + bustHalf * 0.25},112 ${110 + bustHalf * 0.58},105`} />
                </g>
              )}

              {/* Puffer Jacket Quilted Ribs */}
              {ofName.includes('Puffer') && (
                <g stroke="#0D0D12" strokeWidth="2.2" opacity="0.55">
                  <line x1="40" y1="98" x2="180" y2="98" />
                  <line x1="40" y1="114" x2="180" y2="114" />
                  <line x1="40" y1="130" x2="180" y2="130" />
                  <line x1="40" y1="146" x2="180" y2="146" />
                  <line x1="110" y1="78" x2="110" y2="170" />
                </g>
              )}

              {/* Hybrid ZEPETO-CN Broadcast Suit & Classic Hybrid */}
              {(ofName.includes('ZEPETO-CN') || ofName.includes('Hybrid')) && (
                <>
                  <rect x="45" y="106" width="130" height="13" fill={accentHex} stroke="#0D0D12" strokeWidth="2.6" />
                  <polygon points="97,78 110,92 123,78" fill={skinHex} stroke="#0D0D12" strokeWidth="2.6" />
                  <rect x="45" y="150" width="130" height="8" fill="#0D0D12" />
                  <rect x="103" y="148" width="14" height="12" rx="2" fill="#FFD400" stroke="#0D0D12" strokeWidth="2" />
                  {ofName.includes('ZEPETO-CN') && (
                    <circle cx="110" cy="112.5" r="4.5" fill="#FF1E8A" stroke="#0D0D12" strokeWidth="1.8" />
                  )}
                </>
              )}

              {/* Couture / Evening / Ballgown / Sequin Necklines */}
              {(ofName.includes('Gown') || ofName.includes('Evening') || ofName.includes('Sequin Jumpsuit')) && (
                <>
                  <path d={`M ${shL + 8},78 Q 110,96 ${shR - 8},78 Z`} fill={skinHex} stroke="#0D0D12" strokeWidth="2.6" />
                  <rect x="45" y="130" width="130" height="7" fill={accentHex} stroke="#0D0D12" strokeWidth="2" />
                  <circle cx="100" cy="108" r="1.4" fill="#FFFFFF" opacity="0.85" />
                  <circle cx="118" cy="115" r="1.4" fill="#FFFFFF" opacity="0.85" />
                  <circle cx="108" cy="122" r="1.4" fill="#FFFFFF" opacity="0.85" />
                </>
              )}

              {/* Y2K Denim Corset Boning */}
              {ofName.includes('Corset') && (
                <>
                  <path d="M 94,78 Q 110,95 126,78 Z" fill={skinHex} stroke="#0D0D12" strokeWidth="2.6" />
                  <line x1="101" y1="92" x2="99" y2="122" stroke="#93C5FD" strokeWidth="1.8" />
                  <line x1="119" y1="92" x2="121" y2="122" stroke="#93C5FD" strokeWidth="1.8" />
                  <line x1="110" y1="94" x2="110" y2="122" stroke="#93C5FD" strokeWidth="1.8" />
                </>
              )}

              {/* Gym Tank Scoop Neckline */}
              {(ofName.includes('Tank') || ofName.includes('Yoga')) && (
                <path d="M 93,78 Q 110,97 127,78 Z" fill={skinHex} stroke="#0D0D12" strokeWidth="2.6" />
              )}

              {/* Cultural Garments: Hanbok, Cheongsam, Sari, Dashiki */}
              {ofName.includes('Hanbok') && (
                <>
                  <path d="M 96,78 L 110,94 L 124,78" fill="#FFFFFF" stroke="#0D0D12" strokeWidth="2.6" />
                  <path d="M 110,94 L 116,128 L 109,130 Z" fill={accentHex} stroke="#0D0D12" strokeWidth="2" />
                </>
              )}

              {(ofName.includes('Cheongsam') || ofName.includes('Qipao')) && (
                <>
                  <rect x="102" y="76" width="16" height="9" rx="2" fill={upperGarmentFill} stroke="#0D0D12" strokeWidth="2.2" />
                  <path d="M 110,85 Q 124,96 122,124" fill="none" stroke={accentHex === '#0D0D12' ? '#FFD400' : accentHex} strokeWidth="2.6" strokeLinecap="round" />
                </>
              )}

              {ofName.includes('Sari') && (
                <path
                  d={`M ${shL + 4},78 L ${shL + 20},78 L ${hiR + 10},168 L ${hiR - 14},168 Z`}
                  fill={accentHex}
                  stroke="#0D0D12"
                  strokeWidth="2.4"
                />
              )}

              {(ofName.includes('Dashiki') || ofName.includes('Kaftan')) && (
                <polygon
                  points="92,78 110,118 128,78"
                  fill={accentHex === '#0D0D12' ? '#FFD400' : accentHex}
                  stroke="#0D0D12"
                  strokeWidth="2.4"
                />
              )}

              {/* Powerpuff Heroic Dress */}
              {ofName.includes('Powerpuff') && !ofName.includes('Hybrid') && (
                <>
                  <rect x="45" y="106" width="130" height="16" fill="#0D0D12" />
                  <path d="M 96,78 Q 110,89 124,78" fill={skinHex} stroke="#0D0D12" strokeWidth="3" />
                </>
              )}

              {/* Johnny Bravo Black Tee */}
              {ofName.includes('Johnny') && !ofName.includes('Hybrid') && (
                <>
                  <polygon points="96,78 110,94 124,78" fill={skinHex} stroke="#0D0D12" strokeWidth="3" />
                  <rect x="45" y="154" width="130" height="8" fill="#0D0D12" />
                  <rect x="104" y="153" width="12" height="10" fill="#CBD5E1" stroke="#0D0D12" strokeWidth="2" />
                </>
              )}

              {/* Dexter Lab Coat */}
              {isLabCoat && (
                <>
                  <polygon points="96,78 110,108 124,78" fill="#7B1FA2" stroke="#0D0D12" strokeWidth="2.8" />
                  <line x1="110" y1="108" x2="110" y2="170" stroke="#0D0D12" strokeWidth="3" />
                  <circle cx="104" cy="122" r="2.2" fill="#0D0D12" />
                  <circle cx="104" cy="138" r="2.2" fill="#0D0D12" />
                </>
              )}

              {/* Trench Coat */}
              {isTrenchCoat && (
                <>
                  <polygon points="96,78 110,104 124,78" fill="#18181B" stroke="#0D0D12" strokeWidth="2.5" />
                  <line x1="110" y1="104" x2="110" y2="170" stroke="#0D0D12" strokeWidth="2.5" />
                  <rect x="45" y="130" width="130" height="8" fill="#92400E" stroke="#0D0D12" strokeWidth="2" />
                </>
              )}

              {/* Samurai Kimono */}
              {ofName.includes('Samurai') && (
                <>
                  <path d="M 90,78 L 124,132" stroke="#0D0D12" strokeWidth="3.5" />
                  <path d="M 130,78 L 96,132" stroke="#0D0D12" strokeWidth="3.5" />
                  <rect x="45" y="132" width="130" height="12" fill={accentHex === '#0D0D12' ? '#DC2626' : accentHex} stroke="#0D0D12" strokeWidth="2.8" />
                </>
              )}

              {/* Tuxedo / Anchor Suit / Preppy Blazer */}
              {(ofName.includes('Tuxedo') || ofName.includes('Anchor Suit') || ofName.includes('Blazer')) && (
                <>
                  <polygon points="96,78 110,122 124,78" fill="#FFFFFF" stroke="#0D0D12" strokeWidth="2.8" />
                  {ofName.includes('Tuxedo') ? (
                    <path d="M 102,84 L 110,89 L 118,84 L 118,92 L 110,89 L 102,92 Z" fill="#FF1E8A" stroke="#0D0D12" strokeWidth="2" />
                  ) : (
                    <polygon points="107,84 113,84 114,114 110,120 106,114" fill="#FF1E8A" stroke="#0D0D12" strokeWidth="2" />
                  )}
                </>
              )}

              {/* Varsity Bomber */}
              {ofName.includes('Bomber') && (
                <>
                  <line x1="110" y1="80" x2="110" y2="168" stroke="#FFFFFF" strokeWidth="3" />
                  <circle cx="99" cy="104" r="6" fill={accentHex} stroke="#0D0D12" strokeWidth="2" />
                  <rect x="45" y="156" width="130" height="10" fill={accentHex} stroke="#0D0D12" strokeWidth="2" />
                </>
              )}

              {/* Ben 10 Jacket */}
              {ofName.includes('Ben 10') && (
                <>
                  <rect x="104" y="78" width="12" height="92" fill="#FFFFFF" stroke="#0D0D12" strokeWidth="2.8" />
                  <circle cx="128" cy="106" r="6" fill="#2EE652" stroke="#0D0D12" strokeWidth="2.5" />
                </>
              )}

              {/* Stripe Sweater */}
              {ofName.includes('Stripe') && (
                <>
                  <rect x="45" y="98" width="130" height="10" fill={accentHex} stroke="#0D0D12" strokeWidth="2" />
                  <rect x="45" y="120" width="130" height="10" fill={accentHex} stroke="#0D0D12" strokeWidth="2" />
                </>
              )}

              {/* Flame Shirt */}
              {ofName.includes('Flame') && (
                <path
                  d="M 60,168 L 80,126 L 96,144 L 110,114 L 124,144 L 140,126 L 160,168 Z"
                  fill="#FFD400"
                  stroke="#0D0D12"
                  strokeWidth="2.8"
                />
              )}

              {/* Hoodies */}
              {ofName.includes('Hoodie') && (
                <>
                  <path d="M 94,80 Q 110,92 126,80" fill="none" stroke="#0D0D12" strokeWidth="3" />
                  <line x1="102" y1="88" x2="102" y2="112" stroke="#FFFFFF" strokeWidth="2.5" strokeLinecap="round" />
                  <line x1="118" y1="88" x2="118" y2="112" stroke="#FFFFFF" strokeWidth="2.5" strokeLinecap="round" />
                  <rect x="86" y="126" width="48" height="22" rx="4" fill={upperGarmentShadow} stroke="#0D0D12" strokeWidth="2.5" />
                </>
              )}

              {/* Bodysuit / Cyberpunk Techwear */}
              {(ofName.includes('Bodysuit') || ofName.includes('Techwear')) && (
                <>
                  <rect x="45" y="138" width="130" height="10" fill={ofName.includes('Cyberpunk') ? '#00B8FF' : '#FFD400'} stroke="#0D0D12" strokeWidth="2.5" />
                  <circle cx="110" cy="143" r="6" fill={ofName.includes('Cyberpunk') ? '#FF1E8A' : '#00B8FF'} stroke="#0D0D12" strokeWidth="2" />
                </>
              )}

              {/* Idol Stage Look */}
              {ofName.includes('Idol') && (
                <>
                  <path d="M 96,79 L 110,95 L 124,79" fill={skinHex} stroke="#0D0D12" strokeWidth="2.8" />
                  <polygon points="110,102 112,108 119,108 113,112 115,118 110,114 105,118 107,112 101,108 108,108" fill="#FFD400" stroke="#0D0D12" strokeWidth="1.8" />
                </>
              )}

              {/* Apron */}
              {ofName.includes('Apron') && (
                <rect x="84" y="96" width="52" height="72" fill="#FFFFFF" stroke="#0D0D12" strokeWidth="2.8" />
              )}

              {/* Biker */}
              {ofName.includes('Biker') && (
                <>
                  <line x1="98" y1="80" x2="122" y2="168" stroke="#CBD5E1" strokeWidth="3" />
                  <polygon points="90,80 104,94 94,108" fill={upperGarmentShadow} stroke="#0D0D12" strokeWidth="2.5" />
                  <polygon points="130,80 116,94 126,108" fill={upperGarmentShadow} stroke="#0D0D12" strokeWidth="2.5" />
                </>
              )}

              {/* Cloak */}
              {ofName.includes('Cloak') && (
                <>
                  <path d="M 92,80 L 110,102 L 128,80" fill="#27272A" stroke="#0D0D12" strokeWidth="2.8" />
                  <circle cx="110" cy="100" r="5" fill="#FFFFFF" stroke="#0D0D12" strokeWidth="2" />
                </>
              )}
            </g>

            {/* Tailored Skirts, Ballgowns, Mermaid Gowns, Plaid Skirts, Sari, Hanbok & Coats */}
            {isFullGown ? (
              ofName.includes('Ballgown') ? (
                <path
                  d={`M ${waL},134 L ${waR},134 Q ${Math.min(182, hiR + 28)},210 ${Math.min(184, hiR + 30)},294 Q 110,308 ${Math.max(36, hiL - 30)},294 Q ${Math.max(38, hiL - 28)},210 ${waL},134 Z`}
                  fill={`url(#garment-grad-${uid})`}
                  stroke="#0D0D12"
                  strokeWidth="3.3"
                  strokeLinejoin="round"
                />
              ) : ofName.includes('Mermaid') ? (
                <path
                  d={`M ${waL},134 L ${waR},134 Q ${hiR + 4},172 ${Math.max(124, rightAnkleX + 2)},232 L ${Math.min(176, hiR + 22)},298 Q 110,306 ${Math.max(44, hiL - 22)},298 L ${Math.min(96, leftAnkleX - 2)},232 Q ${hiL - 4},172 ${waL},134 Z`}
                  fill={`url(#garment-grad-${uid})`}
                  stroke="#0D0D12"
                  strokeWidth="3.3"
                  strokeLinejoin="round"
                />
              ) : (
                <>
                  <path
                    d={`M ${waL},134 L ${waR},134 Q ${hiR + 14},210 ${Math.min(174, hiR + 18)},296 Q 110,305 ${Math.max(46, hiL - 18)},296 Q ${hiL - 14},210 ${waL},134 Z`}
                    fill={`url(#garment-grad-${uid})`}
                    stroke="#0D0D12"
                    strokeWidth="3.3"
                    strokeLinejoin="round"
                  />
                  {(ofName.includes('Sari') || ofName.includes('Cheongsam') || ofName.includes('Hanbok')) && (
                    <rect
                      x={Math.max(50, hiL - 14)}
                      y="282"
                      width={Math.min(120, hiR - hiL + 28)}
                      height="10"
                      rx="3"
                      fill={accentHex === '#0D0D12' ? '#FFD400' : accentHex}
                      stroke="#0D0D12"
                      strokeWidth="2.2"
                    />
                  )}
                </>
              )
            ) : isMiniSkirtOrDress ? (
              <>
                <path
                  d={`M ${waL},134 L ${waR},134 Q ${hiR + 8},170 ${Math.min(168, hiR + 14)},206 Q 110,213 ${Math.max(52, hiL - 14)},206 Q ${hiL - 8},170 ${waL},134 Z`}
                  fill={ofName.includes('Plaid') ? accentHex : `url(#garment-grad-${uid})`}
                  stroke="#0D0D12"
                  strokeWidth="3.3"
                  strokeLinejoin="round"
                />
                {ofName.includes('Plaid') && (
                  <g stroke="#0D0D12" strokeWidth="1.4" opacity="0.45">
                    <line x1={waL + 4} y1="158" x2={hiR + 8} y2="158" />
                    <line x1={hiL - 6} y1="184" x2={hiR + 11} y2="184" />
                    <line x1="98" y1="136" x2="90" y2="208" />
                    <line x1="110" y1="136" x2="110" y2="210" />
                    <line x1="122" y1="136" x2="130" y2="208" />
                  </g>
                )}
              </>
            ) : null}

            {(isLabCoat || isTrenchCoat) && (
              <path
                d={`M ${hiL},152 L ${hiR},152 L ${Math.min(168, hiR + 7)},${isTrenchCoat ? 248 : 212} L 113,${isTrenchCoat ? 248 : 212} L 110,168 L 107,${isTrenchCoat ? 248 : 212} L ${Math.max(52, hiL - 7)},${isTrenchCoat ? 248 : 212} Z`}
                fill={isLabCoat ? '#F8FAFC' : '#C89D7C'}
                stroke="#0D0D12"
                strokeWidth="3.3"
                strokeLinejoin="round"
              />
            )}

            <path
              d={torsoPath}
              fill="none"
              stroke="#0D0D12"
              strokeWidth="3.3"
              strokeLinejoin="round"
            />

            {/* Sculpted Anatomical Neck & Collarbone */}
            <path
              d={`M ${110 - neckHalf * 0.92},64 L ${110 + neckHalf * 0.92},64 Q ${110 + neckHalf * 1.12},75 ${110 + neckHalf * 1.45},80 Q 110,83 ${110 - neckHalf * 1.45},80 Q ${110 - neckHalf * 1.12},75 ${110 - neckHalf * 0.92},64 Z`}
              fill={skinHex}
              stroke="#0D0D12"
              strokeWidth="3.1"
              strokeLinejoin="round"
            />
            <path
              d={`M ${110 - neckHalf * 0.85},66 L ${110 + neckHalf * 0.85},66 L ${110 + neckHalf * 0.96},72 Q 110,76 ${110 - neckHalf * 0.96},72 Z`}
              fill={skinShadow}
              opacity="0.72"
            />
            <path
              d={`M ${110 - neckHalf * 1.55},82 Q 110,85 ${110 + neckHalf * 1.55},82`}
              fill="none"
              stroke="#0D0D12"
              strokeWidth="1.2"
              opacity="0.28"
              strokeLinecap="round"
            />
          </g>

          {/* ================= 5. PROPRIETARY ZEPETO × CARTOON NETWORK HEAD & SCULPTED EARS ================= */}
          <g id="hybrid-head">
            <ellipse cx={109 - headTempleX} cy="46" rx={earRadius * 0.88} ry={earRadius * 1.08} fill={skinHex} stroke="#0D0D12" strokeWidth="2.9" />
            <ellipse cx={111 + headTempleX} cy="46" rx={earRadius * 0.88} ry={earRadius * 1.08} fill={skinHex} stroke="#0D0D12" strokeWidth="2.9" />
            <path d={`M ${109 - headTempleX + earRadius * 0.2},43.8 Q ${109 - headTempleX - earRadius * 0.35},46 ${109 - headTempleX + earRadius * 0.1},48.5`} fill="none" stroke={skinShadow} strokeWidth="1.6" strokeLinecap="round" />
            <path d={`M ${111 + headTempleX - earRadius * 0.2},43.8 Q ${111 + headTempleX + earRadius * 0.35},46 ${111 + headTempleX - earRadius * 0.1},48.5`} fill="none" stroke={skinShadow} strokeWidth="1.6" strokeLinecap="round" />

            <path
              d={headPath}
              fill={`url(#skin-grad-${uid})`}
              stroke="#0D0D12"
              strokeWidth="3.5"
              strokeLinejoin="round"
            />

            <g clipPath={`url(#head-clip-${uid})`}>
              <path
                d={`M ${110 + headTempleX * 0.58},26 C ${110 + headTempleX * 0.96},36 ${110 + headTempleX * 0.98},46 ${110 + headJawX * 0.88},58 L ${110 + headChinW * 0.9},68 L 111,68 C ${110 + headJawX * 0.58},60 ${110 + headTempleX * 0.72},46 ${110 + headTempleX * 0.58},26 Z`}
                fill={skinShadow}
                opacity="0.38"
              />
              <ellipse cx="99" cy="34" rx="5.8" ry="3.2" transform="rotate(-20 99 34)" fill={skinHighlight} opacity="0.55" />
            </g>

            <path
              d={headPath}
              fill="none"
              stroke="#0D0D12"
              strokeWidth="3.5"
              strokeLinejoin="round"
            />

            <path d="M 108.5,64 Q 110,62.5 111.5,64" fill="none" stroke="#0D0D12" strokeWidth="1.6" strokeLinecap="round" opacity="0.55" />
          </g>

          {/* ================= 6. MAKEUP & FACIAL HAIR ================= */}
          <g id="makeup-under">
            {mf.includes('Goggles Tan') && (
              <rect x="94" y="38" width="32" height="12" rx="5" fill={skinHighlight} opacity="0.85" />
            )}

            {/* Classic Matte / Foundation & Blush */}
            {mf.includes('Classic Matte') && (
              <>
                <ellipse cx="110" cy="31" rx="7" ry="2.6" fill={skinHighlight} opacity="0.45" />
                <ellipse cx="97" cy="54" rx="3.4" ry="1.8" fill={makeupHex || '#F48FB1'} opacity="0.42" />
                <ellipse cx="123" cy="54" rx="3.4" ry="1.8" fill={makeupHex || '#F48FB1'} opacity="0.42" />
              </>
            )}

            {/* Hollywood Red / Bold Lip cheek tint */}
            {(mf.includes('Hollywood') || mf.includes('Bold Lip')) && (
              <>
                <ellipse cx="97" cy="53.5" rx="3.4" ry="1.9" fill={makeupHex || '#FB7185'} opacity="0.52" />
                <ellipse cx="123" cy="53.5" rx="3.4" ry="1.9" fill={makeupHex || '#FB7185'} opacity="0.52" />
              </>
            )}

            {/* Soft Glam & Shimmer Cut Crease */}
            {mf.includes('Soft Glam') && (
              <>
                <ellipse cx={leftEyeX} cy="42.5" rx={eyeRx + 1.4} ry={eyeRy * 0.75} fill={makeupHex || '#F472B6'} opacity="0.42" />
                <ellipse cx={rightEyeX} cy="42.5" rx={eyeRx + 1.4} ry={eyeRy * 0.75} fill={makeupHex || '#F472B6'} opacity="0.42" />
                <ellipse cx="96" cy="53.5" rx="3.8" ry="1.8" fill={makeupHex || '#FB7185'} opacity="0.5" />
                <ellipse cx="124" cy="53.5" rx="3.8" ry="1.8" fill={makeupHex || '#FB7185'} opacity="0.5" />
                <circle cx="95" cy="51.5" r="0.7" fill="#FFFFFF" opacity="0.85" />
                <circle cx="125" cy="51.5" r="0.7" fill="#FFFFFF" opacity="0.85" />
              </>
            )}

            {/* Townsville Hero Rosy Blush */}
            {(mf.includes('Rosy') || mf.includes('Blush') || (mf.includes('Natural') && hasCustomMakeupColor)) && (
              <>
                <ellipse cx="97" cy="54" rx="3.6" ry="2.1" fill={makeupHex || '#FF5C8D'} opacity="0.68" />
                <ellipse cx="123" cy="54" rx="3.6" ry="2.1" fill={makeupHex || '#FF5C8D'} opacity="0.68" />
              </>
            )}

            {/* Sun-Kissed Draping Blush & Bronzer */}
            {mf.includes('Sun-Kissed') && (
              <>
                <path
                  d="M 91,48 Q 97,55 104,52"
                  fill="none"
                  stroke={makeupHex || '#FB923C'}
                  strokeWidth="3.8"
                  strokeLinecap="round"
                  opacity="0.58"
                />
                <path
                  d="M 129,48 Q 123,55 116,52"
                  fill="none"
                  stroke={makeupHex || '#FB923C'}
                  strokeWidth="3.8"
                  strokeLinecap="round"
                  opacity="0.58"
                />
                <ellipse cx="110" cy="50.5" rx="3.2" ry="1.5" fill={makeupHex || '#FB923C'} opacity="0.45" />
              </>
            )}

            {/* Highlighter & Dewy Glow / Glass-Skin */}
            {(mf.includes('Highlighter') || mf.includes('Dewy') || mf.includes('Glass-Skin') || mf.includes('Editorial')) && (
              <>
                <ellipse cx="96" cy="51.5" rx="3.4" ry="1.4" fill={makeupHex || '#FFFBEB'} opacity="0.78" />
                <ellipse cx="124" cy="51.5" rx="3.4" ry="1.4" fill={makeupHex || '#FFFBEB'} opacity="0.78" />
                <line x1="110" y1="45" x2="110" y2="51" stroke="#FFFFFF" strokeWidth="1.2" strokeLinecap="round" opacity="0.7" />
                <circle cx="95" cy="50.5" r="0.85" fill="#FFFFFF" />
                <circle cx="125" cy="50.5" r="0.85" fill="#FFFFFF" />
              </>
            )}

            {/* Editorial Contour & Highlight / Avant-Garde */}
            {(mf.includes('Editorial Contour') || mf.includes('Avant-Garde') || mf.includes('Gothic')) && (
              <>
                <path d="M 92,49 L 99,56" fill="none" stroke={makeupHex || adjustHex(skinShadow, -22)} strokeWidth="2.2" strokeLinecap="round" opacity="0.55" />
                <path d="M 128,49 L 121,56" fill="none" stroke={makeupHex || adjustHex(skinShadow, -22)} strokeWidth="2.2" strokeLinecap="round" opacity="0.55" />
              </>
            )}

            {/* Smoky Prime-Time Eyeshadow */}
            {(mf.includes('Smoky') || mf.includes('Avant-Garde')) && (
              <>
                <ellipse cx={leftEyeX} cy="43.5" rx={eyeRx + 2.0} ry={eyeRy + 1.4} fill={makeupHex || '#27272A'} opacity="0.42" />
                <ellipse cx={rightEyeX} cy="43.5" rx={eyeRx + 2.0} ry={eyeRy + 1.4} fill={makeupHex || '#27272A'} opacity="0.42" />
              </>
            )}

            {/* K-Pop Aegyo-Sal & Peach Tint */}
            {mf.includes('Aegyo-Sal') && (
              <>
                <ellipse cx="97" cy="53.5" rx="3.5" ry="2" fill={makeupHex || '#FDA4AF'} opacity="0.62" />
                <ellipse cx="123" cy="53.5" rx="3.5" ry="2" fill={makeupHex || '#FDA4AF'} opacity="0.62" />
                <path
                  d={`M ${leftEyeX - eyeRx * 0.7},${45 + eyeRy + 1.3} Q ${leftEyeX},${45 + eyeRy + 2.4} ${leftEyeX + eyeRx * 0.7},${45 + eyeRy + 1.3}`}
                  fill="none"
                  stroke={makeupHex || '#FFF1F2'}
                  strokeWidth="1.6"
                  strokeLinecap="round"
                  opacity="0.85"
                />
                <path
                  d={`M ${rightEyeX - eyeRx * 0.7},${45 + eyeRy + 1.3} Q ${rightEyeX},${45 + eyeRy + 2.4} ${rightEyeX + eyeRx * 0.7},${45 + eyeRy + 1.3}`}
                  fill="none"
                  stroke={makeupHex || '#FFF1F2'}
                  strokeWidth="1.6"
                  strokeLinecap="round"
                  opacity="0.85"
                />
              </>
            )}

            {/* Freckles */}
            {mf.includes('Freckles') && (
              <g fill={makeupHex || '#8D5524'} opacity="0.78">
                <circle cx="96" cy="52" r="0.8" />
                <circle cx="99" cy="54" r="0.8" />
                <circle cx="101" cy="52.5" r="0.8" />
                <circle cx="119" cy="52.5" r="0.8" />
                <circle cx="121" cy="54" r="0.8" />
                <circle cx="124" cy="52" r="0.8" />
              </g>
            )}

            {/* Avant-Garde Stage Drag Glam Sparkles */}
            {mf.includes('Drag Glam') && (
              <>
                <polygon points="94,52 95,54 97,54 95.5,55.2 96,57 94,55.8 92,57 92.5,55.2 91,54 93,54" fill={makeupSecondaryHex || '#FFD400'} stroke="#0D0D12" strokeWidth="0.6" />
                <polygon points="126,52 127,54 129,54 127.5,55.2 128,57 126,55.8 124,57 124.5,55.2 123,54 125,54" fill={makeupSecondaryHex || '#FFD400'} stroke="#0D0D12" strokeWidth="0.6" />
              </>
            )}

            {/* Hero Dominator Mask / Face Paint */}
            {mf.includes('Dominator') && (
              <path
                d="M 93,41 L 104,39 L 108,45 L 112,45 L 116,39 L 127,41 L 124,49 L 113,48 L 110,44 L 107,48 L 96,49 Z"
                fill={makeupHex || accentHex}
                stroke={makeupSecondaryHex || '#0D0D12'}
                strokeWidth="1.5"
              />
            )}

            {/* Cyber Glow Neon Face Liners */}
            {mf.includes('Cyber Glow') && (
              <>
                <path d="M 94,52 L 99,52 L 102,55" fill="none" stroke={makeupHex || '#00B8FF'} strokeWidth="1.8" strokeLinecap="round" />
                <path d="M 126,52 L 121,52 L 118,55" fill="none" stroke={makeupSecondaryHex || makeupHex || '#FF1E8A'} strokeWidth="1.8" strokeLinecap="round" />
              </>
            )}

            {/* Standalone Facial Hair + Legacy Makeup/Facial Hair Fallback */}
            {(facialHairStr.includes('Stubble') || (facialHairStr.includes('Clean-Shaven') && mf.includes('Stubble'))) && (
              <g fill="#0D0D12" opacity="0.35">
                <circle cx="97" cy="58" r="0.8" />
                <circle cx="100" cy="61" r="0.8" />
                <circle cx="104" cy="63" r="0.8" />
                <circle cx="110" cy="64" r="0.8" />
                <circle cx="116" cy="63" r="0.8" />
                <circle cx="120" cy="61" r="0.8" />
                <circle cx="123" cy="58" r="0.8" />
              </g>
            )}
            {(facialHairStr.includes('Full Sculpted Beard') || (facialHairStr.includes('Clean-Shaven') && mf.includes('Full Sculpted Beard'))) && (
              <path
                d="M 93,51 Q 95,68 110,69 Q 125,68 127,51 L 124,57 Q 117,61 110,59 Q 103,61 96,57 Z"
                fill={hairHex}
                stroke="#0D0D12"
                strokeWidth="2.2"
                strokeLinejoin="round"
              />
            )}
            {facialHairStr.includes('Viking') && (
              <path
                d="M 92,50 Q 93,74 110,83 Q 127,74 128,50 L 123,56 Q 116,60 110,58 Q 104,60 97,56 Z"
                fill={hairHex}
                stroke="#0D0D12"
                strokeWidth="2.4"
                strokeLinejoin="round"
              />
            )}
            {facialHairStr.includes('Goatee') && !facialHairStr.includes('Circle') && (
              <path
                d="M 104,60 Q 110,70 116,60 Q 110,62 104,60 Z"
                fill={hairHex}
                stroke="#0D0D12"
                strokeWidth="1.9"
                strokeLinejoin="round"
              />
            )}
            {facialHairStr.includes('Circle Beard') && (
              <path
                d="M 101,56 Q 110,53 119,56 Q 121,67 110,68 Q 99,67 101,56 Z"
                fill="none"
                stroke={hairHex}
                strokeWidth="3.2"
                strokeLinejoin="round"
              />
            )}
            {facialHairStr.includes('Van Dyke') && (
              <path
                d="M 105,61 L 115,61 L 110,70 Z"
                fill={hairHex}
                stroke="#0D0D12"
                strokeWidth="1.8"
                strokeLinejoin="round"
              />
            )}
            {facialHairStr.includes('Soul Patch') && (
              <polygon points="108.5,61.5 111.5,61.5 110,66" fill={hairHex} stroke="#0D0D12" strokeWidth="1.3" />
            )}
            {facialHairStr.includes('Chin Strap') && (
              <path
                d="M 92,47 L 95,58 L 103,66 L 117,66 L 125,58 L 128,47"
                fill="none"
                stroke={hairHex}
                strokeWidth="2.8"
                strokeLinecap="round"
                strokeLinejoin="round"
              />
            )}
            {facialHairStr.includes('Mutton Chops') && (
              <>
                <path d="M 91,47 L 93,58 L 100,62 L 99,55 L 94,48 Z" fill={hairHex} stroke="#0D0D12" strokeWidth="1.8" strokeLinejoin="round" />
                <path d="M 129,47 L 127,58 L 120,62 L 121,55 L 126,48 Z" fill={hairHex} stroke="#0D0D12" strokeWidth="1.8" strokeLinejoin="round" />
              </>
            )}
            {facialHairStr.includes('Sideburns') && (
              <>
                <rect x="90.5" y="42" width="3.2" height="11" rx="1.5" fill={hairHex} stroke="#0D0D12" strokeWidth="1.4" />
                <rect x="126.3" y="42" width="3.2" height="11" rx="1.5" fill={hairHex} stroke="#0D0D12" strokeWidth="1.4" />
              </>
            )}
          </g>

          {/* ================= 7. PPG-INSPIRED LUMINOUS EYES & NOSE ================= */}
          <g id="hybrid-eyes">
            {hasDeepSetRing && (
              <>
                <ellipse cx={leftEyeX} cy="45.5" rx={eyeRx + 1.5} ry={eyeRy + 1.3} fill={skinShadow} opacity="0.55" />
                <ellipse cx={rightEyeX} cy="45.5" rx={eyeRx + 1.5} ry={eyeRy + 1.3} fill={skinShadow} opacity="0.55" />
              </>
            )}

            {(mf.includes('Eyeliner') || mf.includes('Cut-Crease') || mf.includes('Cut Crease') || mf.includes('Drag Glam') || mf.includes('Hollywood')) && (
              <>
                <path
                  d={`M ${leftEyeX - eyeRx - 2.4},40.5 L ${leftEyeX - eyeRx + 2.2},43 L ${leftEyeX - eyeRx + 1},46 Z`}
                  fill={mf.includes('Graphic') ? (makeupHex || '#00B8FF') : (makeupHex || '#0D0D12')}
                />
                <path
                  d={`M ${rightEyeX + eyeRx + 2.4},40.5 L ${rightEyeX + eyeRx - 2.2},43 L ${rightEyeX + eyeRx - 1},46 Z`}
                  fill={mf.includes('Graphic') ? (makeupHex || '#00B8FF') : (makeupHex || '#0D0D12')}
                />
                {(mf.includes('Graphic') || mf.includes('Cut Crease') || mf.includes('Drag Glam')) && (
                  <>
                    <path
                      d={`M ${leftEyeX - eyeRx},40 Q ${leftEyeX},36 ${leftEyeX + eyeRx},40`}
                      fill="none"
                      stroke={makeupHex || '#00B8FF'}
                      strokeWidth="1.8"
                      strokeLinecap="round"
                    />
                    <path
                      d={`M ${rightEyeX - eyeRx},40 Q ${rightEyeX},36 ${rightEyeX + eyeRx},40`}
                      fill="none"
                      stroke={makeupHex || '#00B8FF'}
                      strokeWidth="1.8"
                      strokeLinecap="round"
                    />
                  </>
                )}
              </>
            )}

            {hasEyelashes && (
              <>
                <line x1={leftEyeX - 5} y1="40" x2={leftEyeX - 8} y2="37.5" stroke="#0D0D12" strokeWidth="2" strokeLinecap="round" />
                <line x1={rightEyeX + 5} y1="40" x2={rightEyeX + 8} y2="37.5" stroke="#0D0D12" strokeWidth="2" strokeLinecap="round" />
              </>
            )}

            {/* Left Eye with Clipped PPG×ZEPETO Iris + Double / Single Eyelid */}
            <g transform={eyeTilt !== 0 ? `rotate(${eyeTilt} ${leftEyeX} 45)` : undefined}>
              <ellipse
                cx={leftEyeX}
                cy="45"
                rx={eyeRx}
                ry={eyeRy}
                fill="#FFFFFF"
              />
              <g clipPath={`url(#left-eye-clip-${uid})`}>
                <circle cx={leftEyeX + 0.4 + pupilOffsetX} cy="45" r={Math.min(4.4, eyeRy * 0.72)} fill={eyeDarkLeft} />
                <circle cx={leftEyeX + 0.4 + pupilOffsetX} cy="45" r={Math.min(3.5, eyeRy * 0.58)} fill={eyeHexLeft} />
                <path
                  d={`M ${leftEyeX - 2 + pupilOffsetX},46.8 A 2.5,2.5 0 0 0 ${leftEyeX + 2.4 + pupilOffsetX},46.8`}
                  fill="none"
                  stroke={eyeLightLeft}
                  strokeWidth="1.2"
                  strokeLinecap="round"
                />
                <circle cx={leftEyeX + 0.4 + pupilOffsetX} cy="45" r={Math.min(1.8, eyeRy * 0.32)} fill="#0D0D12" />
                <circle cx={leftEyeX - 1.4 + pupilOffsetX} cy="42.8" r="1.45" fill="#FFFFFF" />
                <circle cx={leftEyeX + 2.0 + pupilOffsetX} cy="46.4" r="0.75" fill="#FFFFFF" />
                {hasHoodedLid && (
                  <path
                    d={`M ${leftEyeX - eyeRx - 1},37 L ${leftEyeX + eyeRx + 1},37 L ${leftEyeX + eyeRx + 1},42.4 Q ${leftEyeX},39.2 ${leftEyeX - eyeRx - 1},42.4 Z`}
                    fill={skinHex}
                    opacity="0.92"
                  />
                )}
              </g>
              <ellipse
                cx={leftEyeX}
                cy="45"
                rx={eyeRx}
                ry={eyeRy}
                fill="none"
                stroke="#0D0D12"
                strokeWidth={isDoubleEyelid ? '2.3' : '2.5'}
              />
              {isDoubleEyelid ? (
                <>
                  <path
                    d={`M ${leftEyeX - eyeRx * 0.86},${45 - eyeRy - 0.7} Q ${leftEyeX},${45 - eyeRy - 2.9} ${leftEyeX + eyeRx * 0.86},${45 - eyeRy - 0.7}`}
                    fill="none"
                    stroke={skinShadow}
                    strokeWidth="2.4"
                    opacity="0.45"
                    strokeLinecap="round"
                  />
                  <path
                    d={`M ${leftEyeX - eyeRx * 0.84},${45 - eyeRy - 0.8} Q ${leftEyeX},${45 - eyeRy - 3.0} ${leftEyeX + eyeRx * 0.84},${45 - eyeRy - 0.8}`}
                    fill="none"
                    stroke="#0D0D12"
                    strokeWidth={hasHoodedLid ? '1.5' : '1.3'}
                    opacity="0.78"
                    strokeLinecap="round"
                  />
                </>
              ) : (
                <>
                  <path
                    d={`M ${leftEyeX - eyeRx * 0.85},${45 - eyeRy - 0.4} Q ${leftEyeX},${45 - eyeRy - 1.5} ${leftEyeX + eyeRx * 0.88},${45 - eyeRy + 0.6}`}
                    fill="none"
                    stroke={skinHighlight}
                    strokeWidth="2.0"
                    opacity="0.48"
                    strokeLinecap="round"
                  />
                  <path
                    d={`M ${leftEyeX + eyeRx * 0.72},44.0 Q ${leftEyeX + eyeRx * 1.02},45.6 ${leftEyeX + eyeRx * 0.78},47.0`}
                    fill="none"
                    stroke="#0D0D12"
                    strokeWidth="1.25"
                    opacity="0.65"
                    strokeLinecap="round"
                  />
                </>
              )}
            </g>

            {/* Right Eye (supports Heterochromia secondaryEyeColor + Double / Single Eyelid) */}
            {isWink ? (
              <path d={`M ${rightEyeX - 5.5},46 Q ${rightEyeX},40 ${rightEyeX + 5.5},46`} fill="none" stroke="#0D0D12" strokeWidth="2.8" strokeLinecap="round" />
            ) : (
              <g transform={eyeTilt !== 0 ? `rotate(${-eyeTilt} ${rightEyeX} 45)` : undefined}>
                <ellipse
                  cx={rightEyeX}
                  cy="45"
                  rx={eyeRx}
                  ry={eyeRy}
                  fill="#FFFFFF"
                />
                <g clipPath={`url(#right-eye-clip-${uid})`}>
                  <circle cx={rightEyeX - 0.4 + pupilOffsetX} cy="45" r={Math.min(4.4, eyeRy * 0.72)} fill={eyeDarkRight} />
                  <circle cx={rightEyeX - 0.4 + pupilOffsetX} cy="45" r={Math.min(3.5, eyeRy * 0.58)} fill={eyeHexRight} />
                  <path
                    d={`M ${rightEyeX - 2.4 + pupilOffsetX},46.8 A 2.5,2.5 0 0 0 ${rightEyeX + 2 + pupilOffsetX},46.8`}
                    fill="none"
                    stroke={eyeLightRight}
                    strokeWidth="1.2"
                    strokeLinecap="round"
                  />
                  <circle cx={rightEyeX - 0.4 + pupilOffsetX} cy="45" r={Math.min(1.8, eyeRy * 0.32)} fill="#0D0D12" />
                  <circle cx={rightEyeX - 2.1 + pupilOffsetX} cy="42.8" r="1.45" fill="#FFFFFF" />
                  <circle cx={rightEyeX + 1.4 + pupilOffsetX} cy="46.4" r="0.75" fill="#FFFFFF" />
                  {hasHoodedLid && (
                    <path
                      d={`M ${rightEyeX - eyeRx - 1},37 L ${rightEyeX + eyeRx + 1},37 L ${rightEyeX + eyeRx + 1},42.4 Q ${rightEyeX},39.2 ${rightEyeX - eyeRx - 1},42.4 Z`}
                      fill={skinHex}
                      opacity="0.92"
                    />
                  )}
                </g>
                <ellipse
                  cx={rightEyeX}
                  cy="45"
                  rx={eyeRx}
                  ry={eyeRy}
                  fill="none"
                  stroke="#0D0D12"
                  strokeWidth={isDoubleEyelid ? '2.3' : '2.5'}
                />
                {isDoubleEyelid ? (
                  <>
                    <path
                      d={`M ${rightEyeX - eyeRx * 0.86},${45 - eyeRy - 0.7} Q ${rightEyeX},${45 - eyeRy - 2.9} ${rightEyeX + eyeRx * 0.86},${45 - eyeRy - 0.7}`}
                      fill="none"
                      stroke={skinShadow}
                      strokeWidth="2.4"
                      opacity="0.45"
                      strokeLinecap="round"
                    />
                    <path
                      d={`M ${rightEyeX - eyeRx * 0.84},${45 - eyeRy - 0.8} Q ${rightEyeX},${45 - eyeRy - 3.0} ${rightEyeX + eyeRx * 0.84},${45 - eyeRy - 0.8}`}
                      fill="none"
                      stroke="#0D0D12"
                      strokeWidth={hasHoodedLid ? '1.5' : '1.3'}
                      opacity="0.78"
                      strokeLinecap="round"
                    />
                  </>
                ) : (
                  <>
                    <path
                      d={`M ${rightEyeX - eyeRx * 0.88},${45 - eyeRy + 0.6} Q ${rightEyeX},${45 - eyeRy - 1.5} ${rightEyeX + eyeRx * 0.85},${45 - eyeRy - 0.4}`}
                      fill="none"
                      stroke={skinHighlight}
                      strokeWidth="2.0"
                      opacity="0.48"
                      strokeLinecap="round"
                    />
                    <path
                      d={`M ${rightEyeX - eyeRx * 0.72},44.0 Q ${rightEyeX - eyeRx * 1.02},45.6 ${rightEyeX - eyeRx * 0.78},47.0`}
                      fill="none"
                      stroke="#0D0D12"
                      strokeWidth="1.25"
                      opacity="0.65"
                      strokeLinecap="round"
                    />
                  </>
                )}
              </g>
            )}

            {/* Adjustable Eyebrows */}
            {isGlare ? (
              <>
                <path d={`M ${leftEyeX - 5.5},36 L ${leftEyeX + 6.5},39.5`} fill="none" stroke="#0D0D12" strokeWidth={2.6 * faceAdj.browThickness} strokeLinecap="round" />
                <path d={`M ${rightEyeX + 5.5},36 L ${rightEyeX - 6.5},39.5`} fill="none" stroke="#0D0D12" strokeWidth={2.6 * faceAdj.browThickness} strokeLinecap="round" />
              </>
            ) : isShock ? (
              <>
                <path d={`M ${leftEyeX - 5.5},35.5 Q ${leftEyeX},31.5 ${leftEyeX + 5.5},35.5`} fill="none" stroke="#0D0D12" strokeWidth={2.2 * faceAdj.browThickness} strokeLinecap="round" />
                <path d={`M ${rightEyeX - 5.5},35.5 Q ${rightEyeX},31.5 ${rightEyeX + 5.5},35.5`} fill="none" stroke="#0D0D12" strokeWidth={2.2 * faceAdj.browThickness} strokeLinecap="round" />
              </>
            ) : isSmirk ? (
              <>
                <path d={`M ${leftEyeX - 5.5},37 Q ${leftEyeX},34 ${leftEyeX + 5.5},37.5`} fill="none" stroke="#0D0D12" strokeWidth={2.6 * faceAdj.browThickness} strokeLinecap="round" />
                <path d={`M ${rightEyeX - 5.5},36 Q ${rightEyeX},33 ${rightEyeX + 5.5},36.5`} fill="none" stroke="#0D0D12" strokeWidth={2.6 * faceAdj.browThickness} strokeLinecap="round" />
              </>
            ) : (
              <>
                <path d={`M ${leftEyeX - 5.5},36.5 Q ${leftEyeX},34 ${leftEyeX + 5.5},36.5`} fill="none" stroke="#0D0D12" strokeWidth={2.4 * faceAdj.browThickness} strokeLinecap="round" />
                <path d={`M ${rightEyeX - 5.5},36.5 Q ${rightEyeX},34 ${rightEyeX + 5.5},36.5`} fill="none" stroke="#0D0D12" strokeWidth={2.4 * faceAdj.browThickness} strokeLinecap="round" />
              </>
            )}

            {/* All 10 Nose Shapes + Adjustable Nose Width & Length */}
            <g transform={`translate(110, 48) scale(${faceAdj.noseWidth.toFixed(2)}, ${faceAdj.noseLength.toFixed(2)}) translate(-110, -48)`}>
              {noseShapeStr.includes('Straight') || noseShapeStr.includes('Grecian') ? (
                <path d="M 110,45 L 110,53 L 107.8,53" fill="none" stroke="#0D0D12" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" />
              ) : noseShapeStr.includes('Aquiline') || noseShapeStr.includes('Roman') ? (
                <path d="M 109.5,45 Q 113,49 111.5,53 L 108,53.5" fill="none" stroke="#0D0D12" strokeWidth="1.9" strokeLinecap="round" strokeLinejoin="round" />
              ) : noseShapeStr.includes('Broad') ? (
                <>
                  <path d="M 108.5,48 L 107.5,52.5 Q 110,54 112.5,52.5 L 111.5,48" fill="none" stroke="#0D0D12" strokeWidth="1.8" strokeLinecap="round" />
                  <circle cx="107.8" cy="52" r="0.9" fill="#0D0D12" />
                  <circle cx="112.2" cy="52" r="0.9" fill="#0D0D12" />
                </>
              ) : noseShapeStr.includes('Bulbous') ? (
                <circle cx="110" cy="51.8" r="2.6" fill={skinShadow} stroke="#0D0D12" strokeWidth="1.7" />
              ) : noseShapeStr.includes('Upturned') || noseShapeStr.includes('Celestial') ? (
                <path d="M 109.5,49 Q 111,52 113,50.5" fill="none" stroke="#0D0D12" strokeWidth="1.8" strokeLinecap="round" />
              ) : noseShapeStr.includes('Snub') ? (
                <path d="M 108,51.5 Q 110,50 112,51.5" fill="none" stroke="#0D0D12" strokeWidth="1.9" strokeLinecap="round" />
              ) : noseShapeStr.includes('Hooked') ? (
                <path d="M 110,45.5 Q 114,50 110.5,54 L 108,52.5" fill="none" stroke="#0D0D12" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" />
              ) : noseShapeStr.includes('Sharp') ? (
                <path d="M 110,47 L 113,52 L 108.5,52.5" fill="none" stroke="#0D0D12" strokeWidth="1.9" strokeLinecap="round" strokeLinejoin="round" />
              ) : noseShapeStr.includes('Flat') ? (
                <path d="M 107.5,52.2 Q 110,53.2 112.5,52.2" fill="none" stroke="#0D0D12" strokeWidth="1.8" strokeLinecap="round" />
              ) : (
                <path d="M 109.5,48.5 L 111.5,52 L 108.5,52.5" fill="none" stroke="#0D0D12" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" />
              )}
            </g>
          </g>

          {/* ================= 8. MOUTH SHAPES (ADJUSTABLE WIDTH/FULLNESS), EXPRESSIONS & MUSTACHES ================= */}
          <g id="mouth">
            <g transform={`translate(110, 58.5) scale(${faceAdj.lipWidth.toFixed(2)}, ${faceAdj.lipFullness.toFixed(2)}) translate(-110, -58.5)`}>
            {(() => {
              const isLipFocusedMakeup =
                mf.includes('Bold Lip') ||
                mf.includes('Red Lip') ||
                mf.includes('Dark Lip') ||
                mf.includes('Classic Matte') ||
                mf.includes('Gradient Lip') ||
                mf.includes('Drag Glam') ||
                mf.includes('Peach Tint') ||
                mf.includes('Soft Glam');
              const activeLipHex =
                makeupSecondaryHex ||
                (isLipFocusedMakeup ? makeupHex : '') ||
                (mf.includes('Dark Lip')
                  ? '#2E1032'
                  : mf.includes('Peach Tint')
                  ? '#FB7185'
                  : mf.includes('Soft Glam') || mf.includes('Gradient Lip')
                  ? '#FF2E93'
                  : mf.includes('Classic Matte')
                  ? '#C2415C'
                  : mf.includes('Drag Glam')
                  ? '#B91C1C'
                  : '#D50032');

              if (isShock) {
                return <ellipse cx="110" cy="59" rx="3.5" ry="4" fill="#111111" stroke="#0D0D12" strokeWidth="2" />;
              }
              if (isEvilGrin) {
                return <path d="M 102,57 Q 110,63 118,57 Q 110,59 102,57 Z" fill="#FFFFFF" stroke="#0D0D12" strokeWidth="2" strokeLinejoin="round" />;
              }
              if (isLipFocusedMakeup || hasCustomLipColor) {
                return (
                  <>
                    <path
                      d={`M ${mouthShapeStr.includes('Wide') ? 101 : 103},58 Q 106.5,54.8 110,56.6 Q 113.5,54.8 ${
                        mouthShapeStr.includes('Wide') ? 119 : 117
                      },58 Q 110,${mouthShapeStr.includes('Full') ? 64.5 : 63.2} ${
                        mouthShapeStr.includes('Wide') ? 101 : 103
                      },58 Z`}
                      fill={activeLipHex}
                      stroke="#0D0D12"
                      strokeWidth="1.8"
                      strokeLinejoin="round"
                    />
                    <line
                      x1={mouthShapeStr.includes('Wide') ? 102.5 : 104.5}
                      y1="58.1"
                      x2={mouthShapeStr.includes('Wide') ? 117.5 : 115.5}
                      y2="58.1"
                      stroke="#0D0D12"
                      strokeWidth="1.2"
                      opacity="0.7"
                    />
                    {(mf.includes('Glass-Skin') || mf.includes('Gradient Lip') || mf.includes('Soft Glam')) && (
                      <line x1="108" y1="60.4" x2="112" y2="60.4" stroke="#FFFFFF" strokeWidth="1.1" strokeLinecap="round" opacity="0.85" />
                    )}
                  </>
                );
              }
              if (isSmirk) {
                return <path d="M 104,58.5 Q 112,60 118,55.5" fill="none" stroke="#0D0D12" strokeWidth="2.4" strokeLinecap="round" />;
              }
              if (isCalm || mouthShapeStr.includes('Bravo Line')) {
                return <line x1="104" y1="59" x2="116" y2="59" stroke="#0D0D12" strokeWidth="2.4" strokeLinecap="round" />;
              }
              if (isGlare) {
                return <path d="M 104,60 Q 110,57 116,60" fill="none" stroke="#0D0D12" strokeWidth="2.2" strokeLinecap="round" />;
              }
              if (mouthShapeStr.includes('Full Plump')) {
                return (
                  <>
                    <path d="M 102.5,58 Q 106.5,55 110,56.5 Q 113.5,55 117.5,58 Q 110,64.8 102.5,58 Z" fill="#E11D48" stroke="#0D0D12" strokeWidth="1.9" strokeLinejoin="round" />
                    <line x1="104" y1="58.3" x2="116" y2="58.3" stroke="#0D0D12" strokeWidth="1.3" />
                  </>
                );
              }
              if (mouthShapeStr.includes('Cupid')) {
                return <path d="M 103.5,58 Q 106.8,54.8 110,57 Q 113.2,54.8 116.5,58 Q 110,62.5 103.5,58 Z" fill="#FF1E8A" stroke="#0D0D12" strokeWidth="1.8" strokeLinejoin="round" />;
              }
              if (mouthShapeStr.includes('Thin')) {
                return <path d="M 104.5,58.2 Q 110,60 115.5,58.2" fill="none" stroke="#0D0D12" strokeWidth="2" strokeLinecap="round" />;
              }
              if (mouthShapeStr.includes('Wide Broad')) {
                return (
                  <>
                    <path d="M 100.5,56.5 Q 110,64.5 119.5,56.5 Z" fill="#FFFFFF" stroke="#0D0D12" strokeWidth="2.1" strokeLinejoin="round" />
                    <path d="M 105,59.5 Q 110,62 115,59.5" fill="none" stroke="#FF1E8A" strokeWidth="1.6" strokeLinecap="round" />
                  </>
                );
              }
              if (mouthShapeStr.includes('Pouty')) {
                return <ellipse cx="110" cy="58.8" rx="4.2" ry="2.6" fill="#F43F5E" stroke="#0D0D12" strokeWidth="1.8" />;
              }
              if (mouthShapeStr.includes('Top-Heavy')) {
                return (
                  <>
                    <path d="M 103,58 Q 110,53.5 117,58 Z" fill="#E11D48" stroke="#0D0D12" strokeWidth="1.8" strokeLinejoin="round" />
                    <path d="M 104,58.2 Q 110,61.5 116,58.2" fill="none" stroke="#0D0D12" strokeWidth="1.8" />
                  </>
                );
              }
              if (mouthShapeStr.includes('Bottom-Heavy')) {
                return (
                  <>
                    <line x1="103" y1="57.8" x2="117" y2="57.8" stroke="#0D0D12" strokeWidth="2" strokeLinecap="round" />
                    <path d="M 104,58 Q 110,64.2 116,58 Z" fill="#E11D48" stroke="#0D0D12" strokeWidth="1.8" strokeLinejoin="round" />
                  </>
                );
              }
              return (
                <>
                  <path
                    d={`M 103,56.8 Q 110,${(63.0 + lipWeight * 1.8).toFixed(1)} 117,56.8 Z`}
                    fill="#FFFFFF"
                    stroke="#0D0D12"
                    strokeWidth="2"
                    strokeLinejoin="round"
                  />
                  <path d="M 106.5,59.5 Q 110,61.5 113.5,59.5" fill="none" stroke="#FF1E8A" strokeWidth="1.6" strokeLinecap="round" />
                </>
              );
            })()}
            </g>

            {(facialHairStr.includes('Imperial') || facialHairStr.includes('Walrus') || (facialHairStr.includes('Clean-Shaven') && mf.includes('Mustache'))) && (
              <path
                d="M 110,55.5 Q 103,53.5 98,57 Q 95,59.5 93,57 Q 97,61.5 103,59 Q 108,58 110,58.5 Q 112,58 117,59 Q 123,61.5 127,57 Q 125,59.5 122,57 Q 117,53.5 110,55.5 Z"
                fill={hairHex}
                stroke="#0D0D12"
                strokeWidth="1.8"
                strokeLinejoin="round"
              />
            )}
            {(facialHairStr.includes('Handlebar') || facialHairStr.includes('Van Dyke')) && (
              <path
                d="M 110,55.5 Q 104,54 100,56.5 Q 97,58 96,54.5 M 110,55.5 Q 116,54 120,56.5 Q 123,58 124,54.5"
                fill="none"
                stroke={hairHex}
                strokeWidth="2.8"
                strokeLinecap="round"
              />
            )}
            {facialHairStr.includes('Chevron') && (
              <polygon points="103,56.5 110,54.5 117,56.5 116,58.5 104,58.5" fill={hairHex} stroke="#0D0D12" strokeWidth="1.6" strokeLinejoin="round" />
            )}
            {facialHairStr.includes('Pencil') && (
              <path d="M 103,56 Q 110,54.5 117,56" fill="none" stroke={hairHex} strokeWidth="1.8" strokeLinecap="round" />
            )}
          </g>

          {/* ================= 9. FRONT HAIR SILHOUETTES (METRIC LENGTH AWARE) ================= */}
          <g id="front-hair">
            {isHijab || isTurban ? (
              <path
                d="M 88,48 Q 88,20 110,20 Q 132,20 132,48 Q 132,32 110,30 Q 88,32 88,48 Z"
                fill={hairHex}
                stroke="#0D0D12"
                strokeWidth="3.2"
                strokeLinejoin="round"
              />
            ) : isShavedZeroCm ? (
              <path d="M 97,29 Q 103,25 109,27" fill="none" stroke="#FFFFFF" strokeWidth="2.2" strokeLinecap="round" opacity="0.65" />
            ) : isMohawk ? (
              <polygon
                points={`105,32 ${103 - hairTopScale * 1.5},${Math.max(-4, 24 - hairTopScale * 18)} 110,${Math.max(-8, 22 - hairTopScale * 20)} ${117 + hairTopScale * 1.5},${Math.max(-4, 24 - hairTopScale * 18)} 115,32`}
                fill={hairHex}
                stroke="#0D0D12"
                strokeWidth="3"
                strokeLinejoin="round"
              />
            ) : isCornrows ? (
              <>
                <path d="M 90,38 Q 90,20 110,20 Q 130,20 130,38 Q 110,29 90,38 Z" fill={hairHex} stroke="#0D0D12" strokeWidth="3" />
                {[98, 104, 110, 116, 122].map((cx) => (
                  <line key={cx} x1={cx} y1="22" x2={cx} y2="33" stroke="#0D0D12" strokeWidth="1.8" strokeLinecap="round" />
                ))}
              </>
            ) : isLowFade ? (
              <>
                <path d={`M 90,37 Q 90,${Math.max(10, 24 - hairTopScale * 5)} 110,${Math.max(10, 24 - hairTopScale * 5)} Q 130,${Math.max(10, 24 - hairTopScale * 5)} 130,37 Q 119,29 110,31 Q 100,29 90,37 Z`} fill={hairHex} stroke="#0D0D12" strokeWidth="3" />
                <path d="M 97,25 Q 110,22 123,25" fill="none" stroke={hairHighlight} strokeWidth="2.2" strokeLinecap="round" />
              </>
            ) : isHighTop ? (
              <>
                <path
                  d={`M 91,34 L 91,${Math.max(2, 26 - hairTopScale * 14)} L 129,${Math.max(2, 26 - hairTopScale * 14)} L 129,34 Q 110,28 91,34 Z`}
                  fill={hairHex}
                  stroke="#0D0D12"
                  strokeWidth="3.2"
                  strokeLinejoin="round"
                />
                <line x1="95" y1={Math.max(6, 29 - hairTopScale * 12)} x2="125" y2={Math.max(6, 29 - hairTopScale * 12)} stroke={hairHighlight} strokeWidth="2.4" strokeLinecap="round" />
              </>
            ) : isBantu ? (
              <>
                <circle cx="95" cy="24" r={4.5 * clamp(hairTopScale, 0.7, 1.35)} fill={hairHex} stroke="#0D0D12" strokeWidth="2.8" />
                <circle cx="110" cy="20" r={5.0 * clamp(hairTopScale, 0.7, 1.35)} fill={hairHex} stroke="#0D0D12" strokeWidth="2.8" />
                <circle cx="125" cy="24" r={4.5 * clamp(hairTopScale, 0.7, 1.35)} fill={hairHex} stroke="#0D0D12" strokeWidth="2.8" />
                <path d="M 91,35 Q 110,25 129,35" fill="none" stroke="#0D0D12" strokeWidth="3" />
              </>
            ) : isHybridPompTail ? (
              <>
                <path
                  d={`M 90,38 C 85,26 88,${Math.max(0, 22 - hairTopScale * 12)} 106,${Math.max(-2, 20 - hairTopScale * 10)} C 120,${Math.max(-2, 19 - hairTopScale * 10)} 134,${Math.max(5, 22 - hairTopScale * 7)} 132,30 C 131,35 129,38 127,34 C 119,26 111,32 110,32 C 108,32 100,25 91,35 Z`}
                  fill={hairHex}
                  stroke="#0D0D12"
                  strokeWidth="3.2"
                  strokeLinejoin="round"
                />
                <path d={`M 96,${Math.max(8, 25 - hairTopScale * 7)} Q 111,${Math.max(4, 21 - hairTopScale * 7)} 125,${Math.max(10, 26 - hairTopScale * 6)}`} fill="none" stroke={hairHighlight} strokeWidth="2.8" strokeLinecap="round" />
              </>
            ) : isPompadour ? (
              <>
                <path
                  d={`M 91,36 L 87,${Math.max(4, 26 - hairTopScale * 9)} Q 98,${Math.max(-4, 18 - hairTopScale * 12)} 120,${Math.max(-2, 20 - hairTopScale * 12)} Q 135,${Math.max(2, 22 - hairTopScale * 10)} 132,26 L 129,36 Q 119,28 110,30 Q 100,28 91,36 Z`}
                  fill={hairHex}
                  stroke="#0D0D12"
                  strokeWidth="3.2"
                  strokeLinejoin="round"
                />
                <path d={`M 94,${Math.max(6, 25 - hairTopScale * 8)} Q 110,${Math.max(2, 20 - hairTopScale * 8)} 126,${Math.max(8, 25 - hairTopScale * 7)}`} fill="none" stroke={hairHighlight} strokeWidth="3" strokeLinecap="round" />
              </>
            ) : isTwoBlock ? (
              <>
                <path
                  d="M 89,40 Q 90,20 110,20 Q 130,20 131,40 L 122,33 L 114,38 L 110,30 L 104,38 L 98,33 Z"
                  fill={hairHex}
                  stroke="#0D0D12"
                  strokeWidth="3"
                  strokeLinejoin="round"
                />
              </>
            ) : isSpikes ? (
              <>
                <path
                  d={`M 90,38 L 85,${Math.max(10, 28 - hairTopScale * 6)} L 97,25 L 101,${Math.max(-2, 22 - hairTopScale * 10)} L 111,22 L 121,${Math.max(-2, 22 - hairTopScale * 10)} L 124,25 L 135,${Math.max(8, 25 - hairTopScale * 6)} L 130,38 Q 120,28 110,31 Q 100,28 90,38 Z`}
                  fill={hairHex}
                  stroke="#0D0D12"
                  strokeWidth="3"
                  strokeLinejoin="round"
                />
                <path d="M 101,18 L 108,24" stroke={hairHighlight} strokeWidth="2" strokeLinecap="round" />
              </>
            ) : isSharpCrop ? (
              <>
                <path
                  d="M 90,41 Q 89,21 110,21 Q 131,21 130,41 L 134,46 L 127,44 Q 125,31 115,31 L 110,37 L 105,31 Q 95,31 93,44 L 86,46 Z"
                  fill={hairHex}
                  stroke="#0D0D12"
                  strokeWidth="3"
                  strokeLinejoin="round"
                />
                <path d="M 98,26 Q 110,23 122,26" fill="none" stroke={hairHighlight} strokeWidth="2.2" strokeLinecap="round" />
              </>
            ) : isTopknot ? (
              <>
                <path
                  d="M 90,36 Q 93,22 110,22 Q 127,22 130,36 Q 120,28 110,28 Q 100,28 90,36 Z"
                  fill={hairHex}
                  stroke="#0D0D12"
                  strokeWidth="3"
                />
                <path d={`M 105,23 L 103,${Math.max(2, 18 - hairTopScale * 6)} Q 110,${Math.max(-2, 14 - hairTopScale * 6)} 117,${Math.max(2, 18 - hairTopScale * 6)} L 115,23 Z`} fill={hairHex} stroke="#0D0D12" strokeWidth="2.8" />
                <rect x="104" y="20" width="12" height="3.5" fill={accentHex} stroke="#0D0D12" strokeWidth="1.6" />
              </>
            ) : isSleekBangs ? (
              <path
                d="M 89,44 Q 89,21 110,21 Q 131,21 131,44 L 127,34 L 93,34 Z"
                fill={hairHex}
                stroke="#0D0D12"
                strokeWidth="3"
                strokeLinejoin="round"
              />
            ) : isBald ? (
              <>
                <path
                  d={`M 90,35 Q 92,${23 - Math.min(5, hairLenCm * 0.5)} 110,${23 - Math.min(5, hairLenCm * 0.5)} Q 128,${23 - Math.min(5, hairLenCm * 0.5)} 130,35 Q 110,28 90,35 Z`}
                  fill={hairHex}
                  stroke="#0D0D12"
                  strokeWidth="2.4"
                  opacity={hairLenCm >= 2 ? 0.95 : 0.45}
                />
                {hs.includes('Ed') && (
                  <path d="M 110,24 Q 113,16 116,19" fill="none" stroke="#0D0D12" strokeWidth="2.2" strokeLinecap="round" />
                )}
              </>
            ) : isAfro || isVoluminousCurls ? (
              <path d="M 92,32 Q 110,25 128,32" fill="none" stroke={hairHighlight} strokeWidth="2.5" strokeLinecap="round" />
            ) : (
              <>
                <path
                  d="M 89,42 C 89,20 131,20 131,42 C 125,32 115,30 110,35 C 105,30 95,32 89,42 Z"
                  fill={hairHex}
                  stroke="#0D0D12"
                  strokeWidth="3"
                  strokeLinejoin="round"
                />
                <path d="M 97,27 Q 110,23 123,27" fill="none" stroke={hairHighlight} strokeWidth="2.2" strokeLinecap="round" />
              </>
            )}
          </g>

          {/* ================= 10. EYEWEAR ================= */}
          {ew !== 'None' && (
            <g id="eyewear">
              {ew.includes('Johnny') || ew.includes('Sunglasses') || ew.includes('Matrix') ? (
                <>
                  <polygon points="91,40 108,40 106,49 93,49" fill={eyewearHex} stroke="#0D0D12" strokeWidth="2.2" strokeLinejoin="round" />
                  <polygon points="112,40 129,40 127,49 114,49" fill={eyewearHex} stroke="#0D0D12" strokeWidth="2.2" strokeLinejoin="round" />
                  <line x1="107.5" y1="42" x2="112.5" y2="42" stroke="#0D0D12" strokeWidth="2.5" />
                  <line x1="95" y1="47" x2="100" y2="41.5" stroke="#FFFFFF" strokeWidth="1.6" strokeLinecap="round" opacity="0.85" />
                  <line x1="116" y1="47" x2="121" y2="41.5" stroke="#FFFFFF" strokeWidth="1.6" strokeLinecap="round" opacity="0.85" />
                </>
              ) : ew.includes('Dexter') || ew.includes('Glasses') ? (
                <>
                  <rect x="93" y="38" width="15" height="14" rx="3" fill="#FFFFFF" fillOpacity="0.24" stroke={eyewearHex === '#111111' ? '#0D0D12' : eyewearHex} strokeWidth="2.4" />
                  <rect x="112" y="38" width="15" height="14" rx="3" fill="#FFFFFF" fillOpacity="0.24" stroke={eyewearHex === '#111111' ? '#0D0D12' : eyewearHex} strokeWidth="2.4" />
                  <line x1="108" y1="44" x2="112" y2="44" stroke="#0D0D12" strokeWidth="2.4" />
                </>
              ) : ew.includes('LED Visor') || ew.includes('Flying Visor') || ew.includes('Goggles') ? (
                <>
                  <rect x="91" y="40" width="38" height="10" rx="4" fill={ew.includes('LED') ? eyewearHex : '#00B8FF'} fillOpacity="0.76" stroke="#0D0D12" strokeWidth="2.2" />
                  <line x1="95" y1="43" x2="125" y2="43" stroke="#FFFFFF" strokeWidth="1.5" strokeLinecap="round" opacity="0.7" />
                </>
              ) : ew.includes('Monocle') ? (
                <>
                  <circle cx="119" cy="45" r="7" fill="#FFD400" fillOpacity="0.2" stroke="#FFD400" strokeWidth="2" />
                  <line x1="126" y1="48" x2="127" y2="62" stroke="#FFD400" strokeWidth="1.5" />
                </>
              ) : (
                <>
                  <path d="M 92,40 Q 100,38.5 108,41 Q 107,49.5 100,49.5 Q 93,49.5 92,40 Z" fill={eyewearHex} fillOpacity="0.82" stroke="#0D0D12" strokeWidth="2" />
                  <path d="M 128,40 Q 120,38.5 112,41 Q 113,49.5 120,49.5 Q 127,49.5 128,40 Z" fill={eyewearHex} fillOpacity="0.82" stroke="#0D0D12" strokeWidth="2" />
                  <line x1="107.5" y1="41.5" x2="112.5" y2="41.5" stroke="#0D0D12" strokeWidth="2" />
                </>
              )}
            </g>
          )}

          {/* ================= 11. HEADWEAR ================= */}
          {hw !== 'None' && (
            <g id="headwear">
              {hw.includes('Bow') ? (
                <>
                  <path
                    d="M 110,22 L 95,12 L 99,24 L 95,30 L 110,24 L 125,30 L 121,24 L 125,12 Z"
                    fill={headwearHex}
                    stroke="#0D0D12"
                    strokeWidth="2.6"
                    strokeLinejoin="round"
                  />
                  <circle cx="110" cy="23" r="3" fill={adjustHex(headwearHex, -25)} stroke="#0D0D12" strokeWidth="2" />
                </>
              ) : hw.includes('Helmet') ? (
                <path
                  d="M 88,36 Q 88,16 110,16 Q 132,16 132,36 L 135,38 L 85,38 Z"
                  fill={headwearHex === '#FF1E8A' ? '#2E7D32' : headwearHex}
                  stroke="#0D0D12"
                  strokeWidth="2.8"
                  strokeLinejoin="round"
                />
              ) : hw.includes('Crown') || hw.includes('Tiara') ? (
                <polygon
                  points="97,27 95,16 103,22 110,13 117,22 125,16 123,27"
                  fill={headwearHex === '#FF1E8A' ? '#FFD400' : headwearHex}
                  stroke="#0D0D12"
                  strokeWidth="2.4"
                  strokeLinejoin="round"
                />
              ) : hw.includes('Straw Hat') ? (
                <>
                  <ellipse cx="110" cy="27" rx="28" ry="5.5" fill="#F4D03F" stroke="#0D0D12" strokeWidth="2.5" />
                  <path d="M 94,26 L 100,15 L 120,15 L 126,26 Z" fill="#F4D03F" stroke="#0D0D12" strokeWidth="2.5" />
                </>
              ) : hw.includes('Headset') ? (
                <>
                  <path d="M 89,44 C 89,20 131,20 131,44" fill="none" stroke="#222222" strokeWidth="3.2" />
                  <rect x="86" y="39" width="6" height="12" rx="2" fill={headwearHex} stroke="#0D0D12" strokeWidth="2" />
                  <path d="M 89,50 Q 96,57 104,56" fill="none" stroke="#111111" strokeWidth="2" strokeLinecap="round" />
                </>
              ) : hw.includes('Apprentice') ? (
                <path
                  d="M 91,29 Q 91,14 110,14 Q 129,14 129,29 L 132,32 L 88,32 Z"
                  fill={headwearHex === '#FF1E8A' ? '#7B1FA2' : headwearHex}
                  stroke="#0D0D12"
                  strokeWidth="2.6"
                />
              ) : (
                <>
                  <ellipse cx="110" cy="28" rx="25" ry="5" fill={headwearHex === '#FF1E8A' ? '#5D4037' : headwearHex} stroke="#0D0D12" strokeWidth="2.4" />
                  <path d="M 96,28 L 100,16 L 120,16 L 124,28 Z" fill={headwearHex === '#FF1E8A' ? '#5D4037' : headwearHex} stroke="#0D0D12" strokeWidth="2.4" />
                  <rect x="98" y="24" width="24" height="3.5" fill="#0D0D12" />
                </>
              )}
            </g>
          )}

          {/* ================= 12. SIGNATURE PROPS IN HAND ================= */}
          {activeFraming === 'full' && pr !== 'None' && (
            <g id="signature-prop" transform={`translate(${Math.min(182, shR - 4)}, 152)`}>
              {pr.includes('Chemical X') || pr.includes('Beaker') ? (
                <>
                  <path d="M 10,2 L 18,2 L 18,12 L 26,28 Q 27,32 22,32 L 6,32 Q 1,32 2,28 L 10,12 Z" fill="#E0F7FA" stroke="#0D0D12" strokeWidth="2.8" strokeLinejoin="round" />
                  <path d="M 4,23 L 24,23 L 26,29 L 2,29 Z" fill={pr.includes('Chemical') ? '#2EE652' : '#FFD400'} />
                  <circle cx="13" cy="18" r="2.2" fill={pr.includes('Chemical') ? '#FF1E8A' : '#FFFFFF'} stroke="#0D0D12" strokeWidth="1.2" />
                </>
              ) : pr.includes('Microphone') ? (
                <>
                  <rect x="11" y="14" width="6" height="22" rx="2" fill="#222222" stroke="#0D0D12" strokeWidth="2.5" />
                  <circle cx="14" cy="10" r="8" fill="#FFD400" stroke="#0D0D12" strokeWidth="2.5" />
                  <line x1="8" y1="10" x2="20" y2="10" stroke="#0D0D12" strokeWidth="2" />
                </>
              ) : pr.includes('Katana') || pr.includes('Scythe') ? (
                <>
                  <line x1="6" y1="36" x2="28" y2="-10" stroke="#CBD5E1" strokeWidth="4.5" strokeLinecap="round" />
                  <line x1="6" y1="36" x2="28" y2="-10" stroke="#0D0D12" strokeWidth="1.5" strokeLinecap="round" />
                  <rect x="7" y="24" width="11" height="4" transform="rotate(-64 12 26)" fill="#FFD400" stroke="#0D0D12" strokeWidth="1.8" />
                </>
              ) : pr.includes('Jawbreaker') ? (
                <>
                  <circle cx="15" cy="20" r="12" fill="#FFF8E1" stroke="#0D0D12" strokeWidth="2.8" />
                  <circle cx="11" cy="16" r="2.2" fill="#FF1E8A" />
                  <circle cx="19" cy="19" r="2" fill="#00B8FF" />
                  <circle cx="14" cy="25" r="2.2" fill="#2EE652" />
                </>
              ) : pr.includes('Clapperboard') ? (
                <>
                  <rect x="2" y="10" width="26" height="20" fill="#111111" stroke="#0D0D12" strokeWidth="2.5" />
                  <polygon points="2,10 28,10 28,4 2,4" fill="#FFFFFF" stroke="#0D0D12" strokeWidth="2.5" />
                  <line x1="9" y1="4" x2="13" y2="10" stroke="#0D0D12" strokeWidth="2" />
                  <line x1="18" y1="4" x2="22" y2="10" stroke="#0D0D12" strokeWidth="2" />
                </>
              ) : pr.includes('Trophy') ? (
                <>
                  <path d="M 6,6 L 24,6 L 21,20 L 9,20 Z" fill="#00B8FF" stroke="#0D0D12" strokeWidth="2.5" />
                  <rect x="12" y="20" width="6" height="8" fill="#FFD400" stroke="#0D0D12" strokeWidth="2.2" />
                  <rect x="7" y="28" width="16" height="5" fill="#111111" stroke="#0D0D12" strokeWidth="2.2" />
                </>
              ) : pr.includes('Spatula') ? (
                <>
                  <rect x="13" y="16" width="4" height="18" rx="1.5" fill="#18181B" stroke="#0D0D12" strokeWidth="2" />
                  <rect x="6" y="2" width="18" height="14" rx="2" fill="#CBD5E1" stroke="#0D0D12" strokeWidth="2.4" />
                  <line x1="11" y1="5" x2="11" y2="13" stroke="#0D0D12" strokeWidth="1.8" />
                  <line x1="15" y1="5" x2="15" y2="13" stroke="#0D0D12" strokeWidth="1.8" />
                  <line x1="19" y1="5" x2="19" y2="13" stroke="#0D0D12" strokeWidth="1.8" />
                </>
              ) : pr.includes('Omnitrix') ? (
                <>
                  <rect x="9" y="4" width="12" height="28" rx="4" fill="#18181B" stroke="#0D0D12" strokeWidth="2.5" />
                  <circle cx="15" cy="18" r="7" fill="#2EE652" stroke="#0D0D12" strokeWidth="2.4" />
                  <polygon points="10,13 20,13 15,18 20,23 10,23 15,18" fill="#0D0D12" />
                </>
              ) : pr.includes('Blaster') ? (
                <>
                  <rect x="4" y="10" width="22" height="10" rx="3" fill="#00B8FF" stroke="#0D0D12" strokeWidth="2.5" />
                  <rect x="6" y="20" width="6" height="10" rx="2" fill="#FFD400" stroke="#0D0D12" strokeWidth="2.2" />
                  <circle cx="26" cy="15" r="4" fill="#FF1E8A" stroke="#0D0D12" strokeWidth="2" />
                </>
              ) : (
                <>
                  <rect x="2" y="6" width="26" height="26" rx="6" fill="#FFD400" stroke="#0D0D12" strokeWidth="2.8" />
                  <polygon points="15,10 17,16 23,16 18,20 20,26 15,22 10,26 12,20 7,16 13,16" fill="#FF1E8A" stroke="#0D0D12" strokeWidth="1.6" />
                </>
              )}
            </g>
          )}
        </g>
      </svg>

      {activeFraming === 'full' && size !== 'xs' && size !== 'sm' && (
        <div
          className="absolute bottom-2 right-2 border-2 border-[#0D0D12] px-2 py-0.5 text-[9px] font-mono font-bold uppercase tracking-wider z-20"
          style={{
            backgroundColor: '#99FF00',
            color: getContrastInk('#99FF00'),
          }}
        >
          {outfit.badge || 'HYBRID STAR'}
        </div>
      )}
    </div>
  );
};
