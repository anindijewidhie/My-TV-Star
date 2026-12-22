import React, { useId } from 'react';
import { IsometricAngle, StarProfile } from '../types';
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
  transparentBg?: boolean;
  isometric?: boolean;
  isometricAngle?: IsometricAngle;
  className?: string;
}

export const AvatarVisual: React.FC<AvatarVisualProps> = ({
  profile,
  size = 'md',
  framing,
  isLive = false,
  activeMoveAnimation = false,
  transparentBg = false,
  isometric = true,
  isometricAngle,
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
  const hasCustomHairHighlight = Boolean(
    appearance.hairHighlightColor && appearance.hairHighlightColor.trim()
  );
  const hairHighlight = hasCustomHairHighlight
    ? resolveHexColor(appearance.hairHighlightColor, HAIR_COLOR_MAP, adjustHex(hairHex, 42))
    : adjustHex(hairHex, 42);
  const hairShadow = adjustHex(hairHex, -34);

  const outfitHex = resolveHexColor(outfit.outfitColor, OUTFIT_COLOR_MAP, '#FF1E8A');
  const outfitShadow = adjustHex(outfitHex, -34);
  const outfitHighlight = adjustHex(outfitHex, 30);

  const eyeHexLeft = resolveHexColor(appearance.eyeColor, EYE_COLOR_MAP, '#FF1E8A');
  const eyeDarkLeft = adjustHex(eyeHexLeft, -44);
  const eyeLightLeft = adjustHex(eyeHexLeft, 48);

  const eyeHexRight = appearance.secondaryEyeColor
    ? resolveHexColor(appearance.secondaryEyeColor, EYE_COLOR_MAP, eyeHexLeft)
    : eyeHexLeft;
  const eyeDarkRight = adjustHex(eyeHexRight, -44);
  const eyeLightRight = adjustHex(eyeHexRight, 48);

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

  const hasCustomBottomsColor = Boolean(outfit.bottomsColor && outfit.bottomsColor.trim());
  const customBottomsHex = hasCustomBottomsColor
    ? resolveHexColor(outfit.bottomsColor, OUTFIT_COLOR_MAP, outfitShadow)
    : '';

  const hasCustomSocksColor = Boolean(outfit.socksColor && outfit.socksColor.trim());
  const socksHex = hasCustomSocksColor
    ? resolveHexColor(outfit.socksColor, OUTFIT_COLOR_MAP, '#F8FAFC')
    : '#F8FAFC';
  const socksHighlight = adjustHex(socksHex, 24);
  const socksShadow = adjustHex(socksHex, -26);
  const socksTrim = adjustHex(socksHex, -42);

  const hasCustomShoeColor = Boolean(outfit.shoeColor && outfit.shoeColor.trim());
  const shoeHex = hasCustomShoeColor
    ? resolveHexColor(outfit.shoeColor, OUTFIT_COLOR_MAP, '#241E33')
    : '';

  const hasCustomPropColor = Boolean(outfit.propColor && outfit.propColor.trim());
  const propHex = hasCustomPropColor
    ? resolveHexColor(outfit.propColor, OUTFIT_COLOR_MAP, '#FFD400')
    : '';

  const hasCustomMakeupColor = Boolean(appearance.makeupColor && appearance.makeupColor.trim());
  const hasCustomLipColor = Boolean(
    appearance.makeupSecondaryColor && appearance.makeupSecondaryColor.trim()
  );
  const hasCustomBlushColor = Boolean(appearance.blushColor && appearance.blushColor.trim());
  const hasCustomNailColor = Boolean(appearance.nailColor && appearance.nailColor.trim());

  const makeupHex = hasCustomMakeupColor
    ? resolveHexColor(appearance.makeupColor, OUTFIT_COLOR_MAP, '#FF1E8A')
    : '';
  const makeupSecondaryHex = hasCustomLipColor
    ? resolveHexColor(appearance.makeupSecondaryColor, OUTFIT_COLOR_MAP, '#D50032')
    : '';
  const blushHex = hasCustomBlushColor
    ? resolveHexColor(appearance.blushColor, OUTFIT_COLOR_MAP, '#FF7BA8')
    : makeupHex || '#FF7BA8';
  const scleraHex = appearance.scleraColor && appearance.scleraColor.trim()
    ? resolveHexColor(appearance.scleraColor, OUTFIT_COLOR_MAP, '#FFFFFF')
    : '#FFFFFF';
  const nailHex = hasCustomNailColor
    ? resolveHexColor(appearance.nailColor, OUTFIT_COLOR_MAP, '#FF4D94')
    : '';

  // My Party World × ZEPETO Soft 3D Vinyl/Toy Self-Tinted Contours
  const inkCol = '#2A1F3D';
  const softContour = adjustHex(skinShadow, -26);
  const skinEdge = adjustHex(skinShadow, -13);
  const hairEdge = adjustHex(hairShadow, -15);
  const browColor = appearance.eyebrowColor && appearance.eyebrowColor.trim()
    ? resolveHexColor(appearance.eyebrowColor, HAIR_COLOR_MAP, adjustHex(hairShadow, -26))
    : adjustHex(hairShadow, -26);
  const facialHairHex = appearance.facialHairColor && appearance.facialHairColor.trim()
    ? resolveHexColor(appearance.facialHairColor, HAIR_COLOR_MAP, hairHex)
    : hairHex;
  const facialHairEdge = adjustHex(facialHairHex, -32);
  const facialHairHighlight = adjustHex(facialHairHex, 28);
  const eyelashHex = appearance.eyelashColor && appearance.eyelashColor.trim()
    ? resolveHexColor(appearance.eyelashColor, HAIR_COLOR_MAP, inkCol)
    : inkCol;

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

  // Uniform height scaling from 120 cm (0.82x) to 200 cm (1.02x) so face & limb proportions never squash vertically
  const heightNorm = (metrics.heightCm - 120) / (200 - 120); // 0 .. 1
  const heightScale = 0.82 + heightNorm * 0.20;

  // Real-Human Anatomical Body Proportions (~6.46 heads tall, balanced shoulder/chest/waist/hip silhouette)
  const shHalf = clamp((metrics.shoulderCm / 42) * 25.0, 19.0, 38.0);
  const bustHalf = clamp((metrics.bustCm / 90) * 20.6, 15.0, Math.max(36.0, shHalf * 1.05));
  const waHalf = clamp((metrics.waistCm / 74) * 15.2, 11.2, 33.5);
  const hiHalf = clamp((metrics.hipCm / 96) * 22.0, 15.6, 37.5);

  // Overall mass/size scale factor derived from weight relative to height
  const heightMeters = metrics.heightCm / 100;
  const bmi = metrics.weightKg / (heightMeters * heightMeters);
  const sizeScale = clamp(bmi / 22.0, 0.74, 1.48);

  let limbExtra = 0;
  let muscleDef = false;
  if (bodyTypeStr.includes('Ectomorph') || bodyTypeStr.includes('Slender') || bodyTypeStr.includes('Tall & Lanky')) {
    limbExtra = -0.8;
  } else if (bodyTypeStr.includes('Muscular') || bodyTypeStr.includes('Bodybuilder') || bodyTypeStr.includes('Swimmer')) {
    limbExtra = 1.8;
    muscleDef = true;
  } else if (bodyTypeStr.includes('Mesomorph')) {
    limbExtra = 0.85;
    muscleDef = true;
  } else if (bodyTypeStr.includes('Endomorph') || bodyTypeStr.includes('Stocky') || bodyTypeStr.includes('Lush')) {
    limbExtra = 1.5;
  }

  const shL = 110 - shHalf;
  const shR = 110 + shHalf;
  const bustL = 110 - bustHalf;
  const bustR = 110 + bustHalf;
  const waL = 110 - waHalf;
  const waR = 110 + waHalf;
  const hiL = 110 - hiHalf;
  const hiR = 110 + hiHalf;

  const legWidthTop = clamp((10.8 * sizeScale + limbExtra * 0.48) * metrics.legScale, 7.6, 20.5);
  const legWidthAnkle = clamp(3.9 * sizeScale * (0.72 + 0.28 * metrics.legScale), 3.0, 8.2);
  const armStrokeInner = clamp((6.1 * sizeScale + limbExtra * 0.62) * metrics.armScale, 4.6, 12.6);

  const neckHalf = clamp(4.45 * (0.74 + sizeScale * 0.26) * metrics.neckWidth, 3.5, 8.8);
  const jawRoundness =
    (sizeScale >= 1.15 ? 2.2 : isMascJaw ? 0 : 1.2) + broadFaceWeight * 1.4;

  // Natural Real-Human Cranium & Facial Contour (~6.46 heads tall total height ratio)
  const faceShapeStr = appearance.faceShape || (isMascJaw ? 'Square (Strong Chiseled Jaw)' : 'Oval (Balanced)');
  let baseTempleX = 20.6 + jawRoundness * 0.24;
  let baseJawX = 17.8 + jawRoundness * 0.34;
  let baseChinW = 6.2 + jawRoundness * 0.26;
  let headChinY = 63.0;
  let headTopY = 15.0;
  let headCheekCurve = true;

  if (faceShapeStr.includes('Round')) {
    baseTempleX = 23.4;
    baseJawX = 22.0;
    baseChinW = 10.6;
    headChinY = 63.0;
    headCheekCurve = true;
  } else if (faceShapeStr.includes('Square')) {
    baseTempleX = 22.6;
    baseJawX = 21.4;
    baseChinW = 11.4;
    headChinY = 63.6;
    headCheekCurve = false;
  } else if (faceShapeStr.includes('Heart')) {
    baseTempleX = 23.0;
    baseJawX = 16.8;
    baseChinW = 5.0;
    headChinY = 64.2;
  } else if (faceShapeStr.includes('Diamond')) {
    baseTempleX = 21.0;
    baseJawX = 22.4;
    baseChinW = 5.6;
    headChinY = 64.2;
  } else if (faceShapeStr.includes('Oblong')) {
    baseTempleX = 20.6;
    baseJawX = 18.6;
    baseChinW = 7.2;
    headChinY = 65.4;
    headTopY = 11.2;
  } else if (faceShapeStr.includes('Triangle / Pear')) {
    baseTempleX = 20.0;
    baseJawX = 22.6;
    baseChinW = 11.8;
    headChinY = 63.6;
    headCheekCurve = false;
  } else if (faceShapeStr.includes('Inverted Triangle')) {
    baseTempleX = 23.2;
    baseJawX = 16.8;
    baseChinW = 5.0;
    headChinY = 63.6;
  } else if (faceShapeStr.includes('Bravo')) {
    baseTempleX = 22.2;
    baseJawX = 22.8;
    baseChinW = 12.8;
    headChinY = 64.6;
    headCheekCurve = false;
  }

  const headTempleX = baseTempleX * faceAdj.headWidth;
  const headJawX = baseJawX * faceAdj.headWidth * (0.4 + 0.6 * faceAdj.jawWidth);
  const headChinW = baseChinW * faceAdj.jawWidth;
  const earRadius = 4.35 * faceAdj.earSize;

  const headPath = headCheekCurve
    ? `M ${110 - headTempleX},41.0 C ${110 - headTempleX},${headTopY} ${110 + headTempleX},${headTopY} ${110 + headTempleX},41.0 C ${110 + headTempleX - 0.3},49.2 ${110 + headJawX + 0.9},55.0 ${110 + headChinW},${headChinY} Q 110,${headChinY + 2.4} ${110 - headChinW},${headChinY} C ${110 - headJawX - 0.9},55.0 ${110 - headTempleX + 0.3},49.2 ${110 - headTempleX},41.0 Z`
    : `M ${110 - headTempleX},41.0 C ${110 - headTempleX},${headTopY} ${110 + headTempleX},${headTopY} ${110 + headTempleX},41.0 L ${110 + headJawX},54.8 L ${110 + headChinW},${headChinY} L ${110 - headChinW},${headChinY} L ${110 - headJawX},54.8 Z`;

  // Natural Real-Human Eye Proportions + adjustable eyeSize, eyeSpacing & eyeTilt
  const eyeShapeStr = appearance.eyeShape || 'Almond';
  let baseEyeRx = 5.95 + almondWeight * 0.42;
  let baseEyeRy = 4.15 - almondWeight * 0.38;
  let baseEyeTilt = 0;
  let baseEyeSpread = 9.2;
  let hasHoodedLid = false;
  let hasDeepSetRing = false;

  if (eyeShapeStr.includes('Powerpuff')) {
    baseEyeRx = 6.7;
    baseEyeRy = 6.0;
  } else if (eyeShapeStr.includes('Almond')) {
    baseEyeRx = 6.7;
    baseEyeRy = 4.75;
    baseEyeTilt = -4;
  } else if (eyeShapeStr.includes('Cat-Eye') || eyeShapeStr.includes('Upturned')) {
    baseEyeRx = 6.8;
    baseEyeRy = 4.55;
    baseEyeTilt = -9;
  } else if (eyeShapeStr.includes('Downturned')) {
    baseEyeRx = 6.45;
    baseEyeRy = 4.9;
    baseEyeTilt = 7;
  } else if (eyeShapeStr.includes('Hooded')) {
    baseEyeRx = 6.5;
    baseEyeRy = 4.6;
    hasHoodedLid = true;
  } else if (eyeShapeStr.includes('Monolid')) {
    baseEyeRx = 6.75;
    baseEyeRy = 4.1;
  } else if (eyeShapeStr.includes('Deep-Set')) {
    baseEyeRx = 6.35;
    baseEyeRy = 4.75;
    hasDeepSetRing = true;
  } else if (eyeShapeStr.includes('Wide-Set')) {
    baseEyeRx = 6.45;
    baseEyeRy = 5.1;
    baseEyeSpread = 10.9;
  } else if (eyeShapeStr.includes('Close-Set')) {
    baseEyeRx = 6.15;
    baseEyeRy = 4.75;
    baseEyeSpread = 8.4;
  } else if (eyeShapeStr.includes('Narrow') || eyeShapeStr.includes('Squint')) {
    baseEyeRx = 6.6;
    baseEyeRy = 3.5;
  }

  const eyeRx = clamp(baseEyeRx * faceAdj.eyeSize, 4.0, 9.8);
  const eyeRy = clamp(baseEyeRy * faceAdj.eyeSize, 3.0, 8.8);
  const eyeTilt = clamp(baseEyeTilt + faceAdj.eyeTilt, -24, 24);
  const eyeSpread = clamp(baseEyeSpread * faceAdj.eyeSpacing, 7.0, Math.max(9.0, headTempleX - 4.7));

  const leftEyeX = 110 - eyeSpread;
  const rightEyeX = 110 + eyeSpread;

  // Natural Real-Life ZEPETO Standing Stance aligned with hip width
  const hipStanceShift = clamp((hiHalf - 21.8) * 0.34, -2, 7.5);
  const leftAnkleX = 101.2 - hipStanceShift;
  const rightAnkleX = 118.8 + hipStanceShift;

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

  // Real-Life ZEPETO Apparel Categories (35 real-life outfits + legacy aliases)
  const isFullGown =
    ofName.includes('Gown') ||
    ofName.includes('Ballgown') ||
    ofName.includes('Gala') ||
    ofName.includes('Evening') ||
    ofName.includes('Hanbok') ||
    ofName.includes('Sari') ||
    ofName.includes('Robe') ||
    ofName.includes('Kimono') ||
    ofName.includes('Kaftan');
  const isMidiSkirtOrDress =
    ofName.includes('Midi') ||
    ofName.includes('Slip Dress') ||
    ofName.includes('Wrap') ||
    ofName.includes('Cheongsam') ||
    ofName.includes('Qipao');
  const isMiniSkirtOrDress =
    !isFullGown &&
    !isMidiSkirtOrDress &&
    (ofName.includes('Dress') ||
      ofName.includes('Skirt') ||
      ofName.includes('Idol Stage') ||
      ofName.includes('Cloak'));
  const isDressOrRobe = isFullGown || isMidiSkirtOrDress || isMiniSkirtOrDress;
  const isCropOrExposedMidriff =
    (ofName.includes('Crop') && !ofName.includes('Cardigan')) ||
    ofName.includes('Corset') ||
    ofName.includes('Bustier') ||
    ofName.includes('Sari') ||
    (ofName.includes('Yoga') && !ofName.includes('Zip'));
  const isSleevelessTop =
    !ofName.includes('Cardigan') &&
    (ofName.includes('Tank') ||
      ofName.includes('Gown') ||
      ofName.includes('Ballgown') ||
      ofName.includes('Gala') ||
      ofName.includes('Slip Dress') ||
      ofName.includes('Corset') ||
      ofName.includes('Bustier') ||
      (ofName.includes('Yoga') && !ofName.includes('Zip')) ||
      ofName.includes('Powerpuff Heroic Dress') ||
      ofName.includes('Idol Stage'));
  const isLabCoat = ofName.includes('Lab Coat');
  const isTrenchCoat = ofName.includes('Trench') || ofName.includes('Overcoat');
  const isJeans = ofName.includes('Jeans') || ofName.includes('Denim');
  const isShorts = ofName.includes('Shorts');
  const isLeggingsOrTightPants =
    ofName.includes('Yoga') ||
    ofName.includes('Leggings') ||
    ofName.includes('Bodysuit') ||
    ofName.includes('Superhero');
  const isBaggyOrFlarePants =
    ofName.includes('Cargo') ||
    ofName.includes('Wide-Leg') ||
    ofName.includes('Flare') ||
    ofName.includes('Parachute') ||
    ofName.includes('Joggers') ||
    ofName.includes('Track') ||
    ofName.includes('Jumpsuit');
  const isShortSleeveTop =
    !isSleevelessTop &&
    (ofName.includes('Tee') ||
      ofName.includes('Crop Top') ||
      ofName.includes('Camp Shirt') ||
      ofName.includes('Wrap') ||
      ofName.includes('Sari') ||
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
      ofName.includes('Oxford') ||
      ofName.includes('Cardigan') ||
      ofName.includes('Knit') ||
      ofName.includes('Vest') ||
      ofName.includes('Hanbok') ||
      ofName.includes('Robe') ||
      ofName.includes('Cloak') ||
      ofName.includes('Sweater') ||
      ofName.includes('Techwear') ||
      ofName.includes('Bodysuit') ||
      ofName.includes('Jumpsuit'));
  const hasSleeves = hasLongSleeves || isShortSleeveTop;

  const upperGarmentFill = isLabCoat
    ? '#F8FAFC'
    : ofName.includes('Trench')
    ? '#C9A882'
    : ofName.includes('Overcoat')
    ? '#475569'
    : ofName.includes('Oxford')
    ? '#F1F5F9'
    : ofName.includes('Linen')
    ? '#F5EFE6'
    : ofName.includes('Apron')
    ? '#60A5FA'
    : ofName.includes('Corset') || ofName.includes('Denim Jacket') || (ofName.includes('Denim') && !ofName.includes('Bomber') && !ofName.includes('Johnny') && !ofName.includes('Straight') && !ofName.includes('Shorts') && !ofName.includes('Wide-Leg') && !ofName.includes('Letterman'))
    ? '#2563EB'
    : outfitHex;
  const upperGarmentShadow = isLabCoat || ofName.includes('Oxford')
    ? '#CBD5E1'
    : adjustHex(upperGarmentFill, -32);
  const upperGarmentHighlight = isLabCoat || ofName.includes('Oxford')
    ? '#FFFFFF'
    : adjustHex(upperGarmentFill, 28);

  const shortsFabricFill = hasCustomBottomsColor
    ? customBottomsHex
    : ofName.includes('Denim')
    ? '#1E40AF'
    : ofName.includes('Linen')
    ? '#C8B89E'
    : outfitShadow;

  const pantsFill = isShorts || isDressOrRobe
    ? skinHex
    : hasCustomBottomsColor
    ? customBottomsHex
    : isJeans && !ofName.includes('Skirt')
    ? '#1E40AF'
    : ofName.includes('Chinos')
    ? '#B89B72'
    : ofName.includes('Joggers')
    ? '#334155'
    : ofName.includes('Parachute')
    ? '#475569'
    : ofName.includes('Overcoat')
    ? '#1E293B'
    : ofName.includes('Tuxedo') ||
      ofName.includes('Anchor') ||
      ofName.includes('Trousers') ||
      ofName.includes('Slacks') ||
      ofName.includes('Biker') ||
      ofName.includes('Yoga') ||
      ofName.includes('Leggings') ||
      ofName.includes('Cargo Pants') ||
      ofName.includes('Tapered Cargos') ||
      ofName.includes('Techwear')
    ? '#1E1B26'
    : isLabCoat
    ? '#334155'
    : outfitShadow;

  const armFill = isLabCoat
    ? '#F8FAFC'
    : ofName.includes('Trench')
    ? '#C9A882'
    : ofName.includes('Overcoat')
    ? '#475569'
    : ofName.includes('Preppy Knit Vest') || ofName.includes('Oxford')
    ? '#F8FAFC'
    : ofName.includes('Letterman')
    ? '#F8FAFC'
    : ofName.includes('Cardigan')
    ? adjustHex(outfitHex, 18)
    : hasLongSleeves
    ? upperGarmentFill
    : skinHex;
  const handFill = ofName.includes('Dexter') ? '#8A2BE2' : skinHex;
  const garmentEdge = adjustHex(upperGarmentShadow, -20);
  const pantsEdge = adjustHex(pantsFill, -32);

  const pupilOffsetX = isSideEye ? 1.2 : 0;

  const resolvedAngle: IsometricAngle = isometric
    ? (isometricAngle ?? appearance.isometricAngle ?? 'left')
    : 'front';
  const isoSkewDeg =
    resolvedAngle === 'left' ? -1.85 : resolvedAngle === 'right' ? 1.85 : 0;
  const isoScaleX = resolvedAngle === 'front' ? 1 : 0.962;
  const isoLightDx =
    resolvedAngle === 'left' ? 3.2 : resolvedAngle === 'right' ? -3.2 : 0;
  const isoHeadCx =
    resolvedAngle === 'left' ? '32%' : resolvedAngle === 'right' ? '68%' : '38%';
  const isoPlinthShift =
    resolvedAngle === 'left' ? -1.5 : resolvedAngle === 'right' ? 1.5 : 0;

  const svgViewBox =
    activeFraming === 'portrait' ? '44 -12 132 124' : '0 -18 220 374';

  const isPartyFull = false;
  const partyBodyTransform: string | undefined = undefined;
  const partyHeadTransform: string | undefined = undefined;

  const bodyTransform =
    activeFraming === 'full'
      ? `translate(110, 326) skewY(${isoSkewDeg}) scale(${(heightScale * isoScaleX).toFixed(3)}, ${heightScale.toFixed(3)}) translate(-110, -326)`
      : isoSkewDeg !== 0
      ? `translate(110, 48) skewY(${(isoSkewDeg * 0.65).toFixed(2)}) scale(${isoScaleX.toFixed(3)}, 1) translate(-110, -48)`
      : undefined;

  const plinthTopFill = adjustHex(backdropHex, 28);
  const plinthLeftFill = adjustHex(accentHex, -12);
  const plinthRightFill = adjustHex(accentHex, -46);
  const plinthHalfW = Math.min(62, Math.max(40, 42 * sizeScale));
  const plinthHalfH = Math.round(plinthHalfW * 0.42);
  const plinthDepth = 13;
  const plinthCY = 327;
  const plinthCX = 110 + isoPlinthShift;

  // Sleek ZEPETO anatomical torso path: Neck Base (y=76.5) -> Shoulder (y=86) -> Bust (y=104) -> Waist (y=124) -> Hip Swell (y=149) -> Pelvis (y=164)
  const neckBaseL = 110 - neckHalf * 1.38;
  const neckBaseR = 110 + neckHalf * 1.38;
  const isRoundedMidsection =
    bodyShapeStr.includes('Round') ||
    bodyShapeStr.includes('Oval') ||
    bodyShapeStr.includes('Diamond');
  const effBustHalf = isRoundedMidsection ? Math.max(bustHalf, waHalf + 4) : bustHalf;
  const effWaHalf = isRoundedMidsection ? Math.max(waHalf + 4, bustHalf - 1) : waHalf;
  const effBustL = 110 - effBustHalf;
  const effBustR = 110 + effBustHalf;
  const effWaL = 110 - effWaHalf;
  const effWaR = 110 + effWaHalf;
  // Exact interpolated torso width where skirts/gowns attach at y=128 (16% from y=124 toward y=149)
  const skirtWaHalf = effWaHalf * 0.84 + hiHalf * 0.16;
  const skirtWaL = 110 - skirtWaHalf;
  const skirtWaR = 110 + skirtWaHalf;
  const shoulderSpan = Math.max(4, neckBaseL - shL);

  // Real-Human Anatomical Torso Path: Trapezius -> Deltoid Shoulder -> Ribcage/Bust -> Organic Waist -> Iliac Crest -> Pelvis
  const torsoPath = `M ${shL},85.5 C ${shL + shoulderSpan * 0.25},80.2 ${neckBaseL - shoulderSpan * 0.25},78.0 ${neckBaseL},76.2 Q 110,78.4 ${neckBaseR},76.2 C ${neckBaseR + shoulderSpan * 0.25},78.0 ${shR - shoulderSpan * 0.25},80.2 ${shR},85.5 C ${shR + 0.6},93.5 ${effBustR + 0.6},99.0 ${effBustR},105.5 C ${effBustR - 0.8},113.5 ${effWaR + 0.3},118.5 ${effWaR},124.0 C ${effWaR - 0.1},132.5 ${hiR - 0.5},139.0 ${hiR},149.0 C ${hiR + 0.2},155.5 ${hiR - 0.5},160.5 ${hiR - 1.4},164.2 Q 110,166.8 ${hiL + 1.4},164.2 C ${hiL + 0.5},160.5 ${hiL - 0.2},155.5 ${hiL},149.0 C ${hiL + 0.5},139.0 ${effWaL + 0.1},132.5 ${effWaL},124.0 C ${effWaL - 0.3},118.5 ${effBustL + 0.8},113.5 ${effBustL},105.5 C ${effBustL - 0.6},99.0 ${shL - 0.6},93.5 ${shL},85.5 Z`;

  const isMultiPieceBottom =
    !isDressOrRobe &&
    !isLabCoat &&
    !isTrenchCoat &&
    !ofName.includes('Jumpsuit') &&
    !ofName.includes('Bodysuit') &&
    !ofName.includes('Dashiki') &&
    !ofName.includes('Sari') &&
    !ofName.includes('Kimono') &&
    !ofName.includes('Hanbok');

  const multiPieceBottomStartY =
    isCropOrExposedMidriff ||
    ofName.includes('High-Waist') ||
    ofName.includes('Wide-Leg') ||
    ofName.includes('Yoga') ||
    ofName.includes('Leggings')
      ? 135
      : ofName.includes('Hoodie') ||
        ofName.includes('Puffer') ||
        ofName.includes('Jacket') ||
        ofName.includes('Bomber') ||
        ofName.includes('Letterman') ||
        ofName.includes('Blazer') ||
        ofName.includes('Tuxedo') ||
        ofName.includes('Anchor') ||
        ofName.includes('Techwear') ||
        ofName.includes('Apron')
      ? 154
      : 148;

  // Anatomically Sculpted Real-Human Legs (outer quadriceps, inner adductor, patella knee, asymmetric gastrocnemius calf & slim Achilles ankle)
  const lKneeC = (hiL + 110) * 0.25 + leftAnkleX * 0.75;
  const rKneeC = (hiR + 110) * 0.25 + rightAnkleX * 0.75;
  const kneeHalf = clamp(legWidthTop * (isBaggyOrFlarePants ? 0.68 : 0.48), 3.9, 11.8);
  const calfHalf = clamp(legWidthTop * (isBaggyOrFlarePants ? 0.72 : 0.56), 4.4, 12.6);
  const ankleHalf = clamp(legWidthAnkle * (isBaggyOrFlarePants ? 1.42 : 0.8), 3.0, 11.2);

  const lKneeOut = Math.max(46, lKneeC - kneeHalf);
  const lKneeIn = Math.min(108.5, lKneeC + kneeHalf);
  const lCalfOut = Math.max(46, (lKneeC * 0.25 + leftAnkleX * 0.75) - calfHalf * 1.04);
  const lCalfIn = Math.min(108.5, (lKneeC * 0.25 + leftAnkleX * 0.75) + calfHalf * 0.94);
  const lAnkOut = Math.max(46, leftAnkleX - ankleHalf);
  const lAnkIn = Math.min(108.7, leftAnkleX + ankleHalf);

  const rKneeIn = Math.max(111.5, rKneeC - kneeHalf);
  const rKneeOut = Math.min(174, rKneeC + kneeHalf);
  const rCalfIn = Math.max(111.5, (rKneeC * 0.25 + rightAnkleX * 0.75) - calfHalf * 0.94);
  const rCalfOut = Math.min(174, (rKneeC * 0.25 + rightAnkleX * 0.75) + calfHalf * 1.04);
  const rAnkIn = Math.max(111.3, rightAnkleX - ankleHalf);
  const rAnkOut = Math.min(174, rightAnkleX + ankleHalf);

  // Exact leg centerline at knee-high sock cuff (y=254) so stripes & cuff curves follow calf slope
  const lSockCX = lKneeC * 0.42 + leftAnkleX * 0.58;
  const rSockCX = rKneeC * 0.42 + rightAnkleX * 0.58;
  // Real-Human Proportional Footwear synced to slender ankle width
  const shoeToeOut = clamp(ankleHalf * 1.38, 5.2, 10.6);
  const shoeHeelIn = clamp(ankleHalf * 0.32, 1.3, 2.6);

  // Shared anatomical arm, elbow, forearm angle, wrist & grip coordinates (used by BOTH arms and Layer 12 hand props)
  const lShX = shL + 2.4;
  const lElX = Math.max(25, shL - 4.6);
  const lWrX = Math.max(23, Math.min(shL - 3.4, hiL - 4.4));
  const rShX = shR - 2.4;
  const rElX = Math.min(195, shR + 4.6);
  const rWrX = Math.min(197, Math.max(shR + 3.4, hiR + 4.4));
  const armUpperHalf = armStrokeInner * 0.47;
  const armElbowHalf = armStrokeInner * 0.36;
  const armWristHalf = Math.max(1.9, armStrokeInner * 0.26);
  const lWristAngle = clamp((Math.atan2(lElX - lWrX, 158 - 124) * 180) / Math.PI, -18, 18);
  const rWristAngle = clamp((Math.atan2(rElX - rWrX, 158 - 124) * 180) / Math.PI, -18, 18);
  const rWristRad = (rWristAngle * Math.PI) / 180;
  const rGripX = rWrX - Math.sin(rWristRad) * 8.6;
  const rGripY = 158 + Math.cos(rWristRad) * 8.6;

  // Multi-curve anatomical human leg silhouettes (hip -> quad -> knee -> gastrocnemius calf -> Achilles -> ankle)
  const lMidThighOut = Math.max(45, hiL * 0.72 + lKneeOut * 0.28 - (isBaggyOrFlarePants ? 0.6 : 1.8));
  const lMidThighIn = Math.min(109.2, 110 * 0.62 + lKneeIn * 0.38 + (isBaggyOrFlarePants ? 0.5 : 0.2));
  const rMidThighOut = Math.min(175, hiR * 0.72 + rKneeOut * 0.28 + (isBaggyOrFlarePants ? 0.6 : 1.8));
  const rMidThighIn = Math.max(110.8, 110 * 0.62 + rKneeIn * 0.38 - (isBaggyOrFlarePants ? 0.5 : 0.2));

  const leftLegPath = `M ${hiL + 0.4},150 C ${(hiL + 110) * 0.45},156 ${(hiL + 110) * 0.78},161.5 110,165.5 C ${lMidThighIn},188 ${lKneeIn + 0.6},216 ${lKneeIn},232 C ${lKneeIn - 0.1},240 ${lCalfIn + 1.0},252 ${lCalfIn},262 C ${lCalfIn - 0.6},278 ${lAnkIn + 0.8},294 ${lAnkIn},307 L ${lAnkOut},307 C ${lAnkOut - 0.7},294 ${lCalfOut - 0.6},278 ${lCalfOut},262 C ${lCalfOut - 0.5},251 ${lKneeOut - 0.2},240 ${lKneeOut},232 C ${lKneeOut - 0.8},215 ${lMidThighOut},182 ${hiL + 0.4},150 Z`;
  const rightLegPath = `M 110,165.5 C ${(hiR + 110) * 0.78},161.5 ${(hiR + 110) * 0.45},156 ${hiR - 0.4},150 C ${rMidThighOut},182 ${rKneeOut + 0.8},215 ${rKneeOut},232 C ${rKneeOut + 0.2},240 ${rCalfOut + 0.5},251 ${rCalfOut},262 C ${rCalfOut + 0.6},278 ${rAnkOut + 0.7},294 ${rAnkOut},307 L ${rAnkIn},307 C ${rAnkIn - 0.8},294 ${rCalfIn + 0.6},278 ${rCalfIn},262 C ${rCalfIn - 1.0},252 ${rKneeIn + 0.1},240 ${rKneeIn},232 C ${rKneeIn - 0.6},216 ${rMidThighIn},188 110,165.5 Z`;

  return (
    <div
      className={`relative flex items-center justify-center select-none overflow-hidden ${
        transparentBg
          ? 'bg-transparent border-0'
          : 'border border-[#0D0D12]/15 dark:border-white/15 bg-white/75 dark:bg-[#14101E]/75'
      } ${dimensionClasses} ${activeMoveAnimation ? 'animate-bounce' : ''} ${className}`}
    >
      {/* Dynamic Selectable Background Scene */}
      {!transparentBg && (
        <BackgroundSceneLayer
          styleName={outfit.backdropStyle}
          primaryHex={backdropHex}
          secondaryHex={backdropSecondaryHex}
        />
      )}

      {isLive && !transparentBg && (
        <div className="absolute top-2.5 left-2.5 bg-[#FF8000] text-[#0D0D12] px-2.5 py-0.5 rounded-md text-[10px] font-mono font-bold uppercase tracking-widest border border-[#0D0D12]/25 z-20">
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
          <clipPath id={`upper-torso-outline-clip-${uid}`}>
            <rect x="0" y="0" width="220" height={multiPieceBottomStartY} />
          </clipPath>
          <clipPath id={`lower-torso-outline-clip-${uid}`}>
            <rect x="0" y={multiPieceBottomStartY} width="220" height={Math.max(0, 151 - multiPieceBottomStartY)} />
          </clipPath>
          <clipPath id={`bare-shoulder-outline-clip-${uid}`}>
            <rect x="0" y="0" width="220" height="92" />
          </clipPath>
          <clipPath id={`torso-body-below-shoulders-clip-${uid}`}>
            <rect x="0" y="92" width="220" height="84" />
          </clipPath>
          <clipPath id={`skirt-torso-outline-clip-${uid}`}>
            <rect x="0" y="0" width="220" height={ofName.includes('Hanbok') ? 112 : 129} />
          </clipPath>
          <clipPath id={`coat-torso-outline-clip-${uid}`}>
            <rect x="0" y="0" width="220" height="161" />
          </clipPath>
          <clipPath id={`left-leg-clip-${uid}`}>
            <path d={leftLegPath} />
          </clipPath>
          <clipPath id={`right-leg-clip-${uid}`}>
            <path d={rightLegPath} />
          </clipPath>
          <clipPath id={`sock-band-clip-${uid}`}>
            <rect x="0" y="254" width="220" height="60" />
          </clipPath>
          <clipPath id={`head-clip-${uid}`}>
            <path d={headPath} />
          </clipPath>
          <clipPath id={`left-eye-clip-${uid}`}>
            <ellipse cx={leftEyeX} cy="44" rx={eyeRx} ry={eyeRy} />
          </clipPath>
          <clipPath id={`right-eye-clip-${uid}`}>
            <ellipse cx={rightEyeX} cy="44" rx={eyeRx} ry={eyeRy} />
          </clipPath>
          {/* ZEPETO Soft Airbrush & Subtle Ambient Drop Shadow Filters */}
          <filter id={`zepeto-blur-${uid}`} x="-25%" y="-25%" width="150%" height="150%">
            <feGaussianBlur stdDeviation="1.8" />
          </filter>
          <filter id={`zepeto-drop-${uid}`} x="-20%" y="-15%" width="140%" height="135%">
            <feDropShadow
              dx={isoLightDx}
              dy="2.6"
              stdDeviation="1.9"
              floodColor="#1D162B"
              floodOpacity={resolvedAngle === 'front' ? '0.18' : '0.24'}
            />
          </filter>
          {/* My Party World 3D Glossy Vinyl Skin, Limb, Garment, Hair & Ring-Light Iris Gradients */}
          <radialGradient id={`skin-grad-${uid}`} cx={isoHeadCx} cy="24%" r="76%">
            <stop offset="0%" stopColor={skinHighlight} />
            <stop offset="46%" stopColor={skinHex} />
            <stop offset="86%" stopColor={skinShadow} />
            <stop offset="100%" stopColor={adjustHex(skinShadow, -8)} />
          </radialGradient>
          <linearGradient id={`skin-limb-grad-${uid}`} x1={resolvedAngle === 'right' ? '100%' : '0%'} y1="0%" x2={resolvedAngle === 'right' ? '0%' : '100%'} y2="0%">
            <stop offset="0%" stopColor={skinHighlight} />
            <stop offset="44%" stopColor={skinHex} />
            <stop offset="100%" stopColor={skinShadow} />
          </linearGradient>
          <linearGradient id={`garment-grad-${uid}`} x1={resolvedAngle === 'right' ? '100%' : '0%'} y1="0%" x2={resolvedAngle === 'right' ? '0%' : '100%'} y2="100%">
            <stop offset="0%" stopColor={adjustHex(upperGarmentHighlight, 8)} />
            <stop offset="46%" stopColor={upperGarmentFill} />
            <stop offset="100%" stopColor={upperGarmentShadow} />
          </linearGradient>
          <linearGradient id={`pants-grad-${uid}`} x1={resolvedAngle === 'right' ? '100%' : '0%'} y1="0%" x2={resolvedAngle === 'right' ? '0%' : '100%'} y2="0%">
            <stop offset="0%" stopColor={adjustHex(pantsFill, 28)} />
            <stop offset="48%" stopColor={pantsFill} />
            <stop offset="100%" stopColor={adjustHex(pantsFill, -18)} />
          </linearGradient>
          <linearGradient id={`hair-grad-${uid}`} x1={resolvedAngle === 'right' ? '85%' : '15%'} y1="0%" x2={resolvedAngle === 'right' ? '15%' : '85%'} y2="100%">
            <stop offset="0%" stopColor={adjustHex(hairHighlight, 10)} />
            <stop offset={hasCustomHairHighlight ? '36%' : '44%'} stopColor={hairHex} />
            <stop offset="100%" stopColor={hasCustomHairHighlight ? adjustHex(hairHighlight, -8) : hairShadow} />
          </linearGradient>
          <linearGradient id={`facial-hair-grad-${uid}`} x1="0%" y1="0%" x2="100%" y2="100%">
            <stop offset="0%" stopColor={facialHairHighlight} />
            <stop offset="50%" stopColor={facialHairHex} />
            <stop offset="100%" stopColor={facialHairEdge} />
          </linearGradient>
          <radialGradient id={`iris-left-${uid}`} cx="50%" cy="62%" r="60%">
            <stop offset="0%" stopColor={eyeLightLeft} />
            <stop offset="48%" stopColor={eyeHexLeft} />
            <stop offset="86%" stopColor={eyeDarkLeft} />
            <stop offset="100%" stopColor={adjustHex(eyeDarkLeft, -26)} />
          </radialGradient>
          <radialGradient id={`iris-right-${uid}`} cx="50%" cy="62%" r="60%">
            <stop offset="0%" stopColor={eyeLightRight} />
            <stop offset="48%" stopColor={eyeHexRight} />
            <stop offset="86%" stopColor={eyeDarkRight} />
            <stop offset="100%" stopColor={adjustHex(eyeDarkRight, -26)} />
          </radialGradient>
          <radialGradient id={`cheek-blush-${uid}`} cx="50%" cy="50%" r="50%">
            <stop offset="0%" stopColor={blushHex} stopOpacity={hasCustomBlushColor ? '0.68' : '0.52'} />
            <stop offset="60%" stopColor={blushHex} stopOpacity={hasCustomBlushColor ? '0.30' : '0.20'} />
            <stop offset="100%" stopColor={blushHex} stopOpacity="0" />
          </radialGradient>
          <radialGradient id={`skin-head-shade-${uid}`} cx={isoHeadCx} cy="26%" r="74%">
            <stop offset="0%" stopColor={skinHighlight} stopOpacity="0.64" />
            <stop offset="48%" stopColor={skinHex} stopOpacity="0" />
            <stop offset="100%" stopColor={adjustHex(skinShadow, -10)} stopOpacity="0.44" />
          </radialGradient>
          <radialGradient id={`pedestal-glow-${uid}`} cx="50%" cy="50%" r="50%">
            <stop offset="0%" stopColor="#FFFFFF" stopOpacity="0.78" />
            <stop offset="58%" stopColor={accentHex} stopOpacity="0.30" />
            <stop offset="100%" stopColor="#FFFFFF" stopOpacity="0" />
          </radialGradient>
        </defs>

        {/* ZEPETO 3D Isometric Diamond Plinth & Grounding (sits flat below skew transform) */}
        {activeFraming === 'full' && isometric && !transparentBg && (
          <g id="iso-plinth">
            {/* Soft floating drop shadow beneath plinth */}
            <polygon
              points={`${plinthCX},${plinthCY - plinthHalfH + plinthDepth + 9} ${plinthCX + plinthHalfW + 5},${plinthCY + plinthDepth + 9} ${plinthCX},${plinthCY + plinthHalfH + plinthDepth + 9} ${plinthCX - plinthHalfW - 5},${plinthCY + plinthDepth + 9}`}
              fill={inkCol}
              opacity="0.16"
              filter={`url(#zepeto-blur-${uid})`}
            />
            {/* Left extruded isometric face */}
            <polygon
              points={`${plinthCX - plinthHalfW},${plinthCY} ${plinthCX},${plinthCY + plinthHalfH} ${plinthCX},${plinthCY + plinthHalfH + plinthDepth} ${plinthCX - plinthHalfW},${plinthCY + plinthDepth}`}
              fill={plinthLeftFill}
              stroke="#0D0D12"
              strokeOpacity="0.22"
              strokeWidth="0.9"
              strokeLinejoin="round"
            />
            {/* Right extruded isometric face */}
            <polygon
              points={`${plinthCX + plinthHalfW},${plinthCY} ${plinthCX},${plinthCY + plinthHalfH} ${plinthCX},${plinthCY + plinthHalfH + plinthDepth} ${plinthCX + plinthHalfW},${plinthCY + plinthDepth}`}
              fill={plinthRightFill}
              stroke="#0D0D12"
              strokeOpacity="0.26"
              strokeWidth="0.9"
              strokeLinejoin="round"
            />
            {/* Top diamond stage face */}
            <polygon
              points={`${plinthCX},${plinthCY - plinthHalfH} ${plinthCX + plinthHalfW},${plinthCY} ${plinthCX},${plinthCY + plinthHalfH} ${plinthCX - plinthHalfW},${plinthCY}`}
              fill={plinthTopFill}
              stroke="#FFFFFF"
              strokeOpacity="0.65"
              strokeWidth="1.2"
              strokeLinejoin="round"
            />
            {/* Inner square-color rim accents */}
            <polygon
              points={`${plinthCX},${plinthCY - plinthHalfH + 4} ${plinthCX + plinthHalfW - 9},${plinthCY} ${plinthCX},${plinthCY + plinthHalfH - 4} ${plinthCX - plinthHalfW + 9},${plinthCY}`}
              fill={`url(#pedestal-glow-${uid})`}
              stroke={accentHex}
              strokeOpacity="0.45"
              strokeWidth="0.8"
            />
            {/* 4-color Square Color Theory front edge bar */}
            <line x1={plinthCX - plinthHalfW} y1={plinthCY + plinthDepth - 2} x2={plinthCX - plinthHalfW * 0.5} y2={plinthCY + plinthHalfH * 0.5 + plinthDepth - 2} stroke="#FF00FF" strokeWidth="2.4" />
            <line x1={plinthCX - plinthHalfW * 0.5} y1={plinthCY + plinthHalfH * 0.5 + plinthDepth - 2} x2={plinthCX} y2={plinthCY + plinthHalfH + plinthDepth - 2} stroke="#FF8000" strokeWidth="2.4" />
            <line x1={plinthCX} y1={plinthCY + plinthHalfH + plinthDepth - 2} x2={plinthCX + plinthHalfW * 0.5} y2={plinthCY + plinthHalfH * 0.5 + plinthDepth - 2} stroke="#00E038" strokeWidth="2.4" />
            <line x1={plinthCX + plinthHalfW * 0.5} y1={plinthCY + plinthHalfH * 0.5 + plinthDepth - 2} x2={plinthCX + plinthHalfW} y2={plinthCY + plinthDepth - 2} stroke="#0080FF" strokeWidth="2.4" />
          </g>
        )}

        <g transform={bodyTransform} filter={isometric ? `url(#zepeto-drop-${uid})` : undefined}>
          {/* ZEPETO 3D Studio Floor Glow & Grounded Isometric Contact Shadow */}
          {activeFraming === 'full' && (
            <>
              {(!isometric || transparentBg) && (
                <polygon
                  points={`110,${325 - 10} ${110 + Math.min(48, 30 * sizeScale)},325 110,${325 + 10} ${110 - Math.min(48, 30 * sizeScale)},325`}
                  fill={inkCol}
                  opacity={transparentBg ? '0.28' : '0.18'}
                  filter={`url(#zepeto-blur-${uid})`}
                />
              )}
              <ellipse
                cx={110 + isoLightDx * 1.1}
                cy="326"
                rx={Math.min(40, 25 * sizeScale)}
                ry="4.2"
                fill={inkCol}
                opacity="0.24"
                filter={`url(#zepeto-blur-${uid})`}
              />
            </>
          )}

          {/* ================= 1. BACK HAIR LAYER (MY PARTY WORLD VOLUME + METRIC LENGTH 0-120 CM) ================= */}
          <g id="back-hair">
            <g transform={partyBodyTransform}>
            {!isShavedZeroCm && (
              <>
                {(isPonytail || isHybridPompTail) && hairLenCm >= 4 && (
                  <>
                    <path
                      d={`M ${110 - headTempleX - 1},34 Q ${110 - hairWidthSpread * 0.92},${hairMidY} ${110 - hairWidthSpread * 0.82},${hairDropY} Q 110,${Math.min(286, hairDropY + 8)} ${110 + hairWidthSpread * 0.82},${hairDropY} Q ${110 + hairWidthSpread * 0.92},${hairMidY} ${110 + headTempleX + 1},34 Z`}
                      fill={`url(#hair-grad-${uid})`}
                      stroke={hairEdge}
                      strokeWidth="1.05"
                      strokeLinejoin="round"
                    />
                    <path
                      d={`M ${110 - headTempleX * 0.72},42 Q ${110 - hairWidthSpread * 0.44},${hairMidY} ${110 - hairWidthSpread * 0.34},${Math.max(52, hairDropY - 6)}`}
                      fill="none"
                      stroke={hairHighlight}
                      strokeWidth="2.4"
                      strokeLinecap="round"
                      opacity="0.72"
                    />
                  </>
                )}

                {(isWaves || isLongStraight || isLongBob || (!isBoxBraids && !isLocs && !isPonytail && !isHybridPompTail && !isPigtails && !isVoluminousCurls && !isAfro && !isHijab && !isTurban && !isHood && hairLenCm >= 14)) && hairLenCm >= 6 && (
                  <>
                    <path
                      d={`M ${110 - headTempleX - 3.5},32 Q ${110 - hairWidthSpread - (isWaves ? 4 : 0)},${hairMidY} ${110 - hairWidthSpread * 0.84},${hairDropY} Q 110,${Math.min(286, hairDropY + (isWaves ? 10 : 5))} ${110 + hairWidthSpread * 0.84},${hairDropY} Q ${110 + hairWidthSpread + (isWaves ? 4 : 0)},${hairMidY} ${110 + headTempleX + 3.5},32 Z`}
                      fill={`url(#hair-grad-${uid})`}
                      stroke={hairEdge}
                      strokeWidth="1.05"
                      strokeLinejoin="round"
                    />
                    {hairLenCm >= 28 && (
                      <>
                        <path
                          d={`M ${110 - hairWidthSpread * 0.54},66 Q ${110 - hairWidthSpread * 0.7},${hairMidY} ${110 - hairWidthSpread * 0.6},${hairDropY - 6}`}
                          fill="none"
                          stroke={hairShadow}
                          strokeWidth="1.6"
                          strokeLinecap="round"
                          opacity="0.42"
                        />
                        <path
                          d={`M ${110 + hairWidthSpread * 0.54},66 Q ${110 + hairWidthSpread * 0.7},${hairMidY} ${110 + hairWidthSpread * 0.6},${hairDropY - 6}`}
                          fill="none"
                          stroke={hairShadow}
                          strokeWidth="1.6"
                          strokeLinecap="round"
                          opacity="0.42"
                        />
                      </>
                    )}
                  </>
                )}

                {isVoluminousCurls && hairLenCm >= 6 && (
                  <>
                    {hairDropY >= 68 && (
                      <>
                        <circle cx={110 - hairWidthSpread * 0.75} cy={Math.min(hairDropY - 8, 90)} r="12" fill={hairShadow} stroke={hairEdge} strokeWidth="1.05" />
                        <circle cx={110 + hairWidthSpread * 0.75} cy={Math.min(hairDropY - 8, 90)} r="12" fill={hairShadow} stroke={hairEdge} strokeWidth="1.05" />
                      </>
                    )}
                    {hairDropY >= 105 && (
                      <path
                        d={`M ${110 - headTempleX - 5},54 Q ${110 - hairWidthSpread * 1.02},${hairMidY} ${110 - hairWidthSpread * 0.82},${hairDropY} Q 110,${hairDropY + 10} ${110 + hairWidthSpread * 0.82},${hairDropY} Q ${110 + hairWidthSpread * 1.02},${hairMidY} ${110 + headTempleX + 5},54 Z`}
                        fill={hairShadow}
                        stroke={hairEdge}
                        strokeWidth="1.05"
                      />
                    )}
                  </>
                )}

                {isBoxBraids && hairLenCm >= 4 && (
                  <>
                    {[-11, -5.5, 0].flatMap((dx, i) => [
                      { bx: 110 - headTempleX - 3 + dx * 0.65, idx: i },
                      { bx: 110 + headTempleX + 3 - dx * 0.65, idx: i + 3 },
                    ]).map(({ bx, idx }) => {
                      const startY = 33 + (idx % 2) * 2;
                      const bLen = Math.max(14, hairDropY - startY);
                      return (
                        <g key={`${bx}-${idx}`}>
                          <rect
                            x={bx - 2.6}
                            y={startY}
                            width="5.2"
                            height={bLen}
                            rx="2.6"
                            fill={`url(#hair-grad-${uid})`}
                            stroke={hairEdge}
                            strokeWidth="0.95"
                          />
                          <circle cx={bx} cy={startY + bLen} r="2.4" fill={accentHex} stroke={hairEdge} strokeWidth="0.9" />
                        </g>
                      );
                    })}
                  </>
                )}

                {isLocs && hairLenCm >= 4 && (
                  <>
                    {[-9, -3.5, 2].flatMap((dx, i) => [
                      { lx: 110 - headTempleX - 2 + dx * 0.7, side: -1, idx: i },
                      { lx: 110 + headTempleX + 2 - dx * 0.7, side: 1, idx: i + 3 },
                    ]).map(({ lx, side, idx }) => {
                      const endY = Math.max(50, hairDropY - (idx % 2) * 4);
                      const ctrlX = lx + side * 4.5;
                      return (
                        <g key={`${lx}-${idx}`}>
                          <path
                            d={`M ${lx},32 Q ${ctrlX},${(32 + endY) * 0.52} ${lx + side * 2.5},${endY}`}
                            fill="none"
                            stroke={hairEdge}
                            strokeWidth="5.0"
                            strokeLinecap="round"
                          />
                          <path
                            d={`M ${lx},32 Q ${ctrlX},${(32 + endY) * 0.52} ${lx + side * 2.5},${endY}`}
                            fill="none"
                            stroke={hairHex}
                            strokeWidth="3.5"
                            strokeLinecap="round"
                          />
                        </g>
                      );
                    })}
                  </>
                )}

                {isAfro && hairDropY >= 100 && (
                  <path
                    d={`M ${110 - headTempleX - 7},47 Q ${110 - hairWidthSpread * 0.92},${hairMidY} ${110 - hairWidthSpread * 0.75},${hairDropY} Q 110,${hairDropY + 8} ${110 + hairWidthSpread * 0.75},${hairDropY} Q ${110 + hairWidthSpread * 0.92},${hairMidY} ${110 + headTempleX + 7},47 Z`}
                    fill={hairShadow}
                    stroke={hairEdge}
                    strokeWidth="1.05"
                  />
                )}

                {isPigtails && hairLenCm > 22 && (
                  <>
                    <path
                      d={`M ${110 - headTempleX - 2},39 Q ${110 - headTempleX - 24},${44 + (hairDropY - 44) * 0.45} ${110 - headTempleX - 14},${hairDropY} Q ${110 - headTempleX - 3},${hairDropY + 4} ${110 - headTempleX + 1},55 Z`}
                      fill={`url(#hair-grad-${uid})`}
                      stroke={hairEdge}
                      strokeWidth="1.05"
                      strokeLinejoin="round"
                    />
                    <path
                      d={`M ${110 + headTempleX + 2},39 Q ${110 + headTempleX + 24},${44 + (hairDropY - 44) * 0.45} ${110 + headTempleX + 14},${hairDropY} Q ${110 + headTempleX + 3},${hairDropY + 4} ${110 + headTempleX - 1},55 Z`}
                      fill={`url(#hair-grad-${uid})`}
                      stroke={hairEdge}
                      strokeWidth="1.05"
                      strokeLinejoin="round"
                    />
                  </>
                )}
              </>
            )}
            </g>

            {/* Crown & Head-Attached Back Hair scaled with My Party World Head */}
            <g transform={partyHeadTransform}>
              {!isShavedZeroCm && (
                <>
                  {isSpaceBuns && (
                    <>
                      <circle cx={110 - headTempleX - 6} cy={headTopY + 3} r={8.0 * clamp(hairTopScale, 0.7, 1.32)} fill={`url(#hair-grad-${uid})`} stroke={hairEdge} strokeWidth="1.0" />
                      <circle cx={110 + headTempleX + 6} cy={headTopY + 3} r={8.0 * clamp(hairTopScale, 0.7, 1.32)} fill={`url(#hair-grad-${uid})`} stroke={hairEdge} strokeWidth="1.0" />
                      <path d={`M ${110 - headTempleX - 10},${headTopY} Q ${110 - headTempleX - 6},${headTopY - 4} ${110 - headTempleX - 2},${headTopY}`} fill="none" stroke={hairHighlight} strokeWidth="2.2" strokeLinecap="round" opacity="0.88" />
                      <path d={`M ${110 + headTempleX + 2},${headTopY} Q ${110 + headTempleX + 6},${headTopY - 4} ${110 + headTempleX + 10},${headTopY}`} fill="none" stroke={hairHighlight} strokeWidth="2.2" strokeLinecap="round" opacity="0.88" />
                    </>
                  )}
                  {isChignonOrHalo && (
                    <>
                      <circle cx="110" cy={headTopY - 1} r={9.0 * clamp(hairTopScale, 0.7, 1.35)} fill={hairShadow} stroke={hairEdge} strokeWidth="1.0" />
                      <ellipse cx="110" cy={headChinY + 4} rx={11.5 * clamp(hairTopScale, 0.75, 1.35)} ry={5.5 + Math.min(hairLenCm, 40) * 0.14} fill={hairShadow} stroke={hairEdge} strokeWidth="1.0" />
                    </>
                  )}
                  {isVoluminousCurls && hairLenCm >= 6 && (
                    <>
                      <circle cx="110" cy={headTopY + 6} r={16.5 + Math.min(hairLenCm, 45) * 0.15} fill={`url(#hair-grad-${uid})`} stroke={hairEdge} strokeWidth="1.0" />
                      <circle cx={110 - headTempleX - 6} cy="47" r={10.2 + Math.min(hairLenCm, 40) * 0.11} fill={`url(#hair-grad-${uid})`} stroke={hairEdge} strokeWidth="1.0" />
                      <circle cx={110 + headTempleX + 6} cy="47" r={10.2 + Math.min(hairLenCm, 40) * 0.11} fill={`url(#hair-grad-${uid})`} stroke={hairEdge} strokeWidth="1.0" />
                    </>
                  )}
                  {isAfro && (
                    <circle cx="110" cy="36" r={clamp(headTempleX + 4 + hairLenCm * 0.28, 21, 38)} fill={`url(#hair-grad-${uid})`} stroke={hairEdge} strokeWidth="1.05" />
                  )}
                  {isPigtails && hairLenCm >= 4 && (
                    <>
                      {hairLenCm <= 22 && (
                        <>
                          <circle cx={110 - headTempleX - 9} cy="43" r={8.2 + hairLenCm * 0.24} fill={`url(#hair-grad-${uid})`} stroke={hairEdge} strokeWidth="1.0" />
                          <circle cx={110 + headTempleX + 9} cy="43" r={8.2 + hairLenCm * 0.24} fill={`url(#hair-grad-${uid})`} stroke={hairEdge} strokeWidth="1.0" />
                        </>
                      )}
                      <circle cx={110 - headTempleX - 1} cy="41" r="2.9" fill={accentHex} stroke={hairEdge} strokeWidth="0.9" />
                      <circle cx={110 + headTempleX + 1} cy="41" r="2.9" fill={accentHex} stroke={hairEdge} strokeWidth="0.9" />
                    </>
                  )}
                  {isFloppyEars && (
                    <>
                      <ellipse cx={110 - headTempleX - 7} cy={45 + Math.min(18, hairLenCm * 0.28)} rx="6.0" ry={11 + Math.min(19, hairLenCm * 0.34)} transform={`rotate(14 ${110 - headTempleX - 7} ${45 + Math.min(18, hairLenCm * 0.28)})`} fill={`url(#hair-grad-${uid})`} stroke={hairEdge} strokeWidth="1.0" />
                      <ellipse cx={110 + headTempleX + 7} cy={45 + Math.min(18, hairLenCm * 0.28)} rx="6.0" ry={11 + Math.min(19, hairLenCm * 0.34)} transform={`rotate(-14 ${110 + headTempleX + 7} ${45 + Math.min(18, hairLenCm * 0.28)})`} fill={`url(#hair-grad-${uid})`} stroke={hairEdge} strokeWidth="1.0" />
                    </>
                  )}
                </>
              )}

              {isHijab && (
                <path
                  d={`M ${110 - headTempleX - 8},${Math.max(76, Math.min(isPartyFull ? 112 : 162, hairDropY))} Q ${110 - headTempleX - 10},${headTopY - 2} 110,${headTopY - 2} Q ${110 + headTempleX + 10},${headTopY - 2} ${110 + headTempleX + 8},${Math.max(76, Math.min(isPartyFull ? 112 : 162, hairDropY))} Q ${110 + headTempleX * 0.65},${Math.max(84, Math.min(isPartyFull ? 118 : 170, hairDropY + 8))} 110,${Math.max(82, Math.min(isPartyFull ? 116 : 168, hairDropY + 6))} Q ${110 - headTempleX * 0.65},${Math.max(84, Math.min(isPartyFull ? 118 : 170, hairDropY + 8))} ${110 - headTempleX - 8},${Math.max(76, Math.min(isPartyFull ? 112 : 162, hairDropY))} Z`}
                  fill={`url(#hair-grad-${uid})`}
                  stroke={hairEdge}
                  strokeWidth="1.05"
                  strokeLinejoin="round"
                />
              )}
              {isTurban && (
                <path
                  d={`M ${110 - headTempleX - 4},45 Q ${110 - headTempleX - 7},${headTopY - 7} 110,${headTopY - 7} Q ${110 + headTempleX + 7},${headTopY - 7} ${110 + headTempleX + 4},45 Q ${110 + headTempleX * 0.6},37 110,39 Q ${110 - headTempleX * 0.6},37 ${110 - headTempleX - 4},45 Z`}
                  fill={`url(#hair-grad-${uid})`}
                  stroke={hairEdge}
                  strokeWidth="1.05"
                  strokeLinejoin="round"
                />
              )}
              {isHood && (
                <path
                  d={`M ${110 - headTempleX - 6},74 Q ${110 - headTempleX - 7},${headTopY - 4} 110,${headTopY - 4} Q ${110 + headTempleX + 7},${headTopY - 4} ${110 + headTempleX + 6},74 Z`}
                  fill={upperGarmentShadow}
                  stroke={garmentEdge}
                  strokeWidth="1.05"
                  strokeLinejoin="round"
                />
              )}
            </g>
          </g>

          {/* Compact My Party World Body Container (Legs, Arms, Neck, Torso) */}
          <g transform={partyBodyTransform}>
          {/* ================= 2. MY PARTY WORLD SCULPTED LEGS, CALF-HUGGING SOCKS & CHUNKY 3D FOOTWEAR ================= */}
          <g id="human-legs">
            {/* Left & Right Anatomically Tapered Legs */}
            <path
              d={leftLegPath}
              fill={pantsFill === skinHex ? `url(#skin-limb-grad-${uid})` : `url(#pants-grad-${uid})`}
              stroke={pantsFill === skinHex ? skinEdge : pantsEdge}
              strokeWidth="1.0"
              strokeLinejoin="round"
            />
            <path
              d={rightLegPath}
              fill={pantsFill === skinHex ? `url(#skin-limb-grad-${uid})` : `url(#pants-grad-${uid})`}
              stroke={pantsFill === skinHex ? skinEdge : pantsEdge}
              strokeWidth="1.0"
              strokeLinejoin="round"
            />

            {/* Anatomical Bare-Leg Thigh, Patella Kneecap, Shin & Ankle Contour Shading */}
            {pantsFill === skinHex && (
              <>
                <path d={`M ${lMidThighOut + 2.6},168 Q ${(lMidThighOut + lKneeOut) * 0.5 + 2.2},198 ${lKneeC - 1.2},224`} fill="none" stroke={skinHighlight} strokeWidth="2.0" strokeLinecap="round" opacity="0.34" />
                <path d={`M ${rMidThighOut - 2.6},168 Q ${(rMidThighOut + rKneeOut) * 0.5 - 2.2},198 ${rKneeC + 1.2},224`} fill="none" stroke={skinHighlight} strokeWidth="2.0" strokeLinecap="round" opacity="0.34" />
                <ellipse cx={lKneeC} cy="232.5" rx={Math.max(2.0, kneeHalf * 0.46)} ry="4.4" fill={skinHighlight} opacity="0.46" />
                <ellipse cx={rKneeC} cy="232.5" rx={Math.max(2.0, kneeHalf * 0.46)} ry="4.4" fill={skinHighlight} opacity="0.46" />
                <path d={`M ${lKneeC - kneeHalf * 0.55},235.5 Q ${lKneeC},238.2 ${lKneeC + kneeHalf * 0.55},235.5`} fill="none" stroke={skinShadow} strokeWidth="0.7" opacity="0.36" strokeLinecap="round" />
                <path d={`M ${rKneeC - kneeHalf * 0.55},235.5 Q ${rKneeC},238.2 ${rKneeC + kneeHalf * 0.55},235.5`} fill="none" stroke={skinShadow} strokeWidth="0.7" opacity="0.36" strokeLinecap="round" />
                <path d={`M ${lKneeC - 1.0},244 Q ${(lKneeC + leftAnkleX) * 0.5 - 0.8},268 ${leftAnkleX - 0.5},294`} fill="none" stroke={skinHighlight} strokeWidth="1.5" strokeLinecap="round" opacity="0.36" />
                <path d={`M ${rKneeC + 1.0},244 Q ${(rKneeC + rightAnkleX) * 0.5 + 0.8},268 ${rightAnkleX + 0.5},294`} fill="none" stroke={skinHighlight} strokeWidth="1.5" strokeLinecap="round" opacity="0.36" />
                <ellipse cx={lAnkOut + 1.0} cy="303.5" rx="0.9" ry="1.6" fill={skinHighlight} opacity="0.5" />
                <ellipse cx={lAnkIn - 1.0} cy="302.5" rx="0.9" ry="1.5" fill={skinShadow} opacity="0.32" />
                <ellipse cx={rAnkOut - 1.0} cy="303.5" rx="0.9" ry="1.6" fill={skinHighlight} opacity="0.5" />
                <ellipse cx={rAnkIn + 1.0} cy="302.5" rx="0.9" ry="1.5" fill={skinShadow} opacity="0.32" />
              </>
            )}

            {/* Real-Life Denim Fly & Pocket Stitching */}
            {isJeans && !isDressOrRobe && (
              <g stroke="#93C5FD" strokeWidth="0.9" fill="none" opacity="0.62">
                <path d="M 110,154 L 110,168 Q 108,171 106,171" />
                <path d={`M ${hiL + 4},158 Q ${hiL + 11},166 ${hiL + 14},158`} />
                <path d={`M ${hiR - 4},158 Q ${hiR - 11},166 ${hiR - 14},158`} />
              </g>
            )}

            {/* ZEPETO-Style Glossy Contour Seam for Tight Leggings / Yoga */}
            {isLeggingsOrTightPants && (
              <>
                <path d={`M ${hiL + 4},172 Q ${lKneeOut + 4},236 ${lAnkOut + 2.2},302`} fill="none" stroke="#FFFFFF" strokeWidth="1.3" strokeLinecap="round" opacity="0.4" />
                <path d={`M ${hiR - 4},172 Q ${rKneeOut - 4},236 ${rAnkOut - 2.2},302`} fill="none" stroke="#FFFFFF" strokeWidth="1.3" strokeLinecap="round" opacity="0.4" />
              </>
            )}

            {/* Athletic Track / Jogger Ankle Cuffs & Stripes */}
            {ofName.includes('Joggers') && (
              <>
                <rect x={lAnkOut - 0.8} y="298.5" width={lAnkIn - lAnkOut + 1.6} height="6.0" rx="2.4" fill={adjustHex(pantsFill, -18)} stroke={pantsEdge} strokeWidth="0.9" />
                <rect x={rAnkIn - 0.8} y="298.5" width={rAnkOut - rAnkIn + 1.6} height="6.0" rx="2.4" fill={adjustHex(pantsFill, -18)} stroke={pantsEdge} strokeWidth="0.9" />
              </>
            )}

            {ofName.includes('Track') && (
              <>
                <path d={`M ${hiL + 2},168 Q ${lKneeOut + 2.5},236 ${lAnkOut + 1.5},304`} fill="none" stroke={accentHex === '#0D0D12' ? '#FFFFFF' : accentHex} strokeWidth="2.0" />
                <path d={`M ${hiR - 2},168 Q ${rKneeOut - 2.5},236 ${rAnkOut - 1.5},304`} fill="none" stroke={accentHex === '#0D0D12' ? '#FFFFFF' : accentHex} strokeWidth="2.0" />
              </>
            )}

            {(ofName.includes('Cargo') || ofName.includes('Parachute')) && !isMiniSkirtOrDress && (() => {
              const pW = clamp(legWidthTop * 0.72, 6.2, 10.2);
              const lThighOut = Math.max(46, (hiL + lKneeOut) * 0.5 - 1.2);
              const rThighOut = Math.min(174, (hiR + rKneeOut) * 0.5 + 1.2);
              return (
                <>
                  <rect x={lThighOut - pW * 0.35} y="198" width={pW} height="15" rx="2.5" fill={adjustHex(pantsFill, -16)} stroke={pantsEdge} strokeWidth="0.95" />
                  <rect x={rThighOut - pW * 0.65} y="198" width={pW} height="15" rx="2.5" fill={adjustHex(pantsFill, -16)} stroke={pantsEdge} strokeWidth="0.95" />
                </>
              );
            })()}

            {isShorts && (() => {
              const lHemOut = (hiL + lKneeOut) * 0.5 - 1.0;
              const lHemIn = lKneeIn + 1.2;
              const rHemIn = rKneeIn - 1.2;
              const rHemOut = (hiR + rKneeOut) * 0.5 + 1.0;
              return (
                <>
                  <path
                    d={`M ${hiL + 0.1},146 L ${hiR - 0.1},146 Q ${hiR + 0.6},173 ${rHemOut},200 L ${rHemIn},200 Q 110,173 110,169 Q 110,173 ${lHemIn},200 L ${lHemOut},200 Q ${hiL - 0.6},173 ${hiL + 0.1},146 Z`}
                    fill={shortsFabricFill}
                    stroke={adjustHex(shortsFabricFill, -28)}
                    strokeWidth="0.95"
                    strokeLinejoin="round"
                  />
                  {/* Subtle stitched shorts hem lines */}
                  <line x1={lHemOut + 0.6} y1="196.5" x2={lHemIn - 0.6} y2="196.5" stroke={adjustHex(shortsFabricFill, -26)} strokeWidth="0.8" opacity="0.65" />
                  <line x1={rHemIn + 0.6} y1="196.5" x2={rHemOut - 0.6} y2="196.5" stroke={adjustHex(shortsFabricFill, -26)} strokeWidth="0.8" opacity="0.65" />
                </>
              );
            })()}

            {/* Preppy Knee-High Socks Clipped Anatomically to Calf & Ankle Centerline */}
            {isMiniSkirtOrDress && !ofName.includes('Kimono') && !ofName.includes('Cloak') && (
              <>
                <g clipPath={`url(#left-leg-clip-${uid})`}>
                  <path
                    d={`M ${lSockCX - calfHalf - 6},254 Q ${lSockCX},257.2 ${lSockCX + calfHalf + 6},254 L ${lSockCX + calfHalf + 6},314 L ${lSockCX - calfHalf - 6},314 Z`}
                    fill={socksHex}
                  />
                  <rect x={lSockCX - calfHalf} y="254" width={Math.max(4, calfHalf * 0.68)} height="58" fill={socksHighlight} opacity="0.56" />
                  <rect x={lSockCX + calfHalf * 0.25} y="254" width={Math.max(4, calfHalf * 0.85)} height="58" fill={socksShadow} opacity="0.52" />
                  <path
                    d={`M ${lSockCX - calfHalf - 6},254.2 Q ${lSockCX},257.4 ${lSockCX + calfHalf + 6},254.2`}
                    fill="none"
                    stroke={socksTrim}
                    strokeWidth="1.15"
                  />
                  <path
                    d={`M ${lSockCX - calfHalf - 6},258.5 Q ${lSockCX},261.6 ${lSockCX + calfHalf + 6},258.5`}
                    fill="none"
                    stroke={accentHex === '#0D0D12' ? outfitHex : accentHex}
                    strokeWidth="1.5"
                  />
                  <path
                    d={`M ${lSockCX - calfHalf - 6},262.0 Q ${lSockCX},265.0 ${lSockCX + calfHalf + 6},262.0`}
                    fill="none"
                    stroke={accentHex === '#0D0D12' ? outfitHex : accentHex}
                    strokeWidth="1.2"
                  />
                </g>
                <g clipPath={`url(#right-leg-clip-${uid})`}>
                  <path
                    d={`M ${rSockCX - calfHalf - 6},254 Q ${rSockCX},257.2 ${rSockCX + calfHalf + 6},254 L ${rSockCX + calfHalf + 6},314 L ${rSockCX - calfHalf - 6},314 Z`}
                    fill={socksHex}
                  />
                  <rect x={rSockCX - calfHalf - 1} y="254" width={Math.max(4, calfHalf * 0.85)} height="58" fill={socksShadow} opacity="0.52" />
                  <rect x={rSockCX + calfHalf * 0.2} y="254" width={Math.max(4, calfHalf * 0.68)} height="58" fill={socksHighlight} opacity="0.56" />
                  <path
                    d={`M ${rSockCX - calfHalf - 6},254.2 Q ${rSockCX},257.4 ${rSockCX + calfHalf + 6},254.2`}
                    fill="none"
                    stroke={socksTrim}
                    strokeWidth="1.15"
                  />
                  <path
                    d={`M ${rSockCX - calfHalf - 6},258.5 Q ${rSockCX},261.6 ${rSockCX + calfHalf + 6},258.5`}
                    fill="none"
                    stroke={accentHex === '#0D0D12' ? outfitHex : accentHex}
                    strokeWidth="1.5"
                  />
                  <path
                    d={`M ${rSockCX - calfHalf - 6},262.0 Q ${rSockCX},265.0 ${rSockCX + calfHalf + 6},262.0`}
                    fill="none"
                    stroke={accentHex === '#0D0D12' ? outfitHex : accentHex}
                    strokeWidth="1.2"
                  />
                </g>
                <g clipPath={`url(#sock-band-clip-${uid})`}>
                  <path d={leftLegPath} fill="none" stroke={socksTrim} strokeWidth="0.95" strokeLinejoin="round" />
                  <path d={rightLegPath} fill="none" stroke={socksTrim} strokeWidth="0.95" strokeLinejoin="round" />
                </g>
              </>
            )}

            {/* Realistic Proportionate Human Footwear (Arched Vamp, Tailored Sole, Grounded Flush at y=324.5) */}
            {isFullGown || isMidiSkirtOrDress ? (
              <>
                {/* Sleek Strappy Heels with Natural Arch & Ankle Strap */}
                <path d={`M ${lAnkOut - 0.7},305.5 L ${lAnkIn + 0.7},305.5 L ${lAnkIn + shoeHeelIn},324.5 L ${lAnkIn - 1.2},324.5 L ${lAnkIn - 1.7},317.8 Q ${leftAnkleX - shoeToeOut * 0.36},324.8 ${lAnkOut - shoeToeOut * 0.9},323.5 Q ${lAnkOut - shoeToeOut * 0.98},316.5 ${lAnkOut - 0.7},305.5 Z`} fill={hasCustomShoeColor ? shoeHex : accentHex === '#0D0D12' ? '#1E1B26' : accentHex} stroke={inkCol} strokeOpacity="0.65" strokeWidth="0.9" strokeLinejoin="round" />
                <path d={`M ${lAnkOut - 0.6},308 Q ${leftAnkleX},309.5 ${lAnkIn + 0.6},308`} fill="none" stroke="#FFFFFF" strokeWidth="0.85" opacity="0.62" />
                <ellipse cx={lAnkOut - shoeToeOut * 0.3} cy="316" rx="2.1" ry="0.9" fill="#FFFFFF" opacity="0.4" />
                <path d={`M ${rAnkIn - 0.7},305.5 L ${rAnkOut + 0.7},305.5 Q ${rAnkOut + shoeToeOut * 0.98},316.5 ${rAnkOut + shoeToeOut * 0.9},323.5 Q ${rightAnkleX + shoeToeOut * 0.36},324.8 ${rAnkIn + 1.7},317.8 L ${rAnkIn + 1.2},324.5 L ${rAnkIn - shoeHeelIn},324.5 Z`} fill={hasCustomShoeColor ? shoeHex : accentHex === '#0D0D12' ? '#1E1B26' : accentHex} stroke={inkCol} strokeOpacity="0.65" strokeWidth="0.9" strokeLinejoin="round" />
                <path d={`M ${rAnkIn - 0.6},308 Q ${rightAnkleX},309.5 ${rAnkOut + 0.6},308`} fill="none" stroke="#FFFFFF" strokeWidth="0.85" opacity="0.62" />
                <ellipse cx={rAnkOut + shoeToeOut * 0.3} cy="316" rx="2.1" ry="0.9" fill="#FFFFFF" opacity="0.4" />
              </>
            ) : isMiniSkirtOrDress || ofName.includes('Blazer') || ofName.includes('Tuxedo') || ofName.includes('Anchor') || ofName.includes('Oxford') || ofName.includes('Overcoat') ? (
              <>
                {/* Tailored Low-Profile Loafers / Oxfords / Mary Janes */}
                <path d={`M ${lAnkOut - 0.8},306.5 Q ${leftAnkleX},308.5 ${lAnkIn + 0.8},306.5 L ${lAnkIn + shoeHeelIn},323.0 Q ${leftAnkleX - 1.5},324.6 ${lAnkOut - shoeToeOut * 0.9},323.0 Q ${lAnkOut - shoeToeOut * 0.98},314.8 ${lAnkOut - 0.8},306.5 Z`} fill={hasCustomShoeColor ? shoeHex : '#241E33'} stroke={hasCustomShoeColor ? adjustHex(shoeHex, -32) : '#181226'} strokeOpacity="0.72" strokeWidth="0.9" strokeLinejoin="round" />
                <rect x={lAnkOut - shoeToeOut * 0.88} y="321.5" width={shoeToeOut * 0.88 + ankleHalf * 2 + shoeHeelIn} height="3.0" rx="1.2" fill={hasCustomShoeColor ? adjustHex(shoeHex, -44) : '#141020'} />
                <ellipse cx={lAnkOut - shoeToeOut * 0.28} cy="314.5" rx="2.3" ry="0.95" fill="#FFFFFF" opacity="0.38" />
                <path d={`M ${rAnkIn - 0.8},306.5 Q ${rightAnkleX},308.5 ${rAnkOut + 0.8},306.5 Q ${rAnkOut + shoeToeOut * 0.98},314.8 ${rAnkOut + shoeToeOut * 0.9},323.0 Q ${rightAnkleX + 1.5},324.6 ${rAnkIn - shoeHeelIn},323.0 Z`} fill={hasCustomShoeColor ? shoeHex : '#241E33'} stroke={hasCustomShoeColor ? adjustHex(shoeHex, -32) : '#181226'} strokeOpacity="0.72" strokeWidth="0.9" strokeLinejoin="round" />
                <rect x={rAnkIn - shoeHeelIn} y="321.5" width={shoeToeOut * 0.88 + ankleHalf * 2 + shoeHeelIn} height="3.0" rx="1.2" fill={hasCustomShoeColor ? adjustHex(shoeHex, -44) : '#141020'} />
                <ellipse cx={rAnkOut + shoeToeOut * 0.28} cy="314.5" rx="2.3" ry="0.95" fill="#FFFFFF" opacity="0.38" />
              </>
            ) : ofName.includes('Biker') || ofName.includes('Trench') || ofName.includes('Corset') || ofName.includes('Techwear') ? (
              <>
                {/* Fitted Anatomical Chelsea / Lace-Up Ankle Boots */}
                <path d={`M ${lAnkOut - 1.3},291 L ${lAnkIn + 1.3},291 L ${lAnkIn + shoeHeelIn + 0.3},322.2 Q ${leftAnkleX - 1.8},324.6 ${lAnkOut - shoeToeOut * 0.92},322.2 Q ${lAnkOut - shoeToeOut},313.5 ${lAnkOut - 1.3},303 Z`} fill={hasCustomShoeColor ? shoeHex : '#1E1B26'} stroke={hasCustomShoeColor ? adjustHex(shoeHex, -32) : '#110E18'} strokeOpacity="0.72" strokeWidth="0.9" strokeLinejoin="round" />
                <ellipse cx={lAnkOut - shoeToeOut * 0.26} cy="313.5" rx="2.2" ry="0.95" fill="#FFFFFF" opacity="0.34" />
                <rect x={lAnkOut - shoeToeOut * 0.9} y="321.1" width={shoeToeOut * 0.9 + ankleHalf * 2 + shoeHeelIn + 0.3} height="3.4" rx="1.2" fill={hasCustomShoeColor ? adjustHex(shoeHex, -44) : '#0F0D15'} />
                <path d={`M ${rAnkIn - 1.3},291 L ${rAnkOut + 1.3},291 Q ${rAnkOut + shoeToeOut},313.5 ${rAnkOut + shoeToeOut * 0.92},322.2 Q ${rightAnkleX + 1.8},324.6 ${rAnkIn - shoeHeelIn - 0.3},322.2 Z`} fill={hasCustomShoeColor ? shoeHex : '#1E1B26'} stroke={hasCustomShoeColor ? adjustHex(shoeHex, -32) : '#110E18'} strokeOpacity="0.72" strokeWidth="0.9" strokeLinejoin="round" />
                <ellipse cx={rAnkOut + shoeToeOut * 0.26} cy="313.5" rx="2.2" ry="0.95" fill="#FFFFFF" opacity="0.34" />
                <rect x={rAnkIn - shoeHeelIn - 0.3} y="321.1" width={shoeToeOut * 0.9 + ankleHalf * 2 + shoeHeelIn + 0.3} height="3.4" rx="1.2" fill={hasCustomShoeColor ? adjustHex(shoeHex, -44) : '#0F0D15'} />
              </>
            ) : (
              <>
                {/* Sleek Realistic Low-Top Athletic Sneakers */}
                <path d={`M ${lAnkOut - 1.0},305.5 Q ${leftAnkleX},307.5 ${lAnkIn + 1.0},305.5 L ${lAnkIn + shoeHeelIn + 0.3},322.0 Q ${leftAnkleX - 1.6},324.4 ${lAnkOut - shoeToeOut * 0.94},322.0 Q ${lAnkOut - shoeToeOut},313.8 ${lAnkOut - 1.0},305.5 Z`} fill={hasCustomShoeColor ? shoeHex : '#241E33'} stroke={hasCustomShoeColor ? adjustHex(shoeHex, -32) : '#181226'} strokeOpacity="0.7" strokeWidth="0.9" strokeLinejoin="round" />
                <ellipse cx={lAnkOut - shoeToeOut * 0.26} cy="313.5" rx="2.3" ry="1.0" fill="#FFFFFF" opacity="0.38" />
                <path d={`M ${lAnkOut - shoeToeOut * 0.4},312 L ${lAnkIn - 0.4},311.5 M ${lAnkOut - shoeToeOut * 0.55},314.6 L ${lAnkIn - 0.7},314.2`} stroke="#FFFFFF" strokeWidth="0.75" strokeLinecap="round" opacity="0.7" />
                <rect x={lAnkOut - shoeToeOut * 0.94} y="321.1" width={shoeToeOut * 0.94 + ankleHalf * 2 + shoeHeelIn + 0.3} height="3.4" rx="1.6" fill="#FFFFFF" stroke="#CBD5E1" strokeWidth="0.7" />
                <path d={`M ${rAnkIn - 1.0},305.5 Q ${rightAnkleX},307.5 ${rAnkOut + 1.0},305.5 Q ${rAnkOut + shoeToeOut},313.8 ${rAnkOut + shoeToeOut * 0.94},322.0 Q ${rightAnkleX + 1.6},324.4 ${rAnkIn - shoeHeelIn - 0.3},322.0 Z`} fill={hasCustomShoeColor ? shoeHex : '#241E33'} stroke={hasCustomShoeColor ? adjustHex(shoeHex, -32) : '#181226'} strokeOpacity="0.7" strokeWidth="0.9" strokeLinejoin="round" />
                <ellipse cx={rAnkOut + shoeToeOut * 0.26} cy="313.5" rx="2.3" ry="1.0" fill="#FFFFFF" opacity="0.38" />
                <path d={`M ${rAnkOut + shoeToeOut * 0.4},312 L ${rAnkIn + 0.4},311.5 M ${rAnkOut + shoeToeOut * 0.55},314.6 L ${rAnkIn + 0.7},314.2`} stroke="#FFFFFF" strokeWidth="0.75" strokeLinecap="round" opacity="0.7" />
                <rect x={rAnkIn - shoeHeelIn - 0.3} y="321.1" width={shoeToeOut * 0.94 + ankleHalf * 2 + shoeHeelIn + 0.3} height="3.4" rx="1.6" fill="#FFFFFF" stroke="#CBD5E1" strokeWidth="0.7" />
              </>
            )}
          </g>

          {/* ================= 3. ANATOMICAL HUMAN ARMS (DELTOID -> BICEP -> ELBOW -> FOREARM -> WRIST) & 5-FINGER HANDS ================= */}
          {(() => {
            const upperHalf = armUpperHalf;
            const elbowHalf = armElbowHalf;
            const wristHalf = armWristHalf;
            const bicepOut = upperHalf * (muscleDef ? 1.18 : 1.06);
            const forearmOut = elbowHalf * (muscleDef ? 1.24 : 1.14);

            const leftArmPath = `M ${lShX + upperHalf * 0.34},86.2 C ${lShX - upperHalf * 0.88},85.0 ${lShX - upperHalf * 1.28},91.0 ${lShX - bicepOut},103.5 C ${lShX - bicepOut + 0.2},112.5 ${lElX - elbowHalf * 0.96},119.0 ${lElX - elbowHalf},124.0 C ${lElX - forearmOut},131.0 ${lElX - forearmOut * 0.92},140.5 ${lWrX - wristHalf},158.0 L ${lWrX + wristHalf},158.0 C ${lElX + elbowHalf * 1.02},140.5 ${lElX + elbowHalf * 0.94},131.0 ${lElX + elbowHalf * 0.92},124.0 C ${lElX + elbowHalf * 0.94},118.5 ${lShX + upperHalf * 0.95},112.0 ${lShX + upperHalf * 0.88},102.5 Z`;
            const rightArmPath = `M ${rShX - upperHalf * 0.34},86.2 C ${rShX + upperHalf * 0.88},85.0 ${rShX + upperHalf * 1.28},91.0 ${rShX + bicepOut},103.5 C ${rShX + bicepOut - 0.2},112.5 ${rElX + elbowHalf * 0.96},119.0 ${rElX + elbowHalf},124.0 C ${rElX + forearmOut},131.0 ${rElX + forearmOut * 0.92},140.5 ${rWrX + wristHalf},158.0 L ${rWrX - wristHalf},158.0 C ${rElX - elbowHalf * 1.02},140.5 ${rElX - elbowHalf * 0.94},131.0 ${rElX - elbowHalf * 0.92},124.0 C ${rElX - elbowHalf * 0.94},118.5 ${rShX - upperHalf * 0.95},112.0 ${rShX - upperHalf * 0.88},102.5 Z`;

            const lShortEndX = lShX * 0.5 + lElX * 0.5;
            const rShortEndX = rShX * 0.5 + rElX * 0.5;
            const lShortSleevePath = `M ${lShX + upperHalf * 0.36},86.0 C ${lShX - upperHalf * 1.0},84.8 ${lShX - upperHalf * 1.38},90.8 ${lShX - bicepOut - 0.9},102.0 L ${lShortEndX - elbowHalf - 1.2},113.4 L ${lShortEndX + elbowHalf + 1.1},111.6 L ${lShX + upperHalf * 0.98},102 Z`;
            const rShortSleevePath = `M ${rShX - upperHalf * 0.36},86.0 C ${rShX + upperHalf * 1.0},84.8 ${rShX + upperHalf * 1.38},90.8 ${rShX + bicepOut + 0.9},102.0 L ${rShortEndX + elbowHalf + 1.2},113.4 L ${rShortEndX - elbowHalf - 1.1},111.6 L ${rShX - upperHalf * 0.98},102 Z`;

            const cuffColor = ofName.includes('Dexter')
              ? '#8A2BE2'
              : ofName.includes('Preppy Knit Vest') || ofName.includes('Oxford')
              ? '#FFFFFF'
              : accentHex === '#0D0D12'
              ? upperGarmentHighlight
              : accentHex;
            return (
              <g id="human-arms">
                {/* Wide Kimono Draped Sleeves */}
                {ofName.includes('Kimono') && (
                  <>
                    <path d={`M ${lShX},87.5 L ${lWrX - wristHalf - 2.6},144 Q ${lElX},152 ${lShX + 5.5},144 L ${lShX + 5.5},112 Z`} fill={upperGarmentShadow} stroke={garmentEdge} strokeWidth="0.95" strokeLinejoin="round" />
                    <path d={`M ${rShX},87.5 L ${rWrX + wristHalf + 2.6},144 Q ${rElX},152 ${rShX - 5.5},144 L ${rShX - 5.5},112 Z`} fill={upperGarmentShadow} stroke={garmentEdge} strokeWidth="0.95" strokeLinejoin="round" />
                  </>
                )}

                {/* Left Anatomical Arm (Deltoid -> Bicep -> Elbow -> Forearm -> Wrist) */}
                <path
                  d={leftArmPath}
                  fill={armFill === skinHex ? `url(#skin-limb-grad-${uid})` : armFill}
                  stroke={armFill === skinHex ? skinEdge : garmentEdge}
                  strokeWidth="0.88"
                  strokeLinejoin="round"
                />
                <path
                  d={`M ${lShX - upperHalf * 0.45},92 C ${lShX - bicepOut * 0.55},105 ${lElX - elbowHalf * 0.38},119 ${lElX - forearmOut * 0.32},133 Q ${lWrX - 0.5},145 ${lWrX - 0.4},155`}
                  fill="none"
                  stroke={armFill === skinHex ? skinHighlight : upperGarmentHighlight}
                  strokeWidth={Math.max(1.0, armStrokeInner * 0.16)}
                  strokeLinecap="round"
                  opacity="0.46"
                />
                {armFill === skinHex && (
                  <path
                    d={`M ${lElX - elbowHalf * 0.3},123.5 Q ${lElX + elbowHalf * 0.25},125.0 ${lElX + elbowHalf * 0.72},123.6`}
                    fill="none"
                    stroke={skinShadow}
                    strokeWidth="0.55"
                    opacity="0.34"
                    strokeLinecap="round"
                  />
                )}
                {isShortSleeveTop && (
                  <path
                    d={lShortSleevePath}
                    fill={`url(#garment-grad-${uid})`}
                    stroke={garmentEdge}
                    strokeWidth="0.9"
                    strokeLinejoin="round"
                  />
                )}
                {/* Left Cuff & Anatomically Sculpted 5-Finger Human Hand */}
                <g transform={lWristAngle !== 0 ? `rotate(${lWristAngle.toFixed(1)} ${lWrX} 158)` : undefined}>
                  {hasLongSleeves && (
                    <rect
                      x={lWrX - wristHalf - 1.1}
                      y="153.2"
                      width={(wristHalf + 1.1) * 2}
                      height="5.0"
                      rx="1.8"
                      fill={cuffColor}
                      stroke={garmentEdge}
                      strokeWidth="0.85"
                    />
                  )}
                  <path
                    d={`M ${lWrX - wristHalf},157.8 C ${lWrX - wristHalf - 0.8},160.2 ${lWrX - 2.6},163.2 ${lWrX - 2.25},166.2 L ${lWrX - 2.05},171.2 C ${lWrX - 2.0},172.0 ${lWrX - 1.15},172.0 ${lWrX - 1.1},171.1 L ${lWrX - 0.82},167.2 L ${lWrX - 0.72},172.6 C ${lWrX - 0.67},173.4 ${lWrX + 0.18},173.4 ${lWrX + 0.23},172.6 L ${lWrX + 0.42},167.4 L ${lWrX + 0.48},173.3 C ${lWrX + 0.53},174.1 ${lWrX + 1.35},174.1 ${lWrX + 1.4},173.3 L ${lWrX + 1.5},167.2 L ${lWrX + 1.6},171.8 C ${lWrX + 1.7},172.6 ${lWrX + 2.45},172.5 ${lWrX + 2.5},171.6 L ${lWrX + 2.6},165.4 C ${lWrX + 3.2},164.8 ${lWrX + wristHalf + 2.2},163.8 ${lWrX + wristHalf + 2.0},162.4 C ${lWrX + wristHalf + 1.8},161.2 ${lWrX + wristHalf + 0.8},160.0 ${lWrX + wristHalf},157.8 Z`}
                    fill={handFill === skinHex ? `url(#skin-grad-${uid})` : handFill}
                    stroke={handFill === skinHex ? skinEdge : garmentEdge}
                    strokeWidth="0.78"
                    strokeLinejoin="round"
                  />
                  <line x1={lWrX - 0.82} y1="166.6" x2={lWrX - 0.8} y2="168.4" stroke={handFill === skinHex ? skinEdge : garmentEdge} strokeWidth="0.48" opacity="0.48" />
                  <line x1={lWrX + 0.42} y1="166.8" x2={lWrX + 0.42} y2="168.6" stroke={handFill === skinHex ? skinEdge : garmentEdge} strokeWidth="0.48" opacity="0.48" />
                  <line x1={lWrX + 1.5} y1="166.6" x2={lWrX + 1.55} y2="168.2" stroke={handFill === skinHex ? skinEdge : garmentEdge} strokeWidth="0.48" opacity="0.48" />
                  {nailHex && (
                    <g fill={nailHex} stroke={adjustHex(nailHex, -34)} strokeWidth="0.24">
                      <ellipse cx={lWrX - 1.58} cy="171.2" rx="0.44" ry="0.65" />
                      <ellipse cx={lWrX - 0.25} cy="172.6" rx="0.46" ry="0.68" />
                      <ellipse cx={lWrX + 0.94} cy="173.3" rx="0.45" ry="0.68" />
                      <ellipse cx={lWrX + 2.05} cy="171.7" rx="0.42" ry="0.6" />
                      <ellipse cx={lWrX + wristHalf + 1.55} cy="162.8" rx="0.48" ry="0.68" transform={`rotate(28 ${lWrX + wristHalf + 1.55} 162.8)`} />
                    </g>
                  )}
                </g>

                {/* Right Anatomical Arm (Deltoid -> Bicep -> Elbow -> Forearm -> Wrist) */}
                <path
                  d={rightArmPath}
                  fill={armFill === skinHex ? `url(#skin-limb-grad-${uid})` : armFill}
                  stroke={armFill === skinHex ? skinEdge : garmentEdge}
                  strokeWidth="0.88"
                  strokeLinejoin="round"
                />
                <path
                  d={`M ${rShX + upperHalf * 0.45},92 C ${rShX + bicepOut * 0.55},105 ${rElX + elbowHalf * 0.38},119 ${rElX + forearmOut * 0.32},133 Q ${rWrX + 0.5},145 ${rWrX + 0.4},155`}
                  fill="none"
                  stroke={armFill === skinHex ? skinHighlight : upperGarmentHighlight}
                  strokeWidth={Math.max(1.0, armStrokeInner * 0.16)}
                  strokeLinecap="round"
                  opacity="0.46"
                />
                {armFill === skinHex && (
                  <path
                    d={`M ${rElX - elbowHalf * 0.72},123.6 Q ${rElX - elbowHalf * 0.25},125.0 ${rElX + elbowHalf * 0.3},123.5`}
                    fill="none"
                    stroke={skinShadow}
                    strokeWidth="0.55"
                    opacity="0.34"
                    strokeLinecap="round"
                  />
                )}
                {isShortSleeveTop && (
                  <path
                    d={rShortSleevePath}
                    fill={`url(#garment-grad-${uid})`}
                    stroke={garmentEdge}
                    strokeWidth="0.9"
                    strokeLinejoin="round"
                  />
                )}
                {/* Right Cuff & Anatomically Sculpted 5-Finger Human Hand */}
                <g transform={rWristAngle !== 0 ? `rotate(${rWristAngle.toFixed(1)} ${rWrX} 158)` : undefined}>
                  {hasLongSleeves && (
                    <rect
                      x={rWrX - wristHalf - 1.1}
                      y="153.2"
                      width={(wristHalf + 1.1) * 2}
                      height="5.0"
                      rx="1.8"
                      fill={cuffColor}
                      stroke={garmentEdge}
                      strokeWidth="0.85"
                    />
                  )}
                  <path
                    d={`M ${rWrX + wristHalf},157.8 C ${rWrX + wristHalf + 0.8},160.2 ${rWrX + 2.6},163.2 ${rWrX + 2.25},166.2 L ${rWrX + 2.05},171.2 C ${rWrX + 2.0},172.0 ${rWrX + 1.15},172.0 ${rWrX + 1.1},171.1 L ${rWrX + 0.82},167.2 L ${rWrX + 0.72},172.6 C ${rWrX + 0.67},173.4 ${rWrX - 0.18},173.4 ${rWrX - 0.23},172.6 L ${rWrX - 0.42},167.4 L ${rWrX - 0.48},173.3 C ${rWrX - 0.53},174.1 ${rWrX - 1.35},174.1 ${rWrX - 1.4},173.3 L ${rWrX - 1.5},167.2 L ${rWrX - 1.6},171.8 C ${rWrX - 1.7},172.6 ${rWrX - 2.45},172.5 ${rWrX - 2.5},171.6 L ${rWrX - 2.6},165.4 C ${rWrX - 3.2},164.8 ${rWrX - wristHalf - 2.2},163.8 ${rWrX - wristHalf - 2.0},162.4 C ${rWrX - wristHalf - 1.8},161.2 ${rWrX - wristHalf - 0.8},160.0 ${rWrX - wristHalf},157.8 Z`}
                    fill={handFill === skinHex ? `url(#skin-grad-${uid})` : handFill}
                    stroke={handFill === skinHex ? skinEdge : garmentEdge}
                    strokeWidth="0.78"
                    strokeLinejoin="round"
                  />
                  <line x1={rWrX + 0.82} y1="166.6" x2={rWrX + 0.8} y2="168.4" stroke={handFill === skinHex ? skinEdge : garmentEdge} strokeWidth="0.48" opacity="0.48" />
                  <line x1={rWrX - 0.42} y1="166.8" x2={rWrX - 0.42} y2="168.6" stroke={handFill === skinHex ? skinEdge : garmentEdge} strokeWidth="0.48" opacity="0.48" />
                  <line x1={rWrX - 1.5} y1="166.6" x2={rWrX - 1.55} y2="168.2" stroke={handFill === skinHex ? skinEdge : garmentEdge} strokeWidth="0.48" opacity="0.48" />
                  {nailHex && (
                    <g fill={nailHex} stroke={adjustHex(nailHex, -34)} strokeWidth="0.24">
                      <ellipse cx={rWrX + 1.58} cy="171.2" rx="0.44" ry="0.65" />
                      <ellipse cx={rWrX + 0.25} cy="172.6" rx="0.46" ry="0.68" />
                      <ellipse cx={rWrX - 0.94} cy="173.3" rx="0.45" ry="0.68" />
                      <ellipse cx={rWrX - 2.05} cy="171.7" rx="0.42" ry="0.6" />
                      <ellipse cx={rWrX - wristHalf - 1.55} cy="162.8" rx="0.48" ry="0.68" transform={`rotate(-28 ${rWrX - wristHalf - 1.55} 162.8)`} />
                    </g>
                  )}
                </g>
              </g>
            );
          })()}

          {/* ================= 4. APPAREL-OPTIMIZED 3D ZEPETO NECK, TORSO & 35 OUTFIT SILHOUETTES ================= */}
          {/* Anatomical Human Neck, Trapezius Slope & Sternocleidomastoid Tendon Shading */}
          <g id="human-neck">
            <path
              d={`M ${110 - neckHalf * 0.9},60 L ${110 + neckHalf * 0.9},60 C ${110 + neckHalf * 0.98},68 ${110 + neckHalf * 1.18},74.5 ${110 + neckHalf * 1.56},80.2 Q 110,83.4 ${110 - neckHalf * 1.56},80.2 C ${110 - neckHalf * 1.18},74.5 ${110 - neckHalf * 0.98},68 ${110 - neckHalf * 0.9},60 Z`}
              fill={`url(#skin-limb-grad-${uid})`}
              stroke={skinEdge}
              strokeWidth="0.88"
              strokeLinejoin="round"
            />
            <path
              d={`M ${110 - neckHalf * 0.88},61.5 L ${110 + neckHalf * 0.88},61.5 L ${110 + neckHalf * 0.98},69.5 Q 110,73.5 ${110 - neckHalf * 0.98},69.5 Z`}
              fill={skinShadow}
              opacity="0.64"
            />
            {/* Sternocleidomastoid (SCM) subtle human neck tendon lines & suprasternal notch */}
            <path d={`M ${110 - neckHalf * 0.68},67.5 Q ${110 - neckHalf * 0.36},73.5 ${110 - neckHalf * 0.14},78.0`} fill="none" stroke={skinShadow} strokeWidth="0.65" opacity="0.42" strokeLinecap="round" />
            <path d={`M ${110 + neckHalf * 0.68},67.5 Q ${110 + neckHalf * 0.36},73.5 ${110 + neckHalf * 0.14},78.0`} fill="none" stroke={skinShadow} strokeWidth="0.65" opacity="0.42" strokeLinecap="round" />
            <ellipse cx="110" cy="78.8" rx="1.6" ry="0.9" fill={skinShadow} opacity="0.32" />
          </g>

          <g id="human-torso">
            <path
              d={torsoPath}
              fill={`url(#garment-grad-${uid})`}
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

              {/* Bare Shoulders & Dynamically Anchored Straps / Sweetheart Cut for Sleeveless Tops & Gowns */}
              {isSleevelessTop && !hasLongSleeves && (() => {
                const isWideStrap = ofName.includes('Tank') || ofName.includes('Powerpuff');
                const strapW = isWideStrap
                  ? clamp(shoulderSpan * 0.42, 3.6, 5.8)
                  : clamp(shoulderSpan * 0.22, 2.0, 3.0);
                const lStrapX = shL + shoulderSpan * 0.45 - strapW * 0.5;
                const rStrapX = shR - shoulderSpan * 0.45 - strapW * 0.5;
                return (
                  <>
                    <path
                      d={`M ${shL - 4},72 L ${shR + 4},72 L ${shR + 4},91.5 Q 110,97 ${shL - 4},91.5 Z`}
                      fill={`url(#skin-limb-grad-${uid})`}
                    />
                    {/* Anatomical Clavicle / Collarbone contour & soft suprasternal highlight */}
                    <path d={`M 107.6,83.4 Q ${(110 + shL) * 0.5},82.0 ${shL + 4.5},84.6`} fill="none" stroke={skinShadow} strokeWidth="0.65" opacity="0.46" strokeLinecap="round" />
                    <path d={`M 112.4,83.4 Q ${(110 + shR) * 0.5},82.0 ${shR - 4.5},84.6`} fill="none" stroke={skinShadow} strokeWidth="0.65" opacity="0.46" strokeLinecap="round" />
                    <path d={`M 108.0,82.5 Q ${(110 + shL) * 0.5},81.1 ${shL + 5.2},83.6`} fill="none" stroke={skinHighlight} strokeWidth="0.9" opacity="0.56" strokeLinecap="round" />
                    <path d={`M 112.0,82.5 Q ${(110 + shR) * 0.5},81.1 ${shR - 5.2},83.6`} fill="none" stroke={skinHighlight} strokeWidth="0.9" opacity="0.56" strokeLinecap="round" />
                    <ellipse cx="110" cy="82.8" rx="1.6" ry="0.95" fill={skinShadow} opacity="0.34" />
                    {!ofName.includes('Mermaid') && !ofName.includes('Corset') && !ofName.includes('Bustier') && (
                      <>
                        <rect
                          x={lStrapX}
                          y="74"
                          width={strapW}
                          height="22"
                          fill={`url(#garment-grad-${uid})`}
                          stroke={garmentEdge}
                          strokeWidth="0.7"
                        />
                        <rect
                          x={rStrapX}
                          y="74"
                          width={strapW}
                          height="22"
                          fill={`url(#garment-grad-${uid})`}
                          stroke={garmentEdge}
                          strokeWidth="0.7"
                        />
                      </>
                    )}
                  </>
                );
              })()}

              {/* Midriff Exposed Band for Crop / Corset / Sari / Yoga Sets */}
              {isCropOrExposedMidriff && (() => {
                const cropTopY = isDressOrRobe ? 114 : 118;
                const cropBotY = isDressOrRobe ? 129 : multiPieceBottomStartY + 1;
                return (
                  <>
                    <rect
                      x={Math.min(effWaL, effBustL, hiL) - 10}
                      y={cropTopY}
                      width={Math.max(effWaR, effBustR, hiR) - Math.min(effWaL, effBustL, hiL) + 20}
                      height={cropBotY - cropTopY}
                      fill={`url(#skin-limb-grad-${uid})`}
                    />
                    {/* Anatomical Exposed Midriff: subtle linea alba, waist obliques & navel */}
                    <path d={`M 110,${cropTopY + 2} L 110,${cropBotY - 4}`} fill="none" stroke={skinShadow} strokeWidth="0.55" opacity="0.24" strokeLinecap="round" />
                    <ellipse cx="110" cy={cropTopY + (cropBotY - cropTopY) * 0.62} rx="0.85" ry="1.45" fill={skinShadow} opacity="0.46" />
                    <path
                      d={`M ${Math.min(effWaL, effBustL) - 8},${cropTopY} Q 110,${cropTopY + 2.2} ${Math.max(effWaR, effBustR) + 8},${cropTopY}`}
                      fill="none"
                      stroke={garmentEdge}
                      strokeWidth="0.95"
                    />
                  </>
                );
              })()}

              {/* Separate Pants / Jeans / Leggings / Shorts Pelvis Layer on Multi-Piece Outfits */}
              {isMultiPieceBottom && (() => {
                const bottomStartY = multiPieceBottomStartY;
                const showLeatherBelt =
                  isJeans ||
                  ofName.includes('Chinos') ||
                  ofName.includes('Trousers') ||
                  ofName.includes('Slacks') ||
                  ofName.includes('Corset') ||
                  ofName.includes('Biker');
                const excludeBeltForJacket =
                  ofName.includes('Blazer') ||
                  ofName.includes('Tuxedo') ||
                  ofName.includes('Anchor') ||
                  ofName.includes('Hoodie') ||
                  ofName.includes('Puffer') ||
                  ofName.includes('Apron') ||
                  isShorts;
                return (
                  <>
                    <rect
                      x="35"
                      y={bottomStartY}
                      width="150"
                      height={172 - bottomStartY}
                      fill={isShorts ? shortsFabricFill : `url(#pants-grad-${uid})`}
                    />
                    <line
                      x1="35"
                      y1={bottomStartY}
                      x2="185"
                      y2={bottomStartY}
                      stroke={isShorts ? adjustHex(shortsFabricFill, -28) : pantsEdge}
                      strokeWidth="0.95"
                    />
                    {isShorts && ofName.includes('Running') && (
                      <>
                        <rect x="45" y="148" width="130" height="6" fill={adjustHex(shortsFabricFill, -18)} />
                        <line x1="108" y1="151" x2="108" y2="159" stroke="#FFFFFF" strokeWidth="1.2" strokeLinecap="round" />
                        <line x1="112" y1="151" x2="112" y2="159" stroke="#FFFFFF" strokeWidth="1.2" strokeLinecap="round" />
                      </>
                    )}
                    {showLeatherBelt && !excludeBeltForJacket && (
                      <>
                        <rect x="45" y={bottomStartY} width="130" height="5.5" fill={isJeans ? '#1E293B' : '#272033'} opacity="0.92" />
                        <rect x="105" y={bottomStartY - 1} width="10" height="7.5" rx="1.5" fill="#EAB308" stroke={inkCol} strokeWidth="0.8" />
                      </>
                    )}
                  </>
                );
              })()}

              {/* Subtle anatomical chest / bust drape line */}
              {(muscleDef || metrics.bustCm >= 94) && !isLabCoat && !isTrenchCoat && (
                <g stroke={garmentEdge} strokeWidth="1.0" opacity="0.32" fill="none">
                  <path d={`M ${110 - effBustHalf * 0.55},102 Q ${110 - effBustHalf * 0.22},108 109,103`} />
                  <path d={`M 111,103 Q ${110 + effBustHalf * 0.22},108 ${110 + effBustHalf * 0.55},102`} />
                </g>
              )}

              {/* Fitted Tee / Crop Top / Breton Knit Necklines (extended to y=74 to merge seamlessly with neck) */}
              {(ofName.includes('Tee') || ofName.includes('Crop Top') || ofName.includes('Johnny')) && (
                <path d={`M ${Math.max(neckBaseL - 1.5, 99)},74 Q 110,89 ${Math.min(neckBaseR + 1.5, 121)},74 Z`} fill={`url(#skin-grad-${uid})`} stroke={garmentEdge} strokeWidth="0.95" />
              )}

              {/* Puffer Down Jacket Quilted Baffles & Center Zip */}
              {ofName.includes('Puffer') && (
                <g stroke={garmentEdge} strokeWidth="1.15" opacity="0.52">
                  <line x1="40" y1="95" x2="180" y2="95" />
                  <line x1="40" y1="111" x2="180" y2="111" />
                  <line x1="40" y1="127" x2="180" y2="127" />
                  <line x1="40" y1="143" x2="180" y2="143" />
                  <line x1="110" y1="76" x2="110" y2="156" />
                </g>
              )}

              {/* Hybrid Broadcast Suit & Classic Hybrid */}
              {(ofName.includes('ZEPETO-CN') || ofName.includes('Hybrid')) && (
                <>
                  <rect x="45" y="104" width="130" height="12" fill={accentHex} stroke={garmentEdge} strokeWidth="1.0" />
                  <polygon points="98,74 110,90 122,74" fill={`url(#skin-grad-${uid})`} stroke={garmentEdge} strokeWidth="1.0" />
                  <rect x="104" y="148" width="12" height="10" rx="2" fill="#FFD400" stroke={inkCol} strokeWidth="1.0" />
                </>
              )}

              {/* Silk Slip Dress & Cropped Cardigan Layering */}
              {ofName.includes('Cardigan') && (
                <>
                  <path
                    d="M 96,74 L 103,124 L 117,124 L 124,74 Q 110,89 96,74 Z"
                    fill={accentHex === '#0D0D12' ? upperGarmentShadow : accentHex}
                    stroke={garmentEdge}
                    strokeWidth="0.95"
                  />
                  <line x1="103" y1="90" x2="103" y2="128" stroke={garmentEdge} strokeWidth="1.0" />
                  <line x1="117" y1="90" x2="117" y2="128" stroke={garmentEdge} strokeWidth="1.0" />
                </>
              )}

              {/* Couture / Evening / Ballgown / Slip Dress / Gala / Sequined Jumpsuit */}
              {(ofName.includes('Gown') || ofName.includes('Evening') || ofName.includes('Gala') || (ofName.includes('Slip Dress') && !ofName.includes('Cardigan')) || ofName.includes('Jumpsuit')) && (
                <>
                  <rect x="45" y="126" width="130" height="5.5" fill={accentHex === '#0D0D12' ? upperGarmentHighlight : accentHex} stroke={garmentEdge} strokeWidth="0.9" />
                  {(ofName.includes('Sequin') || ofName.includes('Gala')) && (
                    <>
                      <circle cx="101" cy="106" r="1.3" fill="#FFFFFF" opacity="0.88" />
                      <circle cx="117" cy="113" r="1.3" fill="#FFFFFF" opacity="0.88" />
                      <circle cx="108" cy="120" r="1.3" fill="#FFFFFF" opacity="0.88" />
                      <circle cx="104" cy="99" r="1.1" fill="#FFFFFF" opacity="0.78" />
                      <circle cx="115" cy="123" r="1.1" fill="#FFFFFF" opacity="0.78" />
                    </>
                  )}
                </>
              )}

              {/* Wrap Midi Dress */}
              {ofName.includes('Wrap') && (
                <>
                  <polygon points="97,74 110,104 123,74" fill={`url(#skin-grad-${uid})`} stroke={garmentEdge} strokeWidth="0.95" />
                  <line x1="97" y1="74" x2="116" y2="128" stroke={garmentEdge} strokeWidth="1.0" opacity="0.65" />
                  <rect x="45" y="125" width="130" height="6.5" fill={upperGarmentShadow} stroke={garmentEdge} strokeWidth="0.95" />
                </>
              )}

              {/* Y2K Denim Bustier Corset Seam Boning */}
              {(ofName.includes('Corset') || ofName.includes('Bustier')) && (
                <>
                  <line x1={110 - effBustHalf * 0.42} y1="91" x2={110 - effWaHalf * 0.46} y2="118" stroke="#93C5FD" strokeWidth="1.2" opacity="0.82" />
                  <line x1={110 + effBustHalf * 0.42} y1="91" x2={110 + effWaHalf * 0.46} y2="118" stroke="#93C5FD" strokeWidth="1.2" opacity="0.82" />
                  <line x1="110" y1="93" x2="110" y2="118" stroke="#93C5FD" strokeWidth="1.2" opacity="0.82" />
                  <path d={`M ${effWaL - 4},117.5 Q 110,120.5 ${effWaR + 4},117.5`} fill="none" stroke="#93C5FD" strokeWidth="1.15" opacity="0.85" />
                </>
              )}

              {/* Athletic Zip Jacket / Tank Scoop */}
              {ofName.includes('Athleisure Zip') && (
                <>
                  <line x1="110" y1="76" x2="110" y2="138" stroke="#FFFFFF" strokeWidth="1.5" opacity="0.8" />
                  <path d="M 101,74 L 110,88 L 119,74" fill={`url(#skin-grad-${uid})`} stroke={garmentEdge} strokeWidth="0.9" />
                </>
              )}

              {/* Preppy Knit Vest over Crisp Collared Shirt */}
              {ofName.includes('Preppy Knit Vest') && (
                <>
                  <polygon points="97,74 110,102 123,74" fill="#FFFFFF" stroke={garmentEdge} strokeWidth="1.0" />
                  <polygon points="101,74 110,86 119,74" fill={`url(#skin-grad-${uid})`} stroke="#CBD5E1" strokeWidth="0.9" />
                  <polygon points="107.5,84 112.5,84 113,104 110,109 107,104" fill={accentHex === '#0D0D12' ? '#E11D48' : accentHex} />
                </>
              )}

              {/* Oxford Button-Down Shirt & Linen Camp Shirt */}
              {(ofName.includes('Oxford') || ofName.includes('Camp Shirt')) && (
                <>
                  <polygon points="99,74 110,91 121,74" fill={`url(#skin-grad-${uid})`} stroke={garmentEdge} strokeWidth="0.95" />
                  <line x1="110" y1="91" x2="110" y2="150" stroke={garmentEdge} strokeWidth="0.95" opacity="0.65" />
                  <circle cx="110" cy="100" r="1.2" fill={garmentEdge} />
                  <circle cx="110" cy="114" r="1.2" fill={garmentEdge} />
                  <circle cx="110" cy="128" r="1.2" fill={garmentEdge} />
                  <circle cx="110" cy="142" r="1.2" fill={garmentEdge} />
                </>
              )}

              {/* Smart Denim Jacket (Proportional chest pockets) */}
              {ofName.includes('Denim Jacket') && (() => {
                const pktW = clamp(effBustHalf * 0.42, 6.2, 11.5);
                return (
                  <>
                    <polygon points="98,74 110,92 122,74" fill="#FFFFFF" stroke={garmentEdge} strokeWidth="0.95" />
                    <line x1="110" y1="92" x2="110" y2="128" stroke={garmentEdge} strokeWidth="1.1" />
                    <rect x={110 - pktW - 3} y="96" width={pktW} height="10.5" rx="1.5" fill={upperGarmentShadow} stroke={garmentEdge} strokeWidth="0.9" />
                    <rect x={110 + 3} y="96" width={pktW} height="10.5" rx="1.5" fill={upperGarmentShadow} stroke={garmentEdge} strokeWidth="0.9" />
                  </>
                );
              })()}

              {/* Cultural Garments: Hanbok, Cheongsam, Sari, Dashiki */}
              {ofName.includes('Hanbok') && (
                <>
                  <path d="M 97,74 L 110,92 L 123,74" fill="#FFFFFF" stroke={garmentEdge} strokeWidth="1.0" />
                  <rect x="45" y="106" width="130" height="8" fill={accentHex === '#0D0D12' ? '#E11D48' : accentHex} stroke={garmentEdge} strokeWidth="0.95" />
                </>
              )}

              {(ofName.includes('Cheongsam') || ofName.includes('Qipao')) && (
                <>
                  <path d={`M 110,82 Q ${110 + effBustHalf * 0.58},94 ${110 + effWaHalf * 0.56},122`} fill="none" stroke={accentHex === '#0D0D12' ? '#FFD400' : accentHex} strokeWidth="1.6" strokeLinecap="round" />
                </>
              )}

              {ofName.includes('Sari') && (() => {
                const drapeW = clamp(shoulderSpan * 0.85, 9, 15.5);
                const drapeX = shL + shoulderSpan * 0.25;
                return (
                  <path
                    d={`M ${drapeX},74 L ${drapeX + drapeW},74 L ${hiR + 10},166 L ${hiR - 14},166 Z`}
                    fill={accentHex}
                    stroke={garmentEdge}
                    strokeWidth="1.0"
                  />
                );
              })()}

              {(ofName.includes('Dashiki') || ofName.includes('Agbada') || ofName.includes('Kaftan')) && (
                <polygon
                  points={`${Math.max(shL + 4, 94)},74 110,115 ${Math.min(shR - 4, 126)},74`}
                  fill={accentHex === '#0D0D12' ? '#FFD400' : accentHex}
                  stroke={garmentEdge}
                  strokeWidth="1.0"
                />
              )}

              {/* Powerpuff Heroic Dress */}
              {ofName.includes('Powerpuff') && !ofName.includes('Hybrid') && (
                <rect x="45" y="106" width="130" height="14" fill={inkCol} />
              )}

              {/* Lab Coat (Real-life Scientist/Researcher) */}
              {isLabCoat && (
                <>
                  <polygon points="97,74 110,108 123,74" fill="#475569" stroke={garmentEdge} strokeWidth="1.05" />
                  <polygon points="103,74 110,94 117,74" fill="#FFFFFF" />
                  <line x1="110" y1="108" x2="110" y2="168" stroke={garmentEdge} strokeWidth="1.1" />
                  <circle cx="105" cy="120" r="1.6" fill={inkCol} />
                  <circle cx="105" cy="136" r="1.6" fill={inkCol} />
                </>
              )}

              {/* Double-Breasted Trench Coat & Wool Overcoat */}
              {isTrenchCoat && (
                <>
                  <polygon points="97,74 110,104 123,74" fill="#1E1B26" stroke={garmentEdge} strokeWidth="1.0" />
                  <line x1="110" y1="104" x2="110" y2="168" stroke={garmentEdge} strokeWidth="1.1" />
                  <rect x="45" y="126" width="130" height="7" fill="#78350F" stroke={garmentEdge} strokeWidth="0.95" />
                  <rect x="105" y="125" width="10" height="9" rx="1.5" fill="#D97706" stroke={inkCol} strokeWidth="0.8" />
                </>
              )}

              {/* Traditional Kimono & Obi Sash */}
              {(ofName.includes('Samurai') || ofName.includes('Kimono')) && (
                <>
                  <path d={`M ${Math.max(shL + 4, 92)},74 L ${Math.min(effWaR - 2, 122)},126`} stroke={garmentEdge} strokeWidth="1.4" />
                  <path d={`M ${Math.min(shR - 4, 128)},74 L ${Math.max(effWaL + 2, 98)},126`} stroke={garmentEdge} strokeWidth="1.4" />
                  <rect x="45" y="126" width="130" height="13" fill={accentHex === '#0D0D12' ? '#DC2626' : accentHex} stroke={garmentEdge} strokeWidth="1.05" />
                </>
              )}

              {/* Tailored Blazer / Executive Anchor Suit / Three-Piece Tuxedo (Proportional lapels) */}
              {(ofName.includes('Tuxedo') || ofName.includes('Anchor') || ofName.includes('Blazer')) && (() => {
                const lapelOut = clamp(effBustHalf * 0.85, 11, 19);
                const collarX = clamp(neckHalf * 2.1, 8.5, 13.5);
                return (
                  <>
                    <polygon points={`${110 - collarX},74 110,120 ${110 + collarX},74`} fill="#FFFFFF" stroke={garmentEdge} strokeWidth="1.05" />
                    <polygon points={`${110 - collarX},74 ${110 - lapelOut},98 106,118`} fill={upperGarmentShadow} stroke={garmentEdge} strokeWidth="0.85" />
                    <polygon points={`${110 + collarX},74 ${110 + lapelOut},98 114,118`} fill={upperGarmentShadow} stroke={garmentEdge} strokeWidth="0.85" />
                    {ofName.includes('Tuxedo') ? (
                      <path d="M 103,82 L 110,87 L 117,82 L 117,89 L 110,87 L 103,89 Z" fill="#1E1B26" stroke={inkCol} strokeWidth="0.85" />
                    ) : (
                      <polygon points="107.5,82 112.5,82 113.5,112 110,118 106.5,112" fill={accentHex === '#0D0D12' ? '#E11D48' : accentHex} stroke={inkCol} strokeWidth="0.8" />
                    )}
                  </>
                );
              })()}

              {/* Varsity Letterman & Streetwear Bomber (Proportional chest patch) */}
              {(ofName.includes('Bomber') || ofName.includes('Letterman')) && (
                <>
                  <line x1="110" y1="76" x2="110" y2="156" stroke="#FFFFFF" strokeWidth="1.8" />
                  <circle cx={110 - Math.min(10, effBustHalf * 0.44)} cy="101" r={clamp(effBustHalf * 0.2, 3.2, 5.2)} fill={accentHex === '#0D0D12' ? '#FFFFFF' : accentHex} stroke={garmentEdge} strokeWidth="0.95" />
                  <rect x="45" y="150" width="130" height="7" fill={accentHex === '#0D0D12' ? '#FFFFFF' : accentHex} stroke={garmentEdge} strokeWidth="0.95" />
                </>
              )}

              {/* Ben 10 Legacy Jacket (Badge scales inside slender chest) */}
              {ofName.includes('Ben 10') && (
                <>
                  <rect x="104" y="74" width="12" height="84" fill="#FFFFFF" stroke={garmentEdge} strokeWidth="1.05" />
                  <circle cx={110 + Math.min(16, Math.max(9.5, effBustHalf * 0.54))} cy="103" r={clamp(effBustHalf * 0.2, 3.6, 5.5)} fill="#2EE652" stroke={inkCol} strokeWidth="1.05" />
                </>
              )}

              {/* Breton Striped Knit / Stripe Sweater */}
              {(ofName.includes('Stripe') || ofName.includes('Breton')) && (
                <>
                  <rect x="45" y="95" width="130" height="7.5" fill={accentHex === '#0D0D12' ? '#1E293B' : accentHex} opacity="0.88" />
                  <rect x="45" y="113" width="130" height="7.5" fill={accentHex === '#0D0D12' ? '#1E293B' : accentHex} opacity="0.88" />
                  <rect x="45" y="131" width="130" height="7.5" fill={accentHex === '#0D0D12' ? '#1E293B' : accentHex} opacity="0.88" />
                </>
              )}

              {/* Flame Legacy Shirt */}
              {ofName.includes('Flame') && (
                <path
                  d="M 60,152 L 80,120 L 96,136 L 110,110 L 124,136 L 140,120 L 160,152 Z"
                  fill="#FFD400"
                  stroke={garmentEdge}
                  strokeWidth="1.1"
                />
              )}

              {/* Hoodies (Proportional kangaroo pocket) */}
              {ofName.includes('Hoodie') && (() => {
                const pktW = clamp(effWaHalf * 1.38, 18, 46);
                return (
                  <>
                    <path d="M 95,77 Q 110,90 125,77" fill="none" stroke={garmentEdge} strokeWidth="1.3" />
                    <line x1="103" y1="86" x2="103" y2="110" stroke="#FFFFFF" strokeWidth="1.8" strokeLinecap="round" />
                    <line x1="117" y1="86" x2="117" y2="110" stroke="#FFFFFF" strokeWidth="1.8" strokeLinecap="round" />
                    <rect x={110 - pktW * 0.5} y="123" width={pktW} height="21" rx="4" fill={upperGarmentShadow} stroke={garmentEdge} strokeWidth="0.95" />
                  </>
                );
              })()}

              {/* Bodysuit / Techwear Shell */}
              {(ofName.includes('Bodysuit') || ofName.includes('Techwear')) && (
                <>
                  <line x1="110" y1="76" x2="110" y2="152" stroke="#94A3B8" strokeWidth="1.4" />
                  <rect x="45" y="135" width="130" height="8" fill={ofName.includes('Techwear') ? '#38BDF8' : '#FFD400'} stroke={garmentEdge} strokeWidth="0.95" />
                  <circle cx="110" cy="139" r="4.8" fill="#1E1B26" stroke="#FFFFFF" strokeWidth="0.8" />
                </>
              )}

              {/* K-Pop Stage Crop Jacket / Idol Look */}
              {(ofName.includes('Idol') || ofName.includes('K-Pop Stage')) && (
                <>
                  <path d="M 97,74 L 110,95 L 123,74" fill={`url(#skin-grad-${uid})`} stroke={garmentEdge} strokeWidth="1.0" />
                  <line x1={110 - effBustHalf * 0.52} y1="98" x2={110 + effBustHalf * 0.52} y2="98" stroke="#CBD5E1" strokeWidth="1.2" opacity="0.7" />
                </>
              )}

              {/* Studio Artisan Apron & Chambray Shirt (Proportional bib & straps) */}
              {ofName.includes('Apron') && (() => {
                const bibW = clamp(effBustHalf * 1.18, 22, 46);
                const strapOffset = bibW * 0.36;
                return (
                  <>
                    <polygon points="99,74 110,90 121,74" fill={`url(#skin-grad-${uid})`} stroke={garmentEdge} strokeWidth="0.9" />
                    <rect x={110 - bibW * 0.5} y="94" width={bibW} height="62" rx="3" fill="#F8FAFC" stroke="#CBD5E1" strokeWidth="1.05" />
                    <line x1={110 - strapOffset} y1="76" x2={110 - strapOffset} y2="94" stroke="#E2E8F0" strokeWidth="2.4" />
                    <line x1={110 + strapOffset} y1="76" x2={110 + strapOffset} y2="94" stroke="#E2E8F0" strokeWidth="2.4" />
                  </>
                );
              })()}

              {/* Biker Leather Jacket (Proportional lapels) */}
              {ofName.includes('Biker') && (() => {
                const lapelOut = clamp(effBustHalf * 0.85, 11.5, 19.5);
                return (
                  <>
                    <line x1={110 - effBustHalf * 0.36} y1="76" x2={110 + effWaHalf * 0.38} y2="155" stroke="#CBD5E1" strokeWidth="1.8" />
                    <polygon points={`${110 - lapelOut},76 104,92 ${110 - lapelOut * 0.72},105`} fill={upperGarmentShadow} stroke={garmentEdge} strokeWidth="0.95" />
                    <polygon points={`${110 + lapelOut},76 116,92 ${110 + lapelOut * 0.72},105`} fill={upperGarmentShadow} stroke={garmentEdge} strokeWidth="0.95" />
                  </>
                );
              })()}

              {/* Cloak Legacy */}
              {ofName.includes('Cloak') && (
                <>
                  <path d={`M ${Math.max(shL + 3, 93)},75 L 110,99 L ${Math.min(shR - 3, 127)},75`} fill="#27272A" stroke={garmentEdge} strokeWidth="1.05" />
                  <circle cx="110" cy="97" r="4.2" fill="#FFFFFF" stroke={inkCol} strokeWidth="0.95" />
                </>
              )}

              {/* Subtle collarbone only when upper chest skin is visible */}
              {(isSleevelessTop || ofName.includes('Tee') || ofName.includes('Crop Top') || ofName.includes('Wrap') || ofName.includes('Oxford') || ofName.includes('Camp Shirt') || ofName.includes('Hybrid') || ofName.includes('Idol')) && (
                <path
                  d={`M ${110 - neckHalf * 1.6},80.5 Q 110,83.2 ${110 + neckHalf * 1.6},80.5`}
                  fill="none"
                  stroke={softContour}
                  strokeWidth="0.95"
                  opacity="0.34"
                  strokeLinecap="round"
                />
              )}
            </g>

            {/* Real-Life Tailored Skirts, Ballgowns, Mermaid Gowns, Qipao, Midi Skirts, Pleated Mini Skirts, Hanbok, Dashiki & Coats */}
            {isFullGown ? (
              ofName.includes('Ballgown') ? (
                <path
                  d={`M ${skirtWaL},128 L ${skirtWaR},128 Q ${Math.min(180, hiR + 28)},215 ${Math.min(182, hiR + 30)},308 Q 110,320 ${Math.max(38, hiL - 30)},308 Q ${Math.max(40, hiL - 28)},215 ${skirtWaL},128 Z`}
                  fill={`url(#garment-grad-${uid})`}
                  stroke={garmentEdge}
                  strokeWidth="1.05"
                  strokeLinejoin="round"
                />
              ) : ofName.includes('Mermaid') ? (
                <path
                  d={`M ${skirtWaL},128 L ${skirtWaR},128 Q ${hiR + 3},172 ${Math.max(122, rightAnkleX + 2)},238 L ${Math.min(174, hiR + 22)},310 Q 110,318 ${Math.max(46, hiL - 22)},310 L ${Math.min(98, leftAnkleX - 2)},238 Q ${hiL - 3},172 ${skirtWaL},128 Z`}
                  fill={`url(#garment-grad-${uid})`}
                  stroke={garmentEdge}
                  strokeWidth="1.05"
                  strokeLinejoin="round"
                />
              ) : ofName.includes('Hanbok') ? (
                <>
                  <path
                    d={`M ${effBustL + 0.8},111 L ${effBustR - 0.8},111 Q ${Math.min(178, hiR + 24)},205 ${Math.min(180, hiR + 26)},308 Q 110,318 ${Math.max(40, hiL - 26)},308 Q ${Math.max(42, hiL - 24)},205 ${effBustL + 0.8},111 Z`}
                    fill={accentHex === '#0D0D12' ? adjustHex(outfitHex, 18) : accentHex}
                    stroke={garmentEdge}
                    strokeWidth="1.05"
                    strokeLinejoin="round"
                  />
                  <path d="M 110,108 L 116,134 L 108,136 Z" fill={accentHex === '#0D0D12' ? '#E11D48' : adjustHex(accentHex, -18)} stroke={garmentEdge} strokeWidth="0.95" strokeLinejoin="round" />
                </>
              ) : (
                <>
                  <path
                    d={`M ${skirtWaL},128 L ${skirtWaR},128 Q ${hiR + 12},212 ${Math.min(170, hiR + 16)},308 Q 110,317 ${Math.max(50, hiL - 16)},308 Q ${hiL - 12},212 ${skirtWaL},128 Z`}
                    fill={`url(#garment-grad-${uid})`}
                    stroke={garmentEdge}
                    strokeWidth="1.05"
                    strokeLinejoin="round"
                  />
                  {ofName.includes('Sari') && (
                    <rect
                      x={Math.max(54, hiL - 12)}
                      y="294"
                      width={Math.min(112, hiR - hiL + 24)}
                      height="9"
                      rx="3"
                      fill={accentHex === '#0D0D12' ? '#FFD400' : accentHex}
                      stroke={garmentEdge}
                      strokeWidth="0.95"
                    />
                  )}
                </>
              )
            ) : isMidiSkirtOrDress ? (
              ofName.includes('Cheongsam') || ofName.includes('Qipao') ? (
                <>
                  <path
                    d={`M ${skirtWaL},128 L ${skirtWaR},128 Q ${hiR + 1},168 ${hiR + 1.5},264 L 114,264 L 110,234 L 106,264 L ${hiL - 1.5},264 Q ${hiL - 1},168 ${skirtWaL},128 Z`}
                    fill={`url(#garment-grad-${uid})`}
                    stroke={garmentEdge}
                    strokeWidth="1.0"
                    strokeLinejoin="round"
                  />
                  <line x1={hiR - 1} y1="226" x2={hiR + 0.5} y2="262" stroke={accentHex === '#0D0D12' ? '#FFD400' : accentHex} strokeWidth="1.4" />
                </>
              ) : (
                <path
                  d={`M ${skirtWaL},128 L ${skirtWaR},128 Q ${hiR + 6},186 ${Math.min(166, hiR + 12)},256 Q 110,264 ${Math.max(54, hiL - 12)},256 Q ${hiL - 6},186 ${skirtWaL},128 Z`}
                  fill={hasCustomBottomsColor ? customBottomsHex : ofName.includes('Denim Jacket & Midi Skirt') ? (accentHex === '#0D0D12' ? '#1E293B' : accentHex) : ofName.includes('Cardigan') ? (accentHex === '#0D0D12' ? upperGarmentShadow : accentHex) : `url(#garment-grad-${uid})`}
                  stroke={garmentEdge}
                  strokeWidth="1.0"
                  strokeLinejoin="round"
                />
              )
            ) : isMiniSkirtOrDress ? (
              <>
                <path
                  d={`M ${skirtWaL},128 L ${skirtWaR},128 Q ${hiR + 6},164 ${Math.min(164, hiR + 12)},200 Q 110,206 ${Math.max(56, hiL - 12)},200 Q ${hiL - 6},164 ${skirtWaL},128 Z`}
                  fill={hasCustomBottomsColor ? customBottomsHex : ofName.includes('Pleated') || ofName.includes('Plaid') ? (accentHex === '#0D0D12' ? outfitHex : accentHex) : ofName.includes('Cargo Skirt') ? '#334155' : `url(#garment-grad-${uid})`}
                  stroke={garmentEdge}
                  strokeWidth="1.0"
                  strokeLinejoin="round"
                />
                {(ofName.includes('Pleated') || ofName.includes('Plaid')) && (
                  <>
                    <rect x={skirtWaL} y="127" width={skirtWaR - skirtWaL} height="6" rx="1.5" fill={adjustHex(hasCustomBottomsColor ? customBottomsHex : accentHex === '#0D0D12' ? outfitHex : accentHex, -24)} stroke={garmentEdge} strokeWidth="0.8" />
                    <g stroke={inkCol} strokeWidth="0.95" opacity="0.32">
                      <line x1={110 - skirtWaHalf * 0.52} y1="133" x2={110 - hiHalf * 0.85} y2="201" />
                      <line x1="110" y1="133" x2="110" y2="203" />
                      <line x1={110 + skirtWaHalf * 0.52} y1="133" x2={110 + hiHalf * 0.85} y2="201" />
                    </g>
                  </>
                )}
                {ofName.includes('Cargo Skirt') && (
                  <>
                    <rect x={hiL - 1} y="152" width="10" height="14" rx="2" fill={hasCustomBottomsColor ? adjustHex(customBottomsHex, -22) : '#1E293B'} stroke={inkCol} strokeWidth="0.85" />
                    <rect x={hiR - 9} y="152" width="10" height="14" rx="2" fill={hasCustomBottomsColor ? adjustHex(customBottomsHex, -22) : '#1E293B'} stroke={inkCol} strokeWidth="0.85" />
                  </>
                )}
              </>
            ) : null}

            {(ofName.includes('Dashiki') || ofName.includes('Agbada') || ofName.includes('Kaftan')) && (
              <path
                d={`M ${skirtWaL},128 L ${skirtWaR},128 Q ${hiR + 2},162 ${hiR + 4},192 Q 110,198 ${hiL - 4},192 Q ${hiL - 2},162 ${skirtWaL},128 Z`}
                fill={`url(#garment-grad-${uid})`}
                stroke={garmentEdge}
                strokeWidth="1.0"
                strokeLinejoin="round"
              />
            )}

            {(isLabCoat || isTrenchCoat) && (
              <path
                d={`M ${hiL + 0.1},160 Q 110,162 ${hiR - 0.1},160 L ${Math.min(164, hiR + 6)},${isTrenchCoat ? 252 : 214} L 112.5,${isTrenchCoat ? 252 : 214} L 110,166 L 107.5,${isTrenchCoat ? 252 : 214} L ${Math.max(56, hiL - 6)},${isTrenchCoat ? 252 : 214} Z`}
                fill={isLabCoat ? '#F8FAFC' : ofName.includes('Overcoat') ? '#475569' : '#C9A882'}
                stroke={garmentEdge}
                strokeWidth="1.0"
                strokeLinejoin="round"
              />
            )}

            {isMultiPieceBottom ? (
              <>
                {isSleevelessTop && !hasLongSleeves ? (
                  <>
                    <path
                      d={torsoPath}
                      fill="none"
                      stroke={skinEdge}
                      strokeWidth="0.9"
                      strokeLinejoin="round"
                      clipPath={`url(#bare-shoulder-outline-clip-${uid})`}
                    />
                    <g clipPath={`url(#torso-body-below-shoulders-clip-${uid})`}>
                      <path
                        d={torsoPath}
                        fill="none"
                        stroke={garmentEdge}
                        strokeWidth="0.95"
                        strokeLinejoin="round"
                        clipPath={`url(#upper-torso-outline-clip-${uid})`}
                      />
                    </g>
                  </>
                ) : (
                  <path
                    d={torsoPath}
                    fill="none"
                    stroke={garmentEdge}
                    strokeWidth="0.95"
                    strokeLinejoin="round"
                    clipPath={`url(#upper-torso-outline-clip-${uid})`}
                  />
                )}
                <path
                  d={torsoPath}
                  fill="none"
                  stroke={isShorts ? adjustHex(shortsFabricFill, -28) : pantsEdge}
                  strokeWidth="0.95"
                  strokeLinejoin="round"
                  clipPath={`url(#lower-torso-outline-clip-${uid})`}
                />
              </>
            ) : isLabCoat || isTrenchCoat ? (
              <path
                d={torsoPath}
                fill="none"
                stroke={garmentEdge}
                strokeWidth="0.95"
                strokeLinejoin="round"
                clipPath={`url(#coat-torso-outline-clip-${uid})`}
              />
            ) : isDressOrRobe || ofName.includes('Dashiki') || ofName.includes('Agbada') || ofName.includes('Kaftan') ? (
              isSleevelessTop && !hasLongSleeves ? (
                <>
                  <path
                    d={torsoPath}
                    fill="none"
                    stroke={skinEdge}
                    strokeWidth="0.9"
                    strokeLinejoin="round"
                    clipPath={`url(#bare-shoulder-outline-clip-${uid})`}
                  />
                  <g clipPath={`url(#torso-body-below-shoulders-clip-${uid})`}>
                    <path
                      d={torsoPath}
                      fill="none"
                      stroke={garmentEdge}
                      strokeWidth="0.95"
                      strokeLinejoin="round"
                      clipPath={`url(#skirt-torso-outline-clip-${uid})`}
                    />
                  </g>
                </>
              ) : (
                <path
                  d={torsoPath}
                  fill="none"
                  stroke={garmentEdge}
                  strokeWidth="0.95"
                  strokeLinejoin="round"
                  clipPath={`url(#skirt-torso-outline-clip-${uid})`}
                />
              )
            ) : isSleevelessTop && !hasLongSleeves ? (
              <>
                <path
                  d={torsoPath}
                  fill="none"
                  stroke={skinEdge}
                  strokeWidth="0.9"
                  strokeLinejoin="round"
                  clipPath={`url(#bare-shoulder-outline-clip-${uid})`}
                />
                <path
                  d={torsoPath}
                  fill="none"
                  stroke={garmentEdge}
                  strokeWidth="0.95"
                  strokeLinejoin="round"
                  clipPath={`url(#torso-body-below-shoulders-clip-${uid})`}
                />
              </>
            ) : (
              <path
                d={torsoPath}
                fill="none"
                stroke={garmentEdge}
                strokeWidth="0.95"
                strokeLinejoin="round"
              />
            )}

            {/* Unclipped raised mandarin collar for Cheongsam / Qipao */}
            {(ofName.includes('Cheongsam') || ofName.includes('Qipao')) && (
              <rect
                x={110 - neckHalf * 1.42}
                y="72.5"
                width={neckHalf * 2.84}
                height="9.0"
                rx="2.6"
                fill={upperGarmentFill}
                stroke={garmentEdge}
                strokeWidth="0.95"
              />
            )}
          </g>
          </g>

          {/* ================= 5. MY PARTY WORLD 3D VINYL/TOY SCULPTED HEAD & EXPRESSIVE FEATURES ================= */}
          <g transform={partyHeadTransform}>
          <g id="hybrid-head">
            <ellipse cx={109 - headTempleX} cy="44" rx={earRadius * 0.88} ry={earRadius * 1.1} fill={`url(#skin-grad-${uid})`} stroke={skinEdge} strokeWidth="0.9" />
            <ellipse cx={111 + headTempleX} cy="44" rx={earRadius * 0.88} ry={earRadius * 1.1} fill={`url(#skin-grad-${uid})`} stroke={skinEdge} strokeWidth="0.9" />
            <ellipse cx={109.2 - headTempleX} cy="44.2" rx={earRadius * 0.42} ry={earRadius * 0.58} fill={skinShadow} opacity="0.34" />
            <ellipse cx={110.8 + headTempleX} cy="44.2" rx={earRadius * 0.42} ry={earRadius * 0.58} fill={skinShadow} opacity="0.34" />
            <path d={`M ${109 - headTempleX + earRadius * 0.2},41.8 Q ${109 - headTempleX - earRadius * 0.35},44 ${109 - headTempleX + earRadius * 0.1},46.5`} fill="none" stroke={skinShadow} strokeWidth="1.15" strokeLinecap="round" />
            <path d={`M ${111 + headTempleX - earRadius * 0.2},41.8 Q ${111 + headTempleX + earRadius * 0.35},44 ${111 + headTempleX - earRadius * 0.1},46.5`} fill="none" stroke={skinShadow} strokeWidth="1.15" strokeLinecap="round" />

            <path
              d={headPath}
              fill={`url(#skin-grad-${uid})`}
              stroke={skinEdge}
              strokeWidth="0.95"
              strokeLinejoin="round"
            />

            <g clipPath={`url(#head-clip-${uid})`}>
              {/* Soft 3D Doll Face Ambient Contour Overlay */}
              <path d={headPath} fill={`url(#skin-head-shade-${uid})`} />
              {/* ZEPETO 3D Cheekbone, Temple & Chin Subsurface Modeling (mirrors isometric angle) */}
              <path
                d={
                  resolvedAngle === 'right'
                    ? `M ${110 - headTempleX * 0.56},25 C ${110 - headTempleX * 0.96},35 ${110 - headTempleX * 0.98},44 ${110 - headJawX * 0.88},55 L ${110 - headChinW * 0.9},65 L 109,65 C ${110 - headJawX * 0.58},57 ${110 - headTempleX * 0.72},44 ${110 - headTempleX * 0.56},25 Z`
                    : `M ${110 + headTempleX * 0.56},25 C ${110 + headTempleX * 0.96},35 ${110 + headTempleX * 0.98},44 ${110 + headJawX * 0.88},55 L ${110 + headChinW * 0.9},65 L 111,65 C ${110 + headJawX * 0.58},57 ${110 + headTempleX * 0.72},44 ${110 + headTempleX * 0.56},25 Z`
                }
                fill={skinShadow}
                opacity="0.32"
              />
              {/* Crisp 3D Isometric Rim Highlight opposite the key shadow */}
              {isometric && resolvedAngle !== 'front' && (
                <path
                  d={
                    resolvedAngle === 'right'
                      ? `M ${110 + headTempleX * 0.88},30 C ${110 + headTempleX * 1.0},41 ${110 + headJawX * 0.96},51 ${110 + headChinW * 0.75},61`
                      : `M ${110 - headTempleX * 0.88},30 C ${110 - headTempleX * 1.0},41 ${110 - headJawX * 0.96},51 ${110 - headChinW * 0.75},61`
                  }
                  fill="none"
                  stroke="#FFFFFF"
                  strokeWidth="1.7"
                  strokeLinecap="round"
                  opacity="0.48"
                />
              )}
              {/* Soft Hairline Ambient Forehead Shadow */}
              {!isShavedZeroCm && !isBald && (
                <path
                  d={`M ${110 - headTempleX - 2},23 Q 110,35 ${110 + headTempleX + 2},23 L ${110 + headTempleX + 2},15 L ${110 - headTempleX - 2},15 Z`}
                  fill={skinShadow}
                  opacity="0.32"
                  filter={`url(#zepeto-blur-${uid})`}
                />
              )}
              {/* Glossy Vinyl Forehead Dome & Temple Highlights (My Party World toy sheen) */}
              <ellipse cx={resolvedAngle === 'right' ? 110 + headTempleX * 0.44 : 110 - headTempleX * 0.44} cy="27.2" rx="8.2" ry="4.4" transform={`rotate(${resolvedAngle === 'right' ? 14 : -14} ${resolvedAngle === 'right' ? 110 + headTempleX * 0.44 : 110 - headTempleX * 0.44} 27.2)`} fill={skinHighlight} opacity="0.7" />
              <ellipse cx="110" cy="24.2" rx="7.2" ry="3.0" fill="#FFFFFF" opacity="0.34" />
              {/* Natural Human Cheekbone Soft Blush Domes */}
              <ellipse cx={leftEyeX - 2.2} cy="50.8" rx="6.8" ry="3.8" fill={`url(#cheek-blush-${uid})`} />
              <ellipse cx={rightEyeX + 2.2} cy="50.8" rx="6.8" ry="3.8" fill={`url(#cheek-blush-${uid})`} />
              {/* Signature ZEPETO Under-Eye Aegyo-Sal Warmth */}
              <ellipse cx={leftEyeX} cy="49.2" rx={eyeRx * 0.68} ry="1.05" fill={skinHighlight} opacity="0.45" />
              <ellipse cx={rightEyeX} cy="49.2" rx={eyeRx * 0.68} ry="1.05" fill={skinHighlight} opacity="0.45" />
              <path d={`M ${leftEyeX - eyeRx * 0.56},50.2 Q ${leftEyeX},51.1 ${leftEyeX + eyeRx * 0.56},50.2`} fill="none" stroke={skinShadow} strokeWidth="0.6" opacity="0.32" strokeLinecap="round" />
              <path d={`M ${rightEyeX - eyeRx * 0.56},50.2 Q ${rightEyeX},51.1 ${rightEyeX + eyeRx * 0.56},50.2`} fill="none" stroke={skinShadow} strokeWidth="0.6" opacity="0.32" strokeLinecap="round" />
              {/* Upper Cheekbone Pearlescent Sheen */}
              <ellipse cx={leftEyeX - 2.6} cy="49.0" rx="3.4" ry="1.25" transform={`rotate(-12 ${leftEyeX - 2.6} 49.0)`} fill="#FFFFFF" opacity="0.4" />
              <ellipse cx={rightEyeX + 2.6} cy="49.0" rx="3.4" ry="1.25" transform={`rotate(12 ${rightEyeX + 2.6} 49.0)`} fill="#FFFFFF" opacity="0.4" />
              {/* Subtle Philtrum Groove between Nose & Upper Lip */}
              <ellipse cx="110" cy="53.1" rx="1.5" ry="1.15" fill={skinShadow} opacity="0.28" />
              {/* ZEPETO Soft Chin Specular Highlight */}
              <ellipse cx="110" cy={headChinY - 2.2} rx="3.4" ry="1.3" fill={skinHighlight} opacity="0.62" />
            </g>

            <path
              d={headPath}
              fill="none"
              stroke={skinEdge}
              strokeWidth="0.95"
              strokeLinejoin="round"
            />

            <path d={`M 108.5,${headChinY - 3.3} Q 110,${headChinY - 4.4} 111.5,${headChinY - 3.3}`} fill="none" stroke={softContour} strokeWidth="0.9" strokeLinecap="round" opacity="0.36" />
          </g>

          {/* ================= 6. MAKEUP & FACIAL HAIR ================= */}
          <g id="makeup-under">
            {mf.includes('Goggles Tan') && (
              <rect x={110 - headTempleX + 2} y="38.5" width={(headTempleX - 2) * 2} height="11" rx="5" fill={skinHighlight} opacity="0.85" />
            )}

            {/* Classic Matte / Foundation & Blush */}
            {mf.includes('Classic Matte') && (
              <>
                <ellipse cx="110" cy="30.5" rx="6.5" ry="2.4" fill={skinHighlight} opacity="0.45" />
                <ellipse cx="99" cy="51.5" rx="3.2" ry="1.7" fill={makeupHex || '#F48FB1'} opacity="0.42" />
                <ellipse cx="121" cy="51.5" rx="3.2" ry="1.7" fill={makeupHex || '#F48FB1'} opacity="0.42" />
              </>
            )}

            {/* Hollywood Red / Bold Lip cheek tint */}
            {(mf.includes('Hollywood') || mf.includes('Bold Lip')) && (
              <>
                <ellipse cx="99" cy="51.5" rx="3.2" ry="1.8" fill={makeupHex || '#FB7185'} opacity="0.52" />
                <ellipse cx="121" cy="51.5" rx="3.2" ry="1.8" fill={makeupHex || '#FB7185'} opacity="0.52" />
              </>
            )}

            {/* Soft Glam & Shimmer Cut Crease */}
            {mf.includes('Soft Glam') && (
              <>
                <ellipse cx={leftEyeX} cy="42.2" rx={eyeRx + 1.3} ry={eyeRy * 0.75} fill={makeupHex || '#F472B6'} opacity="0.42" />
                <ellipse cx={rightEyeX} cy="42.2" rx={eyeRx + 1.3} ry={eyeRy * 0.75} fill={makeupHex || '#F472B6'} opacity="0.42" />
                <ellipse cx="98.5" cy="51.5" rx="3.5" ry="1.7" fill={makeupHex || '#FB7185'} opacity="0.5" />
                <ellipse cx="121.5" cy="51.5" rx="3.5" ry="1.7" fill={makeupHex || '#FB7185'} opacity="0.5" />
                <circle cx="97.5" cy="50" r="0.65" fill="#FFFFFF" opacity="0.85" />
                <circle cx="122.5" cy="50" r="0.65" fill="#FFFFFF" opacity="0.85" />
              </>
            )}

            {/* Townsville Hero Rosy Blush */}
            {(mf.includes('Rosy') || mf.includes('Blush') || (mf.includes('Natural') && hasCustomMakeupColor)) && (
              <>
                <ellipse cx="99" cy="51.8" rx="3.4" ry="1.9" fill={makeupHex || '#FF5C8D'} opacity="0.68" />
                <ellipse cx="121" cy="51.8" rx="3.4" ry="1.9" fill={makeupHex || '#FF5C8D'} opacity="0.68" />
              </>
            )}

            {/* Sun-Kissed Draping Blush & Bronzer */}
            {mf.includes('Sun-Kissed') && (
              <>
                <path
                  d="M 96,47.5 Q 100,53 105,50.8"
                  fill="none"
                  stroke={makeupHex || '#FB923C'}
                  strokeWidth="3.4"
                  strokeLinecap="round"
                  opacity="0.58"
                />
                <path
                  d="M 124,47.5 Q 120,53 115,50.8"
                  fill="none"
                  stroke={makeupHex || '#FB923C'}
                  strokeWidth="3.4"
                  strokeLinecap="round"
                  opacity="0.58"
                />
                <ellipse cx="110" cy="49.5" rx="3.0" ry="1.4" fill={makeupHex || '#FB923C'} opacity="0.45" />
              </>
            )}

            {/* Highlighter & Dewy Glow / Glass-Skin */}
            {(mf.includes('Highlighter') || mf.includes('Dewy') || mf.includes('Glass-Skin') || mf.includes('Editorial')) && (
              <>
                <ellipse cx="98.5" cy="50" rx="3.1" ry="1.3" fill={makeupHex || '#FFFBEB'} opacity="0.78" />
                <ellipse cx="121.5" cy="50" rx="3.1" ry="1.3" fill={makeupHex || '#FFFBEB'} opacity="0.78" />
                <line x1="110" y1="44" x2="110" y2="49.5" stroke="#FFFFFF" strokeWidth="1.15" strokeLinecap="round" opacity="0.7" />
                <circle cx="97.5" cy="49.2" r="0.8" fill="#FFFFFF" />
                <circle cx="122.5" cy="49.2" r="0.8" fill="#FFFFFF" />
              </>
            )}

            {/* Editorial Contour & Highlight / Avant-Garde */}
            {(mf.includes('Editorial Contour') || mf.includes('Avant-Garde') || mf.includes('Gothic')) && (
              <>
                <path d={`M ${110 - headJawX * 0.92},48.5 L 101,54.5`} fill="none" stroke={makeupHex || adjustHex(skinShadow, -22)} strokeWidth="2.0" strokeLinecap="round" opacity="0.55" />
                <path d={`M ${110 + headJawX * 0.92},48.5 L 119,54.5`} fill="none" stroke={makeupHex || adjustHex(skinShadow, -22)} strokeWidth="2.0" strokeLinecap="round" opacity="0.55" />
              </>
            )}

            {/* Smoky Prime-Time Eyeshadow */}
            {(mf.includes('Smoky') || mf.includes('Avant-Garde')) && (
              <>
                <ellipse cx={leftEyeX} cy="43.2" rx={eyeRx + 1.8} ry={eyeRy + 1.3} fill={makeupHex || '#27272A'} opacity="0.42" />
                <ellipse cx={rightEyeX} cy="43.2" rx={eyeRx + 1.8} ry={eyeRy + 1.3} fill={makeupHex || '#27272A'} opacity="0.42" />
              </>
            )}

            {/* K-Pop Aegyo-Sal & Peach Tint */}
            {mf.includes('Aegyo-Sal') && (
              <>
                <ellipse cx="99" cy="51.5" rx="3.2" ry="1.8" fill={makeupHex || '#FDA4AF'} opacity="0.62" />
                <ellipse cx="121" cy="51.5" rx="3.2" ry="1.8" fill={makeupHex || '#FDA4AF'} opacity="0.62" />
                <path
                  d={`M ${leftEyeX - eyeRx * 0.7},${44 + eyeRy + 1.1} Q ${leftEyeX},${44 + eyeRy + 2.1} ${leftEyeX + eyeRx * 0.7},${44 + eyeRy + 1.1}`}
                  fill="none"
                  stroke={makeupHex || '#FFF1F2'}
                  strokeWidth="1.5"
                  strokeLinecap="round"
                  opacity="0.85"
                />
                <path
                  d={`M ${rightEyeX - eyeRx * 0.7},${44 + eyeRy + 1.1} Q ${rightEyeX},${44 + eyeRy + 2.1} ${rightEyeX + eyeRx * 0.7},${44 + eyeRy + 1.1}`}
                  fill="none"
                  stroke={makeupHex || '#FFF1F2'}
                  strokeWidth="1.5"
                  strokeLinecap="round"
                  opacity="0.85"
                />
              </>
            )}

            {/* Freckles */}
            {mf.includes('Freckles') && (
              <g fill={makeupHex || '#8D5524'} opacity="0.78">
                <circle cx="98.5" cy="50.8" r="0.75" />
                <circle cx="101" cy="52.4" r="0.75" />
                <circle cx="103" cy="51.2" r="0.75" />
                <circle cx="117" cy="51.2" r="0.75" />
                <circle cx="119" cy="52.4" r="0.75" />
                <circle cx="121.5" cy="50.8" r="0.75" />
              </g>
            )}

            {/* Avant-Garde Stage Drag Glam Sparkles */}
            {mf.includes('Drag Glam') && (
              <>
                <polygon points="97,50 98,52 100,52 98.5,53.2 99,55 97,53.8 95,55 95.5,53.2 94,52 96,52" fill={makeupSecondaryHex || '#FFD400'} stroke={inkCol} strokeWidth="0.45" />
                <polygon points="123,50 124,52 126,52 124.5,53.2 125,55 123,53.8 121,55 121.5,53.2 120,52 122,52" fill={makeupSecondaryHex || '#FFD400'} stroke={inkCol} strokeWidth="0.45" />
              </>
            )}

            {/* Hero Dominator Mask / Face Paint */}
            {mf.includes('Dominator') && (
              <path
                d={`M ${110 - headTempleX + 2},40.5 L 105,39 L 108,44 L 112,44 L 115,39 L ${110 + headTempleX - 2},40.5 L ${110 + headTempleX - 3.5},48 L 113,47 L 110,43.5 L 107,47 L ${110 - headTempleX + 3.5},48 Z`}
                fill={makeupHex || accentHex}
                stroke={makeupSecondaryHex || inkCol}
                strokeWidth="0.95"
              />
            )}

            {/* Cyber Glow Neon Face Liners */}
            {mf.includes('Cyber Glow') && (
              <>
                <path d="M 97.5,50.5 L 101.5,50.5 L 104,53" fill="none" stroke={makeupHex || '#00B8FF'} strokeWidth="1.4" strokeLinecap="round" />
                <path d="M 122.5,50.5 L 118.5,50.5 L 116,53" fill="none" stroke={makeupSecondaryHex || makeupHex || '#FF1E8A'} strokeWidth="1.4" strokeLinecap="round" />
              </>
            )}

            {/* Standalone Facial Hair + Legacy Makeup/Facial Hair Fallback (Aligned to headJawX & headChinY) */}
            {(facialHairStr.includes('Stubble') || (facialHairStr.includes('Clean-Shaven') && mf.includes('Stubble'))) && (
              <g fill={facialHairHex} opacity="0.34">
                <circle cx={110 - headJawX * 0.72} cy="56.2" r="0.72" />
                <circle cx={110 - headJawX * 0.54} cy="59.0" r="0.72" />
                <circle cx="105" cy={headChinY - 2.2} r="0.72" />
                <circle cx="110" cy={headChinY - 1.4} r="0.72" />
                <circle cx="115" cy={headChinY - 2.2} r="0.72" />
                <circle cx={110 + headJawX * 0.54} cy="59.0" r="0.72" />
                <circle cx={110 + headJawX * 0.72} cy="56.2" r="0.72" />
              </g>
            )}
            {(facialHairStr.includes('Full Sculpted Beard') || (facialHairStr.includes('Clean-Shaven') && mf.includes('Full Sculpted Beard'))) && (
              <path
                d={`M ${110 - headJawX * 0.96},49.5 Q ${110 - headJawX * 0.86},${headChinY + 2.5} 110,${headChinY + 3.8} Q ${110 + headJawX * 0.86},${headChinY + 2.5} ${110 + headJawX * 0.96},49.5 L ${110 + headJawX * 0.84},55 Q 116,58.5 110,56.8 Q 104,58.5 ${110 - headJawX * 0.84},55 Z`}
                fill={`url(#facial-hair-grad-${uid})`}
                stroke={facialHairEdge}
                strokeWidth="1.0"
                strokeLinejoin="round"
              />
            )}
            {facialHairStr.includes('Viking') && (
              <path
                d={`M ${110 - headJawX * 1.0},49 Q ${110 - headJawX * 0.92},${headChinY + 9} 110,${headChinY + 17} Q ${110 + headJawX * 0.92},${headChinY + 9} ${110 + headJawX * 1.0},49 L ${110 + headJawX * 0.82},54.5 Q 116,58 110,56.5 Q 104,58 ${110 - headJawX * 0.82},54.5 Z`}
                fill={`url(#facial-hair-grad-${uid})`}
                stroke={facialHairEdge}
                strokeWidth="1.0"
                strokeLinejoin="round"
              />
            )}
            {facialHairStr.includes('Goatee') && !facialHairStr.includes('Circle') && (
              <path
                d={`M 104.5,58.8 Q 110,${headChinY + 4.5} 115.5,58.8 Q 110,60.5 104.5,58.8 Z`}
                fill={`url(#facial-hair-grad-${uid})`}
                stroke={facialHairEdge}
                strokeWidth="0.9"
                strokeLinejoin="round"
              />
            )}
            {facialHairStr.includes('Circle Beard') && (
              <path
                d={`M 102,54.8 Q 110,52.2 118,54.8 Q 119.5,${headChinY + 1.5} 110,${headChinY + 2.4} Q 100.5,${headChinY + 1.5} 102,54.8 Z`}
                fill="none"
                stroke={facialHairHex}
                strokeWidth="2.4"
                strokeLinejoin="round"
              />
            )}
            {facialHairStr.includes('Van Dyke') && (
              <path
                d={`M 105.5,59.5 L 114.5,59.5 L 110,${headChinY + 4.5} Z`}
                fill={`url(#facial-hair-grad-${uid})`}
                stroke={facialHairEdge}
                strokeWidth="0.9"
                strokeLinejoin="round"
              />
            )}
            {facialHairStr.includes('Soul Patch') && (
              <polygon points={`108.6,59.5 111.4,59.5 110,${headChinY - 0.2}`} fill={facialHairHex} stroke={facialHairEdge} strokeWidth="0.8" />
            )}
            {facialHairStr.includes('Chin Strap') && (
              <path
                d={`M ${110 - headTempleX + 0.8},46.5 L ${110 - headJawX * 0.92},56 L ${110 - headChinW * 0.9},${headChinY + 0.4} L ${110 + headChinW * 0.9},${headChinY + 0.4} L ${110 + headJawX * 0.92},56 L ${110 + headTempleX - 0.8},46.5`}
                fill="none"
                stroke={facialHairHex}
                strokeWidth="2.2"
                strokeLinecap="round"
                strokeLinejoin="round"
              />
            )}
            {facialHairStr.includes('Mutton Chops') && (
              <>
                <path d={`M ${110 - headTempleX + 0.5},46 L ${110 - headJawX * 0.94},56 L ${110 - headJawX * 0.52},59.8 L ${110 - headJawX * 0.58},53.5 L ${110 - headTempleX + 2.5},47 Z`} fill={facialHairHex} stroke={facialHairEdge} strokeWidth="0.9" strokeLinejoin="round" />
                <path d={`M ${110 + headTempleX - 0.5},46 L ${110 + headJawX * 0.94},56 L ${110 + headJawX * 0.52},59.8 L ${110 + headJawX * 0.58},53.5 L ${110 + headTempleX - 2.5},47 Z`} fill={facialHairHex} stroke={facialHairEdge} strokeWidth="0.9" strokeLinejoin="round" />
              </>
            )}
            {facialHairStr.includes('Sideburns') && (
              <>
                <rect x={110 - headTempleX + 0.2} y="41.5" width="2.8" height="10" rx="1.4" fill={facialHairHex} stroke={facialHairEdge} strokeWidth="0.8" />
                <rect x={110 + headTempleX - 3.0} y="41.5" width="2.8" height="10" rx="1.4" fill={facialHairHex} stroke={facialHairEdge} strokeWidth="0.8" />
              </>
            )}
          </g>

          {/* ================= 7. 75% ZEPETO RING-LIGHT EYES × 25% CN ICONIC SCULPT & NOSE ================= */}
          <g id="hybrid-eyes">
            {hasDeepSetRing && (
              <>
                <ellipse cx={leftEyeX} cy="44.5" rx={eyeRx + 1.4} ry={eyeRy + 1.2} fill={skinShadow} opacity="0.44" filter={`url(#zepeto-blur-${uid})`} />
                <ellipse cx={rightEyeX} cy="44.5" rx={eyeRx + 1.4} ry={eyeRy + 1.2} fill={skinShadow} opacity="0.44" filter={`url(#zepeto-blur-${uid})`} />
              </>
            )}

            {(mf.includes('Eyeliner') || mf.includes('Cut-Crease') || mf.includes('Cut Crease') || mf.includes('Drag Glam') || mf.includes('Hollywood')) && (
              <>
                <path
                  d={`M ${leftEyeX - eyeRx - 2.0},40.2 L ${leftEyeX - eyeRx + 1.8},42.4 L ${leftEyeX - eyeRx + 0.8},44.5 Z`}
                  fill={mf.includes('Graphic') ? (makeupHex || '#00B8FF') : (makeupHex || inkCol)}
                />
                <path
                  d={`M ${rightEyeX + eyeRx + 2.0},40.2 L ${rightEyeX + eyeRx - 1.8},42.4 L ${rightEyeX + eyeRx - 0.8},44.5 Z`}
                  fill={mf.includes('Graphic') ? (makeupHex || '#00B8FF') : (makeupHex || inkCol)}
                />
                {(mf.includes('Graphic') || mf.includes('Cut Crease') || mf.includes('Drag Glam')) && (
                  <>
                    <path
                      d={`M ${leftEyeX - eyeRx},39.8 Q ${leftEyeX},36.2 ${leftEyeX + eyeRx},39.8`}
                      fill="none"
                      stroke={makeupHex || '#00B8FF'}
                      strokeWidth="1.35"
                      strokeLinecap="round"
                    />
                    <path
                      d={`M ${rightEyeX - eyeRx},39.8 Q ${rightEyeX},36.2 ${rightEyeX + eyeRx},39.8`}
                      fill="none"
                      stroke={makeupHex || '#00B8FF'}
                      strokeWidth="1.35"
                      strokeLinecap="round"
                    />
                  </>
                )}
              </>
            )}

            {hasEyelashes && (
              <>
                <path d={`M ${leftEyeX - eyeRx * 0.84},42.0 Q ${leftEyeX - eyeRx * 1.12},40.2 ${leftEyeX - eyeRx * 1.24},38.5`} fill="none" stroke={eyelashHex} strokeWidth="1.45" strokeLinecap="round" />
                <path d={`M ${leftEyeX - eyeRx * 0.65},41.4 Q ${leftEyeX - eyeRx * 0.95},39.2 ${leftEyeX - eyeRx * 1.05},37.8`} fill="none" stroke={eyelashHex} strokeWidth="0.9" strokeLinecap="round" opacity="0.82" />
                <path d={`M ${rightEyeX + eyeRx * 0.84},42.0 Q ${rightEyeX + eyeRx * 1.12},40.2 ${rightEyeX + eyeRx * 1.24},38.5`} fill="none" stroke={eyelashHex} strokeWidth="1.45" strokeLinecap="round" />
                <path d={`M ${rightEyeX + eyeRx * 0.65},41.4 Q ${rightEyeX + eyeRx * 0.95},39.2 ${rightEyeX + eyeRx * 1.05},37.8`} fill="none" stroke={eyelashHex} strokeWidth="0.9" strokeLinecap="round" opacity="0.82" />
              </>
            )}

            {/* Left Eye with PhenoPicky × ZEPETO Ring-Light Glossy Iris + Custom Sclera & Lashes */}
            <g transform={eyeTilt !== 0 ? `rotate(${eyeTilt} ${leftEyeX} 44)` : undefined}>
              <ellipse
                cx={leftEyeX}
                cy="44"
                rx={eyeRx}
                ry={eyeRy}
                fill={scleraHex}
              />
              <g clipPath={`url(#left-eye-clip-${uid})`}>
                <rect x={leftEyeX - eyeRx - 1} y={44 - eyeRy} width={(eyeRx + 1) * 2} height={eyeRy * 0.48} fill="#64748B" opacity="0.32" />
                <circle cx={leftEyeX + 0.35 + pupilOffsetX} cy="44" r={Math.min(4.85, eyeRy * 0.89)} fill={adjustHex(eyeDarkLeft, -24)} />
                <circle cx={leftEyeX + 0.35 + pupilOffsetX} cy="44" r={Math.min(4.25, eyeRy * 0.78)} fill={`url(#iris-left-${uid})`} />
                <g stroke={eyeLightLeft} strokeWidth="0.45" opacity="0.44">
                  <line x1={leftEyeX + 0.35 + pupilOffsetX} y1="40.5" x2={leftEyeX + 0.35 + pupilOffsetX} y2="47.5" />
                  <line x1={leftEyeX - 2.9 + pupilOffsetX} y1="44" x2={leftEyeX + 3.6 + pupilOffsetX} y2="44" />
                  <line x1={leftEyeX - 2.0 + pupilOffsetX} y1="41.5" x2={leftEyeX + 2.7 + pupilOffsetX} y2="46.5" />
                  <line x1={leftEyeX + 2.7 + pupilOffsetX} y1="41.5" x2={leftEyeX - 2.0 + pupilOffsetX} y2="46.5" />
                </g>
                <path
                  d={`M ${leftEyeX - 2.3 + pupilOffsetX},46.1 A 2.8,2.8 0 0 0 ${leftEyeX + 2.9 + pupilOffsetX},46.1`}
                  fill="none"
                  stroke={eyeLightLeft}
                  strokeWidth="1.45"
                  strokeLinecap="round"
                  opacity="0.95"
                />
                <circle cx={leftEyeX + 0.35 + pupilOffsetX} cy="44" r={Math.min(2.05, eyeRy * 0.38)} fill="#151024" />
                <ellipse cx={leftEyeX - 1.45 + pupilOffsetX} cy="41.4" rx="1.95" ry="1.5" fill="#FFFFFF" opacity="0.98" />
                <circle cx={leftEyeX + 2.0 + pupilOffsetX} cy="45.6" r="1.0" fill="#FFFFFF" opacity="0.95" />
                <circle cx={leftEyeX + 1.55 + pupilOffsetX} cy="41.6" r="0.58" fill="#FFFFFF" opacity="0.88" />
                {hasHoodedLid && (
                  <path
                    d={`M ${leftEyeX - eyeRx - 1},37 L ${leftEyeX + eyeRx + 1},37 L ${leftEyeX + eyeRx + 1},41.8 Q ${leftEyeX},39.2 ${leftEyeX - eyeRx - 1},41.8 Z`}
                    fill={skinHex}
                    opacity="0.92"
                  />
                )}
              </g>
              <ellipse
                cx={leftEyeX}
                cy="44"
                rx={eyeRx}
                ry={eyeRy}
                fill="none"
                stroke={softContour}
                strokeWidth="0.6"
                opacity="0.42"
              />
              <path
                d={`M ${leftEyeX - eyeRx * 0.94},43.4 Q ${leftEyeX},${44 - eyeRy - 0.9} ${leftEyeX + eyeRx * 0.94},43.4`}
                fill="none"
                stroke={eyelashHex}
                strokeWidth={isDoubleEyelid ? '1.8' : '1.9'}
                strokeLinecap="round"
              />
              <path
                d={`M ${leftEyeX - eyeRx * 0.72},${44 + eyeRy - 0.15} Q ${leftEyeX},${44 + eyeRy + 0.45} ${leftEyeX + eyeRx * 0.72},${44 + eyeRy - 0.15}`}
                fill="none"
                stroke={eyelashHex}
                strokeWidth="0.6"
                opacity="0.35"
                strokeLinecap="round"
              />
              {isDoubleEyelid ? (
                <>
                  <path
                    d={`M ${leftEyeX - eyeRx * 0.85},${44 - eyeRy - 0.7} Q ${leftEyeX},${44 - eyeRy - 2.6} ${leftEyeX + eyeRx * 0.85},${44 - eyeRy - 0.7}`}
                    fill="none"
                    stroke={skinShadow}
                    strokeWidth="1.7"
                    opacity="0.45"
                    strokeLinecap="round"
                  />
                  <path
                    d={`M ${leftEyeX - eyeRx * 0.83},${44 - eyeRy - 0.8} Q ${leftEyeX},${44 - eyeRy - 2.7} ${leftEyeX + eyeRx * 0.83},${44 - eyeRy - 0.8}`}
                    fill="none"
                    stroke={softContour}
                    strokeWidth={hasHoodedLid ? '1.1' : '0.95'}
                    opacity="0.82"
                    strokeLinecap="round"
                  />
                </>
              ) : (
                <>
                  <path
                    d={`M ${leftEyeX - eyeRx * 0.85},${44 - eyeRy - 0.3} Q ${leftEyeX},${44 - eyeRy - 1.3} ${leftEyeX + eyeRx * 0.86},${44 - eyeRy + 0.5}`}
                    fill="none"
                    stroke={skinHighlight}
                    strokeWidth="1.6"
                    opacity="0.54"
                    strokeLinecap="round"
                  />
                  <path
                    d={`M ${leftEyeX + eyeRx * 0.72},43.2 Q ${leftEyeX + eyeRx * 1.02},44.5 ${leftEyeX + eyeRx * 0.78},45.8`}
                    fill="none"
                    stroke={softContour}
                    strokeWidth="0.95"
                    opacity="0.62"
                    strokeLinecap="round"
                  />
                </>
              )}
            </g>

            {/* Right Eye */}
            {isWink ? (
              <path d={`M ${rightEyeX - 4.8},44.8 Q ${rightEyeX},40.2 ${rightEyeX + 4.8},44.8`} fill="none" stroke={eyelashHex} strokeWidth="1.9" strokeLinecap="round" />
            ) : (
              <g transform={eyeTilt !== 0 ? `rotate(${-eyeTilt} ${rightEyeX} 44)` : undefined}>
                <ellipse
                  cx={rightEyeX}
                  cy="44"
                  rx={eyeRx}
                  ry={eyeRy}
                  fill={scleraHex}
                />
                <g clipPath={`url(#right-eye-clip-${uid})`}>
                  <rect x={rightEyeX - eyeRx - 1} y={44 - eyeRy} width={(eyeRx + 1) * 2} height={eyeRy * 0.48} fill="#64748B" opacity="0.32" />
                  <circle cx={rightEyeX - 0.35 + pupilOffsetX} cy="44" r={Math.min(4.85, eyeRy * 0.89)} fill={adjustHex(eyeDarkRight, -24)} />
                  <circle cx={rightEyeX - 0.35 + pupilOffsetX} cy="44" r={Math.min(4.25, eyeRy * 0.78)} fill={`url(#iris-right-${uid})`} />
                  <g stroke={eyeLightRight} strokeWidth="0.45" opacity="0.44">
                    <line x1={rightEyeX - 0.35 + pupilOffsetX} y1="40.5" x2={rightEyeX - 0.35 + pupilOffsetX} y2="47.5" />
                    <line x1={rightEyeX - 3.6 + pupilOffsetX} y1="44" x2={rightEyeX + 2.9 + pupilOffsetX} y2="44" />
                    <line x1={rightEyeX - 2.7 + pupilOffsetX} y1="41.5" x2={rightEyeX + 2.0 + pupilOffsetX} y2="46.5" />
                    <line x1={rightEyeX + 2.0 + pupilOffsetX} y1="41.5" x2={rightEyeX - 2.7 + pupilOffsetX} y2="46.5" />
                  </g>
                  <path
                    d={`M ${rightEyeX - 2.9 + pupilOffsetX},46.1 A 2.8,2.8 0 0 0 ${rightEyeX + 2.3 + pupilOffsetX},46.1`}
                    fill="none"
                    stroke={eyeLightRight}
                    strokeWidth="1.45"
                    strokeLinecap="round"
                    opacity="0.95"
                  />
                  <circle cx={rightEyeX - 0.35 + pupilOffsetX} cy="44" r={Math.min(2.05, eyeRy * 0.38)} fill="#151024" />
                  <ellipse cx={rightEyeX - 2.0 + pupilOffsetX} cy="41.4" rx="1.95" ry="1.5" fill="#FFFFFF" opacity="0.98" />
                  <circle cx={rightEyeX + 1.45 + pupilOffsetX} cy="45.6" r="1.0" fill="#FFFFFF" opacity="0.95" />
                  <circle cx={rightEyeX + 0.95 + pupilOffsetX} cy="41.6" r="0.58" fill="#FFFFFF" opacity="0.88" />
                  {hasHoodedLid && (
                    <path
                      d={`M ${rightEyeX - eyeRx - 1},37 L ${rightEyeX + eyeRx + 1},37 L ${rightEyeX + eyeRx + 1},41.8 Q ${rightEyeX},39.2 ${rightEyeX - eyeRx - 1},41.8 Z`}
                      fill={skinHex}
                      opacity="0.92"
                    />
                  )}
                </g>
                <ellipse
                  cx={rightEyeX}
                  cy="44"
                  rx={eyeRx}
                  ry={eyeRy}
                  fill="none"
                  stroke={softContour}
                  strokeWidth="0.6"
                  opacity="0.42"
                />
                <path
                  d={`M ${rightEyeX - eyeRx * 0.94},43.4 Q ${rightEyeX},${44 - eyeRy - 0.9} ${rightEyeX + eyeRx * 0.94},43.4`}
                  fill="none"
                  stroke={eyelashHex}
                  strokeWidth={isDoubleEyelid ? '1.8' : '1.9'}
                  strokeLinecap="round"
                />
                <path
                  d={`M ${rightEyeX - eyeRx * 0.72},${44 + eyeRy - 0.15} Q ${rightEyeX},${44 + eyeRy + 0.45} ${rightEyeX + eyeRx * 0.72},${44 + eyeRy - 0.15}`}
                  fill="none"
                  stroke={eyelashHex}
                  strokeWidth="0.6"
                  opacity="0.35"
                  strokeLinecap="round"
                />
                {isDoubleEyelid ? (
                  <>
                    <path
                      d={`M ${rightEyeX - eyeRx * 0.85},${44 - eyeRy - 0.7} Q ${rightEyeX},${44 - eyeRy - 2.6} ${rightEyeX + eyeRx * 0.85},${44 - eyeRy - 0.7}`}
                      fill="none"
                      stroke={skinShadow}
                      strokeWidth="1.7"
                      opacity="0.45"
                      strokeLinecap="round"
                    />
                    <path
                      d={`M ${rightEyeX - eyeRx * 0.83},${44 - eyeRy - 0.8} Q ${rightEyeX},${44 - eyeRy - 2.7} ${rightEyeX + eyeRx * 0.83},${44 - eyeRy - 0.8}`}
                      fill="none"
                      stroke={softContour}
                      strokeWidth={hasHoodedLid ? '1.1' : '0.95'}
                      opacity="0.82"
                      strokeLinecap="round"
                    />
                  </>
                ) : (
                  <>
                    <path
                      d={`M ${rightEyeX - eyeRx * 0.86},${44 - eyeRy + 0.5} Q ${rightEyeX},${44 - eyeRy - 1.3} ${rightEyeX + eyeRx * 0.85},${44 - eyeRy - 0.3}`}
                      fill="none"
                      stroke={skinHighlight}
                      strokeWidth="1.6"
                      opacity="0.54"
                      strokeLinecap="round"
                    />
                    <path
                      d={`M ${rightEyeX - eyeRx * 0.72},43.2 Q ${rightEyeX - eyeRx * 1.02},44.5 ${rightEyeX - eyeRx * 0.78},45.8`}
                      fill="none"
                      stroke={softContour}
                      strokeWidth="0.95"
                      opacity="0.62"
                      strokeLinecap="round"
                    />
                  </>
                )}
              </g>
            )}

            {/* Natural Hair-Tinted ZEPETO Sculpted Feathered Eyebrows */}
            {isGlare ? (
              <>
                <path d={`M ${leftEyeX - 6.2},34.6 L ${leftEyeX + 6.4},38.0`} fill="none" stroke={browColor} strokeWidth={1.85 * faceAdj.browThickness} strokeLinecap="round" />
                <path d={`M ${rightEyeX + 6.2},34.6 L ${rightEyeX - 6.4},38.0`} fill="none" stroke={browColor} strokeWidth={1.85 * faceAdj.browThickness} strokeLinecap="round" />
              </>
            ) : isShock ? (
              <>
                <path d={`M ${leftEyeX - 6.2},34.4 Q ${leftEyeX},30.4 ${leftEyeX + 6.0},34.4`} fill="none" stroke={browColor} strokeWidth={1.7 * faceAdj.browThickness} strokeLinecap="round" />
                <path d={`M ${rightEyeX - 6.0},34.4 Q ${rightEyeX},30.4 ${rightEyeX + 6.2},34.4`} fill="none" stroke={browColor} strokeWidth={1.7 * faceAdj.browThickness} strokeLinecap="round" />
              </>
            ) : isSmirk ? (
              <>
                <path d={`M ${leftEyeX - 6.2},35.6 Q ${leftEyeX},32.8 ${leftEyeX + 6.0},35.8`} fill="none" stroke={browColor} strokeWidth={1.8 * faceAdj.browThickness} strokeLinecap="round" />
                <path d={`M ${rightEyeX - 6.0},34.6 Q ${rightEyeX},31.8 ${rightEyeX + 6.2},35.0`} fill="none" stroke={browColor} strokeWidth={1.8 * faceAdj.browThickness} strokeLinecap="round" />
              </>
            ) : (
              <>
                <path d={`M ${leftEyeX - 6.2},35.4 Q ${leftEyeX},32.6 ${leftEyeX + 6.0},35.4`} fill="none" stroke={browColor} strokeWidth={1.75 * faceAdj.browThickness} strokeLinecap="round" />
                <path d={`M ${rightEyeX - 6.0},35.4 Q ${rightEyeX},32.6 ${rightEyeX + 6.2},35.4`} fill="none" stroke={browColor} strokeWidth={1.75 * faceAdj.browThickness} strokeLinecap="round" />
              </>
            )}

            {/* All 10 Nose Shapes + Sculpted 3D Bridge, Soft Under-Tip Shadow & Pearlescent Highlight */}
            <g transform={`translate(110, 47) scale(${faceAdj.noseWidth.toFixed(2)}, ${faceAdj.noseLength.toFixed(2)}) translate(-110, -47)`}>
              <line x1="110" y1="43.0" x2="110" y2="49.5" stroke={skinHighlight} strokeWidth="1.6" strokeLinecap="round" opacity="0.64" />
              <ellipse cx="110" cy="51.2" rx="2.3" ry="0.95" fill={skinShadow} opacity="0.4" />
              <ellipse cx="109.7" cy="49.8" rx="1.2" ry="0.82" fill="#FFFFFF" opacity="0.48" />
              {noseShapeStr.includes('Straight') || noseShapeStr.includes('Grecian') ? (
                <path d="M 110,44 L 110,51.2 L 108,51.2" fill="none" stroke={softContour} strokeWidth="1.05" strokeLinecap="round" strokeLinejoin="round" />
              ) : noseShapeStr.includes('Aquiline') || noseShapeStr.includes('Roman') ? (
                <path d="M 109.6,44 Q 112.5,47.8 111.2,51.2 L 108.2,51.6" fill="none" stroke={softContour} strokeWidth="1.08" strokeLinecap="round" strokeLinejoin="round" />
              ) : noseShapeStr.includes('Broad') ? (
                <>
                  <path d="M 108.6,47 L 107.8,51.0 Q 110,52.2 112.2,51.0 L 111.4,47" fill="none" stroke={softContour} strokeWidth="1.05" strokeLinecap="round" />
                  <circle cx="108.0" cy="50.5" r="0.7" fill={softContour} />
                  <circle cx="112.0" cy="50.5" r="0.7" fill={softContour} />
                </>
              ) : noseShapeStr.includes('Bulbous') ? (
                <circle cx="110" cy="50.2" r="2.1" fill={skinShadow} stroke={softContour} strokeWidth="0.95" />
              ) : noseShapeStr.includes('Upturned') || noseShapeStr.includes('Celestial') ? (
                <path d="M 109.5,48 Q 110.8,50.5 112.5,49.4" fill="none" stroke={softContour} strokeWidth="1.05" strokeLinecap="round" />
              ) : noseShapeStr.includes('Snub') ? (
                <path d="M 108.2,50.2 Q 110,49 111.8,50.2" fill="none" stroke={softContour} strokeWidth="1.05" strokeLinecap="round" />
              ) : noseShapeStr.includes('Hooked') ? (
                <path d="M 110,44.5 Q 113.2,48.5 110.5,52 L 108.2,50.8" fill="none" stroke={softContour} strokeWidth="1.08" strokeLinecap="round" strokeLinejoin="round" />
              ) : noseShapeStr.includes('Sharp') ? (
                <path d="M 110,45.8 L 112.4,50.2 L 108.8,50.8" fill="none" stroke={softContour} strokeWidth="1.08" strokeLinecap="round" strokeLinejoin="round" />
              ) : noseShapeStr.includes('Flat') ? (
                <path d="M 107.8,50.6 Q 110,51.6 112.2,50.6" fill="none" stroke={softContour} strokeWidth="1.0" strokeLinecap="round" />
              ) : (
                <path d="M 109.5,47.5 L 111.2,50.5 L 108.6,51" fill="none" stroke={softContour} strokeWidth="1.05" strokeLinecap="round" strokeLinejoin="round" />
              )}
            </g>
          </g>

          {/* ================= 8. ZEPETO GLOSSY LIPS (ADJUSTABLE WIDTH/FULLNESS), EXPRESSIONS & MUSTACHES ================= */}
          <g id="mouth">
            <g transform={`translate(110, 56.2) scale(${faceAdj.lipWidth.toFixed(2)}, ${faceAdj.lipFullness.toFixed(2)}) translate(-110, -56.2)`}>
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
              const activeLipEdge = adjustHex(activeLipHex, -32);

              if (isShock) {
                return <ellipse cx="110" cy="56.5" rx="3.0" ry="3.3" fill="#2A1024" stroke={softContour} strokeWidth="0.9" />;
              }
              if (isEvilGrin) {
                return <path d="M 103,55 Q 110,60 117,55 Q 110,56.8 103,55 Z" fill="#FFFFFF" stroke={inkCol} strokeWidth="0.95" strokeLinejoin="round" />;
              }
              if (isLipFocusedMakeup || hasCustomLipColor) {
                return (
                  <>
                    <path
                      d={`M ${mouthShapeStr.includes('Wide') ? 102 : 104},56 Q 107,53.2 110,54.8 Q 113,53.2 ${
                        mouthShapeStr.includes('Wide') ? 118 : 116
                      },56 Q 110,${mouthShapeStr.includes('Full') ? 61.6 : 60.5} ${
                        mouthShapeStr.includes('Wide') ? 102 : 104
                      },56 Z`}
                      fill={activeLipHex}
                      stroke={activeLipEdge}
                      strokeWidth="0.85"
                      strokeLinejoin="round"
                    />
                    <line
                      x1={mouthShapeStr.includes('Wide') ? 103.5 : 105}
                      y1="56.1"
                      x2={mouthShapeStr.includes('Wide') ? 116.5 : 115}
                      y2="56.1"
                      stroke={activeLipEdge}
                      strokeWidth="0.85"
                      opacity="0.72"
                    />
                    <ellipse cx="110" cy="58.2" rx="2.1" ry="0.6" fill="#FFFFFF" opacity="0.65" />
                  </>
                );
              }
              if (isSmirk) {
                return <path d="M 104.5,56.2 Q 111.5,57.6 117,53.8" fill="none" stroke={softContour} strokeWidth="1.35" strokeLinecap="round" />;
              }
              if (isCalm || mouthShapeStr.includes('Bravo Line')) {
                return <line x1="104.5" y1="56.5" x2="115.5" y2="56.5" stroke={softContour} strokeWidth="1.3" strokeLinecap="round" />;
              }
              if (isGlare) {
                return <path d="M 104.5,57.4 Q 110,54.8 115.5,57.4" fill="none" stroke={softContour} strokeWidth="1.3" strokeLinecap="round" />;
              }
              if (mouthShapeStr.includes('Full Plump')) {
                return (
                  <>
                    <path d="M 103.5,56 Q 107,53.4 110,54.8 Q 113,53.4 116.5,56 Q 110,61.8 103.5,56 Z" fill="#E84A7F" stroke={adjustHex('#E84A7F', -30)} strokeWidth="0.85" strokeLinejoin="round" />
                    <line x1="104.8" y1="56.2" x2="115.2" y2="56.2" stroke={adjustHex('#E84A7F', -34)} strokeWidth="0.85" opacity="0.68" />
                    <ellipse cx="110" cy="58.4" rx="2.1" ry="0.65" fill="#FFFFFF" opacity="0.68" />
                  </>
                );
              }
              if (mouthShapeStr.includes('Cupid')) {
                return (
                  <>
                    <path d="M 104.2,56 Q 107.1,53.3 110,55.2 Q 112.9,53.3 115.8,56 Q 110,60.0 104.2,56 Z" fill="#F43F8E" stroke={adjustHex('#F43F8E', -30)} strokeWidth="0.85" strokeLinejoin="round" />
                    <ellipse cx="110" cy="57.8" rx="1.8" ry="0.55" fill="#FFFFFF" opacity="0.65" />
                  </>
                );
              }
              if (mouthShapeStr.includes('Thin')) {
                return <path d="M 105,56 Q 110,57.6 115,56" fill="none" stroke={softContour} strokeWidth="1.25" strokeLinecap="round" />;
              }
              if (mouthShapeStr.includes('Wide Broad')) {
                return (
                  <>
                    <path d="M 102,54.8 Q 110,61.8 118,54.8 Z" fill="#FFFFFF" stroke={softContour} strokeWidth="0.95" strokeLinejoin="round" />
                    <path d="M 105.5,57.4 Q 110,59.5 114.5,57.4" fill="none" stroke="#F43F8E" strokeWidth="1.2" strokeLinecap="round" />
                  </>
                );
              }
              if (mouthShapeStr.includes('Pouty')) {
                return (
                  <>
                    <ellipse cx="110" cy="56.5" rx="3.8" ry="2.2" fill="#FB6F92" stroke={adjustHex('#FB6F92', -28)} strokeWidth="0.8" />
                    <ellipse cx="109.6" cy="57.2" rx="1.5" ry="0.5" fill="#FFFFFF" opacity="0.62" />
                  </>
                );
              }
              if (mouthShapeStr.includes('Top-Heavy')) {
                return (
                  <>
                    <path d="M 104,56 Q 110,52.2 116,56 Z" fill="#E84A7F" stroke={adjustHex('#E84A7F', -30)} strokeWidth="0.8" strokeLinejoin="round" />
                    <path d="M 104.8,56.2 Q 110,59.0 115.2,56.2" fill="none" stroke={adjustHex('#E84A7F', -32)} strokeWidth="1.0" />
                  </>
                );
              }
              if (mouthShapeStr.includes('Bottom-Heavy')) {
                return (
                  <>
                    <line x1="104" y1="55.8" x2="116" y2="55.8" stroke={softContour} strokeWidth="1.0" strokeLinecap="round" />
                    <path d="M 104.5,56 Q 110,61.2 115.5,56 Z" fill="#E84A7F" stroke={adjustHex('#E84A7F', -30)} strokeWidth="0.8" strokeLinejoin="round" />
                    <ellipse cx="110" cy="58.1" rx="1.8" ry="0.55" fill="#FFFFFF" opacity="0.6" />
                  </>
                );
              }
              return (
                <>
                  {/* Plush ZEPETO Open Happy Smile with Teeth & Glossy Lip Rim */}
                  <path
                    d={`M 103.6,54.8 Q 110,${(61.0 + lipWeight * 1.6).toFixed(1)} 116.4,54.8 Q 110,56.0 103.6,54.8 Z`}
                    fill="#B93B5E"
                    stroke={softContour}
                    strokeWidth="0.7"
                    strokeLinejoin="round"
                  />
                  <path
                    d="M 104.3,55.1 Q 110,56.2 115.7,55.1 L 115.0,56.6 Q 110,57.4 105.0,56.6 Z"
                    fill="#FFFFFF"
                  />
                  <ellipse cx="110" cy={58.1 + lipWeight * 0.45} rx="2.9" ry="1.15" fill="#F472B6" opacity="0.88" />
                  <path
                    d={`M 103.6,54.8 Q 110,${(61.5 + lipWeight * 1.7).toFixed(1)} 116.4,54.8`}
                    fill="none"
                    stroke={makeupSecondaryHex || '#E04D79'}
                    strokeWidth="1.2"
                    strokeLinecap="round"
                    opacity="0.78"
                  />
                  <ellipse cx="110" cy={59.5 + lipWeight * 0.6} rx="1.6" ry="0.45" fill="#FFFFFF" opacity="0.62" />
                </>
              );
            })()}
            </g>

            {(facialHairStr.includes('Imperial') || facialHairStr.includes('Walrus') || (facialHairStr.includes('Clean-Shaven') && mf.includes('Mustache'))) && (
              <path
                d="M 110,54.2 Q 103.5,52.2 98.5,55.5 Q 96,57.8 94.5,55.5 Q 98,59.5 103.5,57.5 Q 108,56.5 110,57 Q 112,56.5 116.5,57.5 Q 122,59.5 125.5,55.5 Q 124,57.8 121.5,55.5 Q 116.5,52.2 110,54.2 Z"
                fill={`url(#facial-hair-grad-${uid})`}
                stroke={facialHairEdge}
                strokeWidth="0.9"
                strokeLinejoin="round"
              />
            )}
            {(facialHairStr.includes('Handlebar') || facialHairStr.includes('Van Dyke')) && (
              <path
                d="M 110,54.2 Q 104.5,52.8 101,55 Q 98.5,56.5 97.5,53.2 M 110,54.2 Q 115.5,52.8 119,55 Q 121.5,56.5 122.5,53.2"
                fill="none"
                stroke={facialHairHex}
                strokeWidth="2.2"
                strokeLinecap="round"
              />
            )}
            {facialHairStr.includes('Chevron') && (
              <polygon points="103.5,55.2 110,53.4 116.5,55.2 115.5,57 104.5,57" fill={facialHairHex} stroke={facialHairEdge} strokeWidth="0.85" strokeLinejoin="round" />
            )}
            {facialHairStr.includes('Pencil') && (
              <path d="M 103.5,54.8 Q 110,53.4 116.5,54.8" fill="none" stroke={facialHairHex} strokeWidth="1.35" strokeLinecap="round" />
            )}
          </g>
          </g>

          {/* ================= 9. FRONT HAIR SILHOUETTES (MY PARTY WORLD GLOSSY HALO + METRIC LENGTH AWARE) ================= */}
          {(() => {
            const fL = 110 - headTempleX - 1.8;
            const fR = 110 + headTempleX + 1.8;
            const fTop = headTopY - 1.6;
            const crownY = fTop + 9.2;
            const bangBaseY = 31.8;
            return (
              <>
          <g transform={partyHeadTransform}>
          <g id="front-hair">
            {isHijab || isTurban ? (
              <path
                d={`M ${fL},47 Q ${fL},${fTop} 110,${fTop} Q ${fR},${fTop} ${fR},47 Q ${fR},${crownY + 9} 110,${crownY + 7} Q ${fL},${crownY + 9} ${fL},47 Z`}
                fill={`url(#hair-grad-${uid})`}
                stroke={hairEdge}
                strokeWidth="1.05"
                strokeLinejoin="round"
              />
            ) : isShavedZeroCm ? (
              <path d={`M 99,${crownY + 1.5} Q 104.5,${fTop + 6.5} 110,${fTop + 8.5}`} fill="none" stroke="#FFFFFF" strokeWidth="1.75" strokeLinecap="round" opacity="0.62" />
            ) : isMohawk ? (
              <polygon
                points={`105.5,${bangBaseY - 1} ${103.0 - hairTopScale * 1.4},${Math.max(-14, fTop + 4 - hairTopScale * 17)} 110,${Math.max(-18, fTop + 1 - hairTopScale * 19)} ${117.0 + hairTopScale * 1.4},${Math.max(-14, fTop + 4 - hairTopScale * 17)} 114.5,${bangBaseY - 1}`}
                fill={`url(#hair-grad-${uid})`}
                stroke={hairEdge}
                strokeWidth="1.05"
                strokeLinejoin="round"
              />
            ) : isCornrows ? (
              <>
                <path d={`M ${fL},36 Q ${fL},${fTop} 110,${fTop} Q ${fR},${fTop} ${fR},36 Q 110,${crownY + 4} ${fL},36 Z`} fill={`url(#hair-grad-${uid})`} stroke={hairEdge} strokeWidth="1.05" />
                {[98.5, 104.2, 110, 115.8, 121.5].map((cx) => (
                  <line key={cx} x1={cx} y1={fTop + 1.5} x2={cx} y2={bangBaseY - 0.5} stroke={hairEdge} strokeWidth="1.0" strokeLinecap="round" />
                ))}
              </>
            ) : isLowFade ? (
              <>
                <path d={`M ${fL},36.5 Q ${fL},${Math.max(4, fTop + 2.2 - hairTopScale * 4.5)} 110,${Math.max(4, fTop + 2.2 - hairTopScale * 4.5)} Q ${fR},${Math.max(4, fTop + 2.2 - hairTopScale * 4.5)} ${fR},36.5 Q 119,${crownY + 4.5} 110,${crownY + 6.5} Q 101,${crownY + 4.5} ${fL},36.5 Z`} fill={`url(#hair-grad-${uid})`} stroke={hairEdge} strokeWidth="1.05" />
                <path d={`M 97.5,${crownY} Q 110,${crownY - 3.6} 122.5,${crownY}`} fill="none" stroke={hairHighlight} strokeWidth="2.3" strokeLinecap="round" opacity="0.86" />
              </>
            ) : isHighTop ? (
              <>
                <path
                  d={`M ${fL + 1},33.5 L ${fL + 1},${Math.max(-8, fTop + 5 - hairTopScale * 13)} L ${fR - 1},${Math.max(-8, fTop + 5 - hairTopScale * 13)} L ${fR - 1},33.5 Q 110,${crownY + 5} ${fL + 1},33.5 Z`}
                  fill={`url(#hair-grad-${uid})`}
                  stroke={hairEdge}
                  strokeWidth="1.05"
                  strokeLinejoin="round"
                />
                <line x1={fL + 4} y1={Math.max(-4, fTop + 8.5 - hairTopScale * 11)} x2={fR - 4} y2={Math.max(-4, fTop + 8.5 - hairTopScale * 11)} stroke={hairHighlight} strokeWidth="2.2" strokeLinecap="round" opacity="0.86" />
              </>
            ) : isBantu ? (
              <>
                <circle cx={fL + 4.8} cy={fTop + 3.8} r={4.5 * clamp(hairTopScale, 0.7, 1.35)} fill={`url(#hair-grad-${uid})`} stroke={hairEdge} strokeWidth="1.0" />
                <circle cx="110" cy={fTop + 0.2} r={4.9 * clamp(hairTopScale, 0.7, 1.35)} fill={`url(#hair-grad-${uid})`} stroke={hairEdge} strokeWidth="1.0" />
                <circle cx={fR - 4.8} cy={fTop + 3.8} r={4.5 * clamp(hairTopScale, 0.7, 1.35)} fill={`url(#hair-grad-${uid})`} stroke={hairEdge} strokeWidth="1.0" />
                <path d={`M ${fL + 1},34.5 Q 110,${crownY + 2} ${fR - 1},34.5`} fill="none" stroke={hairEdge} strokeWidth="1.05" />
              </>
            ) : isHybridPompTail ? (
              <>
                <path
                  d={`M ${fL},37 C ${fL - 4.5},${crownY + 2} ${fL - 1},${Math.max(-10, fTop + 3 - hairTopScale * 11)} 106,${Math.max(-12, fTop + 1 - hairTopScale * 9.5)} C 120,${Math.max(-12, fTop + 0.5 - hairTopScale * 9.5)} ${fR + 3.5},${Math.max(-4, fTop + 4 - hairTopScale * 6.5)} ${fR + 1},29.5 C ${fR},34 ${fR - 2},37 ${fR - 3.5},33.5 C 119,${crownY + 2.5} 111,${bangBaseY - 0.5} 110,${bangBaseY - 0.5} C 108,${bangBaseY - 0.5} 100,${crownY + 2} ${fL + 1},34.5 Z`}
                  fill={`url(#hair-grad-${uid})`}
                  stroke={hairEdge}
                  strokeWidth="1.05"
                  strokeLinejoin="round"
                />
                <path d={`M 96.5,${Math.max(-2, crownY - 2.5 - hairTopScale * 6)} Q 111,${Math.max(-6, crownY - 6.8 - hairTopScale * 6)} 124,${Math.max(0, crownY - 1.2 - hairTopScale * 5)}`} fill="none" stroke={hairHighlight} strokeWidth="2.4" strokeLinecap="round" opacity="0.88" />
              </>
            ) : isPompadour ? (
              <>
                <path
                  d={`M ${fL + 1},35.5 L ${fL - 2.8},${Math.max(-6, fTop + 6 - hairTopScale * 8)} Q 99,${Math.max(-14, fTop - 1 - hairTopScale * 11)} 120,${Math.max(-12, fTop + 1 - hairTopScale * 11)} Q ${fR + 4.5},${Math.max(-8, fTop + 3 - hairTopScale * 9)} ${fR + 1.8},25.5 L ${fR - 1},35.5 Q 119,${crownY + 4} 110,${crownY + 6} Q 101,${crownY + 4} ${fL + 1},35.5 Z`}
                  fill={`url(#hair-grad-${uid})`}
                  stroke={hairEdge}
                  strokeWidth="1.05"
                  strokeLinejoin="round"
                />
                <path d={`M 95,${Math.max(-4, crownY - 2.5 - hairTopScale * 7)} Q 110,${Math.max(-8, crownY - 7.5 - hairTopScale * 7)} 125,${Math.max(-2, crownY - 2.5 - hairTopScale * 6)}`} fill="none" stroke={hairHighlight} strokeWidth="2.6" strokeLinecap="round" opacity="0.88" />
              </>
            ) : isTwoBlock ? (
              <>
                <path
                  d={`M ${fL},39 Q ${fL},${fTop} 110,${fTop} Q ${fR},${fTop} ${fR},39 L 121.5,31.5 L 114,36.2 L 110,27.5 L 105,36.2 L 98.5,31.5 Z`}
                  fill={`url(#hair-grad-${uid})`}
                  stroke={hairEdge}
                  strokeWidth="1.05"
                  strokeLinejoin="round"
                />
                <path d={`M 97.5,${crownY + 1.2} Q 110,${crownY - 3.2} 122.5,${crownY + 1.2}`} fill="none" stroke={hairHighlight} strokeWidth="2.4" strokeLinecap="round" opacity="0.88" />
                <path d={`M 101.5,${crownY - 0.8} Q 110,${crownY - 4.0} 118.5,${crownY - 0.8}`} fill="none" stroke="#FFFFFF" strokeWidth="1.15" strokeLinecap="round" opacity="0.52" />
              </>
            ) : isSpikes ? (
              <>
                <path
                  d={`M ${fL},37.5 L ${fL - 4.5},${Math.max(2, crownY - 1 - hairTopScale * 6)} L 97,${crownY - 2} L 102,${Math.max(-10, fTop + 2 - hairTopScale * 10)} L 110.5,${fTop + 2} L 119.5,${Math.max(-10, fTop + 2 - hairTopScale * 10)} L 123,${crownY - 2} L ${fR + 4.5},${Math.max(0, crownY - 3 - hairTopScale * 6)} L ${fR},37.5 Q 120,${crownY + 4} 110,${crownY + 6.8} Q 100,${crownY + 4} ${fL},37.5 Z`}
                  fill={`url(#hair-grad-${uid})`}
                  stroke={hairEdge}
                  strokeWidth="1.05"
                  strokeLinejoin="round"
                />
                <path d={`M 101,${fTop + 2.5} L 108,${crownY - 1}`} stroke={hairHighlight} strokeWidth="2.1" strokeLinecap="round" opacity="0.88" />
              </>
            ) : isSharpCrop ? (
              <>
                <path
                  d={`M ${fL},40.5 Q ${fL - 0.6},${fTop} 110,${fTop} Q ${fR + 0.6},${fTop} ${fR},40.5 L ${fR + 3.2},45 L ${fR - 2.5},42.8 Q 124,${bangBaseY - 2} 115,${bangBaseY - 2} L 110,35.5 L 105,${bangBaseY - 2} Q 96,${bangBaseY - 2} ${fL + 2.5},42.8 L ${fL - 3.2},45 Z`}
                  fill={`url(#hair-grad-${uid})`}
                  stroke={hairEdge}
                  strokeWidth="1.05"
                  strokeLinejoin="round"
                />
                <path d={`M 97.5,${crownY + 0.8} Q 110,${crownY - 3.2} 122.5,${crownY + 0.8}`} fill="none" stroke={hairHighlight} strokeWidth="2.3" strokeLinecap="round" opacity="0.86" />
              </>
            ) : isTopknot ? (
              <>
                <path
                  d={`M ${fL + 0.4},35.5 Q ${fL + 2},${fTop + 0.5} 110,${fTop + 0.5} Q ${fR - 2},${fTop + 0.5} ${fR - 0.4},35.5 Q 120,${crownY + 3.5} 110,${crownY + 3.5} Q 100,${crownY + 3.5} ${fL + 0.4},35.5 Z`}
                  fill={`url(#hair-grad-${uid})`}
                  stroke={hairEdge}
                  strokeWidth="1.05"
                />
                <path d={`M 105,${fTop + 1.5} L 103,${Math.max(-10, fTop - 3 - hairTopScale * 6)} Q 110,${Math.max(-14, fTop - 7 - hairTopScale * 6)} 117,${Math.max(-10, fTop - 3 - hairTopScale * 6)} L 115,${fTop + 1.5} Z`} fill={`url(#hair-grad-${uid})`} stroke={hairEdge} strokeWidth="1.0" />
                <rect x="104.2" y={fTop - 1.5} width="11.6" height="3.2" rx="1.2" fill={accentHex} stroke={inkCol} strokeWidth="0.95" />
              </>
            ) : isSleekBangs ? (
              <>
                <path
                  d={`M ${fL},42.5 Q ${fL},${fTop} 110,${fTop} Q ${fR},${fTop} ${fR},42.5 L ${fR - 2.8},${bangBaseY} L ${fL + 2.8},${bangBaseY} Z`}
                  fill={`url(#hair-grad-${uid})`}
                  stroke={hairEdge}
                  strokeWidth="1.05"
                  strokeLinejoin="round"
                />
                <path d={`M 97.5,${crownY + 1.2} Q 110,${crownY - 3.0} 122.5,${crownY + 1.2}`} fill="none" stroke={hairHighlight} strokeWidth="2.4" strokeLinecap="round" opacity="0.88" />
                <path d={`M 101.5,${crownY - 0.8} Q 110,${crownY - 3.8} 118.5,${crownY - 0.8}`} fill="none" stroke="#FFFFFF" strokeWidth="1.15" strokeLinecap="round" opacity="0.52" />
              </>
            ) : isBald ? (
              <>
                <path
                  d={`M ${fL + 0.4},34.5 Q ${fL + 2},${fTop + 2 - Math.min(4, hairLenCm * 0.45)} 110,${fTop + 2 - Math.min(4, hairLenCm * 0.45)} Q ${fR - 2},${fTop + 2 - Math.min(4, hairLenCm * 0.45)} ${fR - 0.4},34.5 Q 110,${crownY + 3} ${fL + 0.4},34.5 Z`}
                  fill={`url(#hair-grad-${uid})`}
                  stroke={hairEdge}
                  strokeWidth="1.0"
                  opacity={hairLenCm >= 2 ? 0.95 : 0.45}
                />
                {hs.includes('Ed') && (
                  <path d={`M 110,${fTop + 2.5} Q 113,${fTop - 5} 116.5,${fTop - 2.2}`} fill="none" stroke={hairEdge} strokeWidth="1.35" strokeLinecap="round" />
                )}
              </>
            ) : isAfro || isVoluminousCurls ? (
              <path d={`M 91.5,${crownY + 5} Q 110,${crownY - 3.5} 128.5,${crownY + 5}`} fill="none" stroke={hairHighlight} strokeWidth="2.4" strokeLinecap="round" opacity="0.86" />
            ) : (
              <>
                <path
                  d={`M ${fL},41.2 C ${fL},${fTop} ${fR},${fTop} ${fR},41.2 C ${fR - 4.5},${crownY + 6.5} 115,${crownY + 5.2} 110,${bangBaseY + 1.8} C 105,${crownY + 5.2} ${fL + 4.5},${crownY + 6.5} ${fL},41.2 Z`}
                  fill={`url(#hair-grad-${uid})`}
                  stroke={hairEdge}
                  strokeWidth="1.05"
                  strokeLinejoin="round"
                />
                <path d={`M 97.0,${crownY + 1.0} Q 110,${crownY - 3.6} 123.0,${crownY + 1.0}`} fill="none" stroke={hairHighlight} strokeWidth="2.9" strokeLinecap="round" opacity="0.92" />
                <path d={`M 101.0,${crownY - 0.9} Q 110,${crownY - 4.3} 119.0,${crownY - 0.9}`} fill="none" stroke="#FFFFFF" strokeWidth="1.5" strokeLinecap="round" opacity="0.68" />
              </>
            )}
          </g>

          {/* ================= 10. EYEWEAR (DYNAMICALLY FITTED TO EYE SIZE & SPACING) ================= */}
          {ew !== 'None' && (() => {
            const lensHalfW = Math.max(7.2, eyeRx + 1.3);
            const lensHalfH = Math.max(4.6, eyeRy + 1.3);
            const bridgeL = leftEyeX + lensHalfW - 0.8;
            const bridgeR = rightEyeX - lensHalfW + 0.8;
            return (
            <g id="eyewear">
              {ew.includes('Johnny') || ew.includes('Sunglasses') || ew.includes('Matrix') ? (
                <>
                  <polygon points={`${leftEyeX - lensHalfW - 0.6},${44 - lensHalfH} ${leftEyeX + lensHalfW - 0.4},${44 - lensHalfH} ${leftEyeX + lensHalfW - 1.6},${44 + lensHalfH} ${leftEyeX - lensHalfW + 0.8},${44 + lensHalfH}`} fill={eyewearHex} stroke={inkCol} strokeWidth="1.2" strokeLinejoin="round" />
                  <polygon points={`${rightEyeX - lensHalfW + 0.4},${44 - lensHalfH} ${rightEyeX + lensHalfW + 0.6},${44 - lensHalfH} ${rightEyeX + lensHalfW - 0.8},${44 + lensHalfH} ${rightEyeX - lensHalfW + 1.6},${44 + lensHalfH}`} fill={eyewearHex} stroke={inkCol} strokeWidth="1.2" strokeLinejoin="round" />
                  <line x1={bridgeL} y1={44 - lensHalfH * 0.45} x2={bridgeR} y2={44 - lensHalfH * 0.45} stroke={inkCol} strokeWidth="1.4" />
                  <line x1={leftEyeX - lensHalfW * 0.58} y1={44 + lensHalfH * 0.55} x2={leftEyeX + lensHalfW * 0.12} y2={44 - lensHalfH * 0.55} stroke="#FFFFFF" strokeWidth="1.35" strokeLinecap="round" opacity="0.85" />
                  <line x1={rightEyeX - lensHalfW * 0.12} y1={44 + lensHalfH * 0.55} x2={rightEyeX + lensHalfW * 0.58} y2={44 - lensHalfH * 0.55} stroke="#FFFFFF" strokeWidth="1.35" strokeLinecap="round" opacity="0.85" />
                </>
              ) : ew.includes('Dexter') || ew.includes('Glasses') ? (
                <>
                  <rect x={leftEyeX - lensHalfW} y={44 - lensHalfH - 0.8} width={lensHalfW * 2 - 0.4} height={lensHalfH * 2 + 1.2} rx="3.8" fill="#FFFFFF" fillOpacity="0.22" stroke={eyewearHex === '#111111' ? inkCol : eyewearHex} strokeWidth="1.5" />
                  <rect x={rightEyeX - lensHalfW + 0.4} y={44 - lensHalfH - 0.8} width={lensHalfW * 2 - 0.4} height={lensHalfH * 2 + 1.2} rx="3.8" fill="#FFFFFF" fillOpacity="0.22" stroke={eyewearHex === '#111111' ? inkCol : eyewearHex} strokeWidth="1.5" />
                  <line x1={bridgeL + 0.4} y1="43.2" x2={bridgeR - 0.4} y2="43.2" stroke={inkCol} strokeWidth="1.4" />
                  <line x1={leftEyeX - lensHalfW * 0.62} y1={44 - lensHalfH * 0.6} x2={leftEyeX - lensHalfW * 0.2} y2={44 - lensHalfH * 0.6} stroke="#FFFFFF" strokeWidth="1.1" strokeLinecap="round" opacity="0.72" />
                  <line x1={rightEyeX + lensHalfW * 0.2} y1={44 - lensHalfH * 0.6} x2={rightEyeX + lensHalfW * 0.62} y2={44 - lensHalfH * 0.6} stroke="#FFFFFF" strokeWidth="1.1" strokeLinecap="round" opacity="0.72" />
                </>
              ) : ew.includes('LED Visor') || ew.includes('Flying Visor') || ew.includes('Goggles') ? (
                <>
                  <rect x={leftEyeX - lensHalfW - 1.0} y={44 - lensHalfH} width={rightEyeX - leftEyeX + (lensHalfW + 1.0) * 2} height={lensHalfH * 2} rx="4.6" fill={ew.includes('LED') ? eyewearHex : '#00B8FF'} fillOpacity="0.78" stroke={inkCol} strokeWidth="1.2" />
                  <line x1={leftEyeX - lensHalfW * 0.65} y1={44 - lensHalfH * 0.4} x2={rightEyeX + lensHalfW * 0.65} y2={44 - lensHalfH * 0.4} stroke="#FFFFFF" strokeWidth="1.35" strokeLinecap="round" opacity="0.8" />
                </>
              ) : ew.includes('Monocle') ? (
                <>
                  <circle cx={rightEyeX} cy="44.2" r={Math.max(6.8, eyeRx + 0.5)} fill="#FFD400" fillOpacity="0.22" stroke="#FFD400" strokeWidth="1.4" />
                  <line x1={rightEyeX + Math.max(6.8, eyeRx + 0.5)} y1="47.2" x2={rightEyeX + Math.max(7.8, eyeRx + 1.5)} y2="60.5" stroke="#FFD400" strokeWidth="1.15" />
                </>
              ) : (
                <>
                  <path d={`M ${leftEyeX - lensHalfW},${44 - lensHalfH} Q ${leftEyeX},${44 - lensHalfH - 1.4} ${leftEyeX + lensHalfW - 0.6},${44 - lensHalfH + 1.1} Q ${leftEyeX + lensHalfW - 1.2},${44 + lensHalfH} ${leftEyeX},${44 + lensHalfH} Q ${leftEyeX - lensHalfW + 0.8},${44 + lensHalfH} ${leftEyeX - lensHalfW},${44 - lensHalfH} Z`} fill={eyewearHex} fillOpacity="0.82" stroke={inkCol} strokeWidth="1.15" />
                  <path d={`M ${rightEyeX + lensHalfW},${44 - lensHalfH} Q ${rightEyeX},${44 - lensHalfH - 1.4} ${rightEyeX - lensHalfW + 0.6},${44 - lensHalfH + 1.1} Q ${rightEyeX - lensHalfW + 1.2},${44 + lensHalfH} ${rightEyeX},${44 + lensHalfH} Q ${rightEyeX + lensHalfW - 0.8},${44 + lensHalfH} ${rightEyeX + lensHalfW},${44 - lensHalfH} Z`} fill={eyewearHex} fillOpacity="0.82" stroke={inkCol} strokeWidth="1.15" />
                  <line x1={bridgeL} y1={44 - lensHalfH * 0.45} x2={bridgeR} y2={44 - lensHalfH * 0.45} stroke={inkCol} strokeWidth="1.3" />
                </>
              )}
            </g>
            );
          })()}

          {/* ================= 11. HEADWEAR (SCALED PROPORTIONALLY TO HEAD WIDTH) ================= */}
          {hw !== 'None' && (() => {
            const hatHalfW = headTempleX * 0.56;
            const bowHalfW = headTempleX * 0.64;
            return (
            <g id="headwear" filter={`url(#zepeto-drop-${uid})`}>
              {hw.includes('Bow') ? (
                <>
                  <path
                    d={`M 110,${headTopY} L ${110 - bowHalfW},${headTopY - 9} L ${110 - bowHalfW * 0.7},${headTopY + 2} L ${110 - bowHalfW},${headTopY + 8} L 110,${headTopY + 2} L ${110 + bowHalfW},${headTopY + 8} L ${110 + bowHalfW * 0.7},${headTopY + 2} L ${110 + bowHalfW},${headTopY - 9} Z`}
                    fill={headwearHex}
                    stroke={adjustHex(headwearHex, -32)}
                    strokeWidth="1.15"
                    strokeLinejoin="round"
                  />
                  <circle cx="110" cy={headTopY + 1} r="2.8" fill={adjustHex(headwearHex, -22)} stroke={adjustHex(headwearHex, -35)} strokeWidth="1.0" />
                </>
              ) : hw.includes('Helmet') ? (
                <>
                  <path
                    d={`M ${fL - 1.5},35 Q ${fL - 1.5},${fTop - 4} 110,${fTop - 4} Q ${fR + 1.5},${fTop - 4} ${fR + 1.5},35 L ${fR + 4},37 L ${fL - 4},37 Z`}
                    fill={headwearHex === '#FF1E8A' ? '#2E7D32' : headwearHex}
                    stroke={inkCol}
                    strokeWidth="1.2"
                    strokeLinejoin="round"
                  />
                  <path d={`M ${110 - hatHalfW},${fTop + 1} Q 110,${fTop - 2} ${110 + hatHalfW},${fTop + 2}`} fill="none" stroke="#FFFFFF" strokeWidth="1.3" strokeLinecap="round" opacity="0.52" />
                </>
              ) : hw.includes('Crown') || hw.includes('Tiara') ? (
                <polygon
                  points={`${110 - hatHalfW},${headTopY + 4.5} ${110 - hatHalfW - 2},${headTopY - 5.5} ${110 - hatHalfW * 0.52},${headTopY} 110,${headTopY - 8.5} ${110 + hatHalfW * 0.52},${headTopY} ${110 + hatHalfW + 2},${headTopY - 5.5} ${110 + hatHalfW},${headTopY + 4.5}`}
                  fill={headwearHex === '#FF1E8A' ? '#FFD400' : headwearHex}
                  stroke={inkCol}
                  strokeWidth="1.1"
                  strokeLinejoin="round"
                />
              ) : hw.includes('Straw Hat') ? (
                <>
                  <ellipse cx="110" cy={headTopY + 5} rx={headTempleX + 9} ry="5.0" fill="#F4D03F" stroke="#9A7D0A" strokeWidth="1.1" />
                  <path d={`M ${110 - hatHalfW - 2.5},${headTopY + 4} L ${110 - hatHalfW + 2.2},${headTopY - 6.5} L ${110 + hatHalfW - 2.2},${headTopY - 6.5} L ${110 + hatHalfW + 2.5},${headTopY + 4} Z`} fill="#F4D03F" stroke="#9A7D0A" strokeWidth="1.1" />
                </>
              ) : hw.includes('Headset') ? (
                <>
                  <path d={`M ${fL},43 C ${fL},${fTop - 1} ${fR},${fTop - 1} ${fR},43`} fill="none" stroke="#2D2640" strokeWidth="2.4" />
                  <rect x={fL - 2.8} y="38.5" width="5.2" height="11" rx="2.4" fill={headwearHex} stroke={inkCol} strokeWidth="1.05" />
                  <rect x={fR - 2.4} y="38.5" width="5.2" height="11" rx="2.4" fill={headwearHex} stroke={inkCol} strokeWidth="1.05" />
                  <path d={`M ${fL},49 Q 98,55.5 105,54.8`} fill="none" stroke={inkCol} strokeWidth="1.4" strokeLinecap="round" />
                </>
              ) : hw.includes('Apprentice') ? (
                <path
                  d={`M ${fL + 1},${headTopY + 6.5} Q ${fL + 1},${fTop - 6} 110,${fTop - 6} Q ${fR - 1},${fTop - 6} ${fR - 1},${headTopY + 6.5} L ${fR + 1.5},${headTopY + 9.5} L ${fL - 1.5},${headTopY + 9.5} Z`}
                  fill={headwearHex === '#FF1E8A' ? '#7B1FA2' : headwearHex}
                  stroke={inkCol}
                  strokeWidth="1.15"
                />
              ) : (
                <>
                  <ellipse cx="110" cy={headTopY + 6} rx={headTempleX + 6} ry="4.5" fill={headwearHex === '#FF1E8A' ? '#5D4037' : headwearHex} stroke={inkCol} strokeWidth="1.1" />
                  <path d={`M ${110 - hatHalfW - 0.5},${headTopY + 6} L ${110 - hatHalfW + 3.0},${headTopY - 5.5} L ${110 + hatHalfW - 3.0},${headTopY - 5.5} L ${110 + hatHalfW + 0.5},${headTopY + 6} Z`} fill={headwearHex === '#FF1E8A' ? '#5D4037' : headwearHex} stroke={inkCol} strokeWidth="1.1" />
                  <rect x={110 - hatHalfW + 1.0} y={headTopY + 2} width={(hatHalfW - 1.0) * 2} height="3.2" rx="1" fill={inkCol} />
                </>
              )}
            </g>
            );
          })()}

          </g>

          {/* ================= 12. SIGNATURE PROPS IN HAND (ANCHORED AT EXACT RIGHT HAND GRIP) ================= */}
          {activeFraming === 'full' && pr !== 'None' && (
            <g transform={partyBodyTransform}>
            <g
              id="signature-prop"
              transform={`translate(${clamp(rGripX - 14, 130, 188).toFixed(1)}, ${(rGripY - 22).toFixed(1)})`}
            >
              {pr.includes('Chemical X') || pr.includes('Beaker') ? (
                <>
                  <path d="M 10,2 L 18,2 L 18,12 L 26,28 Q 27,32 22,32 L 6,32 Q 1,32 2,28 L 10,12 Z" fill="#E0F7FA" stroke={inkCol} strokeWidth="1.35" strokeLinejoin="round" />
                  <path d="M 4,23 L 24,23 L 26,29 L 2,29 Z" fill={hasCustomPropColor ? propHex : pr.includes('Chemical') ? '#2EE652' : '#FFD400'} />
                  <circle cx="13" cy="18" r="2.2" fill={pr.includes('Chemical') ? '#FF1E8A' : '#FFFFFF'} stroke={inkCol} strokeWidth="0.9" />
                  <line x1="12" y1="5" x2="8" y2="20" stroke="#FFFFFF" strokeWidth="1.2" strokeLinecap="round" opacity="0.7" />
                </>
              ) : pr.includes('Microphone') ? (
                <>
                  <rect x="11" y="14" width="6" height="22" rx="2.5" fill="#272235" stroke={inkCol} strokeWidth="1.2" />
                  <circle cx="14" cy="10" r="8" fill={hasCustomPropColor ? propHex : '#FFD400'} stroke={inkCol} strokeWidth="1.25" />
                  <line x1="8" y1="10" x2="20" y2="10" stroke={inkCol} strokeWidth="1.1" />
                </>
              ) : pr.includes('Katana') || pr.includes('Scythe') ? (
                <>
                  <line x1="6" y1="36" x2="28" y2="-10" stroke="#CBD5E1" strokeWidth="4.2" strokeLinecap="round" />
                  <line x1="6" y1="36" x2="28" y2="-10" stroke={inkCol} strokeWidth="1.0" strokeLinecap="round" />
                  <rect x="7" y="24" width="11" height="4" rx="1" transform="rotate(-64 12 26)" fill={hasCustomPropColor ? propHex : '#FFD400'} stroke={inkCol} strokeWidth="1.1" />
                </>
              ) : pr.includes('Jawbreaker') ? (
                <>
                  <circle cx="15" cy="20" r="12" fill={hasCustomPropColor ? propHex : '#FFF8E1'} stroke={inkCol} strokeWidth="1.35" />
                  <circle cx="11" cy="16" r="2.2" fill="#FF1E8A" />
                  <circle cx="19" cy="19" r="2" fill="#00B8FF" />
                  <circle cx="14" cy="25" r="2.2" fill="#2EE652" />
                  <ellipse cx="11" cy="13" rx="3" ry="1.4" transform="rotate(-30 11 13)" fill="#FFFFFF" opacity="0.75" />
                </>
              ) : pr.includes('Clapperboard') ? (
                <>
                  <rect x="2" y="10" width="26" height="20" rx="2" fill={hasCustomPropColor ? propHex : '#1F1A2E'} stroke={inkCol} strokeWidth="1.25" />
                  <polygon points="2,10 28,10 28,4 2,4" fill="#FFFFFF" stroke={inkCol} strokeWidth="1.25" />
                  <line x1="9" y1="4" x2="13" y2="10" stroke={inkCol} strokeWidth="1.3" />
                  <line x1="18" y1="4" x2="22" y2="10" stroke={inkCol} strokeWidth="1.3" />
                </>
              ) : pr.includes('Trophy') ? (
                <>
                  <path d="M 6,6 L 24,6 L 21,20 L 9,20 Z" fill={hasCustomPropColor ? propHex : '#00B8FF'} stroke={inkCol} strokeWidth="1.25" />
                  <rect x="12" y="20" width="6" height="8" fill="#FFD400" stroke={inkCol} strokeWidth="1.15" />
                  <rect x="7" y="28" width="16" height="5" rx="1.5" fill="#1F1A2E" stroke={inkCol} strokeWidth="1.15" />
                </>
              ) : pr.includes('Spatula') ? (
                <>
                  <rect x="13" y="16" width="4" height="18" rx="1.5" fill={hasCustomPropColor ? propHex : '#272235'} stroke={inkCol} strokeWidth="1.1" />
                  <rect x="6" y="2" width="18" height="14" rx="2.5" fill="#CBD5E1" stroke={inkCol} strokeWidth="1.25" />
                  <line x1="11" y1="5" x2="11" y2="13" stroke={inkCol} strokeWidth="1.1" />
                  <line x1="15" y1="5" x2="15" y2="13" stroke={inkCol} strokeWidth="1.1" />
                  <line x1="19" y1="5" x2="19" y2="13" stroke={inkCol} strokeWidth="1.1" />
                </>
              ) : pr.includes('Omnitrix') ? (
                <>
                  <rect x="9" y="4" width="12" height="28" rx="4" fill="#272235" stroke={inkCol} strokeWidth="1.25" />
                  <circle cx="15" cy="18" r="7" fill={hasCustomPropColor ? propHex : '#2EE652'} stroke={inkCol} strokeWidth="1.25" />
                  <polygon points="10,13 20,13 15,18 20,23 10,23 15,18" fill={inkCol} />
                </>
              ) : pr.includes('Blaster') ? (
                <>
                  <rect x="4" y="10" width="22" height="10" rx="3.5" fill={hasCustomPropColor ? propHex : '#00B8FF'} stroke={inkCol} strokeWidth="1.25" />
                  <rect x="6" y="20" width="6" height="10" rx="2" fill="#FFD400" stroke={inkCol} strokeWidth="1.15" />
                  <circle cx="26" cy="15" r="4" fill="#FF1E8A" stroke={inkCol} strokeWidth="1.15" />
                </>
              ) : (
                <>
                  <rect x="2" y="6" width="26" height="26" rx="6" fill={hasCustomPropColor ? propHex : '#FFD400'} stroke={inkCol} strokeWidth="1.3" />
                  <polygon points="15,10 17,16 23,16 18,20 20,26 15,22 10,26 12,20 7,16 13,16" fill="#FF1E8A" stroke={inkCol} strokeWidth="1.0" />
                </>
              )}
            </g>
            </g>
          )}
              </>
            );
          })()}
        </g>
      </svg>

      {activeFraming === 'full' && size !== 'xs' && size !== 'sm' && (
        <div
          className="absolute bottom-2.5 right-2.5 rounded-md border border-[#0D0D12]/25 px-2 py-0.5 text-[9px] font-mono font-bold uppercase tracking-wider z-20 shadow-xs"
          style={{
            backgroundColor: '#00E038',
            color: getContrastInk('#00E038'),
          }}
        >
          {outfit.badge || 'HYBRID STAR'}
        </div>
      )}
    </div>
  );
};
