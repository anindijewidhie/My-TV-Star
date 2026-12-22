import React, { useState, useEffect, useRef } from 'react';
import { StarProfile } from '../types';
import { AvatarVisual } from './AvatarVisual';
import { ColorPickerControl } from './ColorPickerControl';
import { RacialMixerControl } from './RacialMixerControl';
import { MetricSizingControl } from './MetricSizingControl';
import { SkintoneChartControl } from './SkintoneChartControl';
import { TvLogo } from './TvLogo';
import { FourColorBar } from './FourColorBar';
import {
  GENDERS,
  BODY_SHAPES,
  BODY_SIZES,
  BODY_TYPES,
  PROPRIETARY_AVATAR_STYLE,
  FACE_SHAPES,
  HAIR_STYLES,
  HAIR_LENGTH_PRESETS_CM,
  HAIR_COLORS,
  EYE_SHAPES,
  EYELID_TYPES,
  EYE_COLORS,
  NOSE_SHAPES,
  MOUTH_SHAPES,
  EXPRESSIONS,
  FACIAL_HAIR_STYLES,
  MAKEUP_TYPES,
  OUTFITS,
  OUTFIT_COLORS,
  EYEWEAR,
  HEADWEAR,
  PROPS,
  BADGES,
  BACKGROUND_STYLES,
  SHOW_GENRES,
  PERSONALITY_TRAITS,
  SIGNATURE_MOVES,
  VOICE_TONES,
  FANBASE_DEMOGRAPHICS,
  CONTRACT_PERKS,
} from '../data/characterOptions';
import {
  SKIN_UNDERTONES,
  SKINTONE_CHART_LEVELS,
  findNearestChartEntry,
  getSkintoneChartHex,
} from '../data/skintoneChart';
import {
  HAIR_COLOR_MAP,
  EYE_COLOR_MAP,
  OUTFIT_COLOR_MAP,
  UNIVERSAL_COLOR_SWATCHES,
  NATURAL_HAIR_SWATCHES,
  NATURAL_EYE_SWATCHES,
  LIP_BLUSH_SWATCHES,
  randomVibrantHex,
} from '../utils/colorUtils';
import { lookupPhenotype519, TOTAL_HUMAN_PHENOTYPES } from '../data/phenotypes519';
import {
  MIN_HAIR_LENGTH_CM,
  MAX_HAIR_LENGTH_CM,
  clampHairLengthCm,
  deriveMetricSizing,
  getDefaultHairLengthCm,
  parseHeightCm,
  resolveEffectiveEyelidType,
  resolveEffectiveHairLengthCm,
} from '../utils/metricSizing';
import {
  analyzePhotoForCharacter,
  generateStarWithAI,
  getStylistAdvice,
  getRandomStarFallback,
} from '../services/aiService';
import {
  Sparkles,
  Bot,
  Palette,
  Shirt,
  Sliders,
  FileText,
  RefreshCw,
  CheckCircle2,
  Wand2,
  Dices,
  Camera,
  Upload,
  ClipboardPaste,
  Link2,
  X,
  AlertCircle,
  Image as ImageIcon,
  Globe,
  Lock,
  LogIn,
} from 'lucide-react';

interface CustomizerProps {
  initialProfile: StarProfile;
  onSave: (updated: StarProfile, options?: { isPublic: boolean }) => void | Promise<void>;
  onCancel: () => void;
  isNewStar?: boolean;
  isRemix?: boolean;
  sourceCreatorName?: string;
  isPublicShare?: boolean;
  isSignedIn?: boolean;
  isSaving?: boolean;
  onSignInGoogle?: () => Promise<void>;
  themeStyle: any;
  parentalControlMode?: boolean;
}

export const CharacterCustomizer: React.FC<CustomizerProps> = ({
  initialProfile,
  onSave,
  onCancel,
  isNewStar = false,
  isRemix = false,
  sourceCreatorName,
  isPublicShare = true,
  isSignedIn = false,
  isSaving = false,
  onSignInGoogle,
  themeStyle,
  parentalControlMode = false,
}) => {
  const [profile, setProfile] = useState<StarProfile>(initialProfile);
  const [sharePublicly, setSharePublicly] = useState<boolean>(isPublicShare);
  const [activeTab, setActiveTab] = useState<
    'appearance' | 'wardrobe' | 'skills' | 'contract' | 'ai'
  >('appearance');
  const [previewFraming, setPreviewFraming] = useState<'full' | 'portrait'>('full');
  const [aiPrompt, setAiPrompt] = useState('');
  const [isGeneratingAi, setIsGeneratingAi] = useState(false);
  const [aiError, setAiError] = useState<string | null>(null);
  const [stylistAdvice, setStylistAdvice] = useState<string | null>(null);
  const [isLoadingAdvice, setIsLoadingAdvice] = useState(false);
  const [customPerkInput, setCustomPerkInput] = useState('');

  // Photo upload / clipboard paste / online image URL scanner state
  const fileInputRef = useRef<HTMLInputElement | null>(null);
  const [photoDataUrl, setPhotoDataUrl] = useState<string | null>(null);
  const [imageUrlInput, setImageUrlInput] = useState('');
  const [applyIdentityFromPhoto, setApplyIdentityFromPhoto] = useState(isNewStar);
  const [isAnalyzingPhoto, setIsAnalyzingPhoto] = useState(false);
  const [photoError, setPhotoError] = useState<string | null>(null);
  const [photoAnalysisNote, setPhotoAnalysisNote] = useState<string | null>(null);
  const [isDraggingPhoto, setIsDraggingPhoto] = useState(false);

  const readAndResizeImageBlob = async (blob: Blob) => {
    setPhotoError(null);
    setPhotoAnalysisNote(null);
    if (!blob.type.startsWith('image/')) {
      setPhotoError('Please choose or paste an image file (PNG, JPG, WEBP, GIF).');
      return;
    }

    const rawDataUrl = await new Promise<string>((resolve, reject) => {
      const reader = new FileReader();
      reader.onload = () => resolve(String(reader.result || ''));
      reader.onerror = () => reject(new Error('Failed to read image file.'));
      reader.readAsDataURL(blob);
    });

    try {
      const img = await new Promise<HTMLImageElement>((resolve, reject) => {
        const el = new Image();
        el.onload = () => resolve(el);
        el.onerror = () => reject(new Error('Invalid image file.'));
        el.src = rawDataUrl;
      });

      const maxDim = 1024;
      const scale = Math.min(1, maxDim / Math.max(img.width || 1, img.height || 1));
      const targetW = Math.max(1, Math.round((img.width || 512) * scale));
      const targetH = Math.max(1, Math.round((img.height || 512) * scale));

      const canvas = document.createElement('canvas');
      canvas.width = targetW;
      canvas.height = targetH;
      const ctx = canvas.getContext('2d');
      if (ctx) {
        ctx.drawImage(img, 0, 0, targetW, targetH);
        const compressed = canvas.toDataURL('image/jpeg', 0.88);
        setPhotoDataUrl(compressed);
        setImageUrlInput('');
      } else {
        setPhotoDataUrl(rawDataUrl);
      }
    } catch {
      setPhotoError('Could not decode that image. Please try another PNG, JPG, or WEBP.');
    }
  };

  useEffect(() => {
    const handleGlobalPaste = async (e: ClipboardEvent) => {
      const items = Array.from(e.clipboardData?.items || []);
      const imgItem = items.find((item) => item.type.startsWith('image/'));
      if (imgItem) {
        const blob = imgItem.getAsFile();
        if (blob) {
          e.preventDefault();
          await readAndResizeImageBlob(blob);
          setActiveTab('appearance');
        }
      }
    };
    window.addEventListener('paste', handleGlobalPaste);
    return () => window.removeEventListener('paste', handleGlobalPaste);
  }, []);

  const handlePasteFromClipboardButton = async () => {
    setPhotoError(null);
    if (!navigator.clipboard || typeof navigator.clipboard.read !== 'function') {
      setPhotoError('Press Ctrl+V (Windows/Linux) or Cmd+V (Mac) anywhere here to paste a copied image, or paste its URL below.');
      return;
    }
    try {
      const items = await navigator.clipboard.read();
      for (const item of items) {
        const imageType = item.types.find((t) => t.startsWith('image/'));
        if (imageType) {
          const blob = await item.getType(imageType);
          await readAndResizeImageBlob(blob);
          return;
        }
      }
      const text = await navigator.clipboard.readText().catch(() => '');
      if (text.trim().startsWith('http://') || text.trim().startsWith('https://')) {
        setImageUrlInput(text.trim());
        setPhotoDataUrl(null);
        return;
      }
      setPhotoError('No image found in clipboard. Right-click an image online -> "Copy image" (or "Copy image address"), then click Paste again.');
    } catch {
      setPhotoError('Clipboard button blocked by browser — press Ctrl+V / Cmd+V directly or paste the image URL below.');
    }
  };

  const handleAnalyzePhoto = async () => {
    if (!photoDataUrl && !imageUrlInput.trim()) {
      setPhotoError('Upload an image file, paste a copied image, or enter an image URL first.');
      return;
    }
    setIsAnalyzingPhoto(true);
    setPhotoError(null);
    setPhotoAnalysisNote(null);

    try {
      const result = await analyzePhotoForCharacter(
        photoDataUrl
          ? { imageDataUrl: photoDataUrl }
          : { imageUrl: imageUrlInput.trim() }
      );

      setProfile((prev) => ({
        ...prev,
        name:
          applyIdentityFromPhoto && result.suggestedName
            ? result.suggestedName
            : prev.name,
        stageTitle:
          applyIdentityFromPhoto && result.suggestedStageTitle
            ? result.suggestedStageTitle
            : prev.stageTitle,
        bio:
          applyIdentityFromPhoto && result.suggestedBio
            ? result.suggestedBio
            : prev.bio,
        appearance: {
          ...prev.appearance,
          ...result.appearancePatch,
        },
        outfit: {
          ...prev.outfit,
          ...result.outfitPatch,
        },
      }));
      setPhotoAnalysisNote(result.analysisNotes);
    } catch (err) {
      setPhotoError(
        err instanceof Error ? err.message : 'Unable to analyze photo right now.'
      );
    } finally {
      setIsAnalyzingPhoto(false);
    }
  };

  const updateAppearance = (key: keyof StarProfile['appearance'], value: string) => {
    setProfile((prev) => ({
      ...prev,
      appearance: { ...prev.appearance, [key]: value },
    }));
  };

  const updateOutfit = (key: keyof StarProfile['outfit'], value: string) => {
    setProfile((prev) => ({
      ...prev,
      outfit: { ...prev.outfit, [key]: value },
    }));
  };

  const handleRandomizeColors = () => {
    const randLevel =
      SKINTONE_CHART_LEVELS[Math.floor(Math.random() * SKINTONE_CHART_LEVELS.length)];
    const randUndertone =
      SKIN_UNDERTONES[Math.floor(Math.random() * SKIN_UNDERTONES.length)];
    const randSkinHex = getSkintoneChartHex(randLevel.code, randUndertone);

    setProfile((prev) => ({
      ...prev,
      appearance: {
        ...prev.appearance,
        hairColor: randomVibrantHex(),
        hairHighlightColor: Math.random() > 0.45 ? randomVibrantHex() : '',
        eyebrowColor: '',
        facialHairColor: '',
        eyeColor: randomVibrantHex(),
        secondaryEyeColor: Math.random() > 0.72 ? randomVibrantHex() : '',
        scleraColor: '',
        eyelashColor: '',
        skinTone: randSkinHex,
        skinToneCode: randLevel.code,
        skinUndertone: randUndertone,
        blushColor: randomVibrantHex(),
        makeupColor: randomVibrantHex(),
        makeupSecondaryColor: randomVibrantHex(),
        nailColor: Math.random() > 0.45 ? randomVibrantHex() : '',
      },
      outfit: {
        ...prev.outfit,
        outfitColor: randomVibrantHex(),
        outfitAccentColor: randomVibrantHex(),
        bottomsColor: randomVibrantHex(),
        socksColor: Math.random() > 0.35 ? randomVibrantHex() : '',
        shoeColor: randomVibrantHex(),
        eyewearColor: randomVibrantHex(),
        headwearColor: randomVibrantHex(),
        propColor: randomVibrantHex(),
        backdropColor: randomVibrantHex(),
        backdropSecondaryColor: randomVibrantHex(),
      },
    }));
  };

  const updateSkill = (key: keyof StarProfile['skills'], val: number) => {
    setProfile((prev) => ({
      ...prev,
      skills: { ...prev.skills, [key]: Math.min(100, Math.max(1, val)) },
    }));
  };

  const updateContract = (key: keyof StarProfile['contract'], value: any) => {
    setProfile((prev) => ({
      ...prev,
      contract: { ...prev.contract, [key]: value },
    }));
  };

  const togglePerk = (perk: string) => {
    const current = profile.contract.perks;
    const next = current.includes(perk)
      ? current.filter((p) => p !== perk)
      : [...current, perk];
    updateContract('perks', next);
  };

  const handleAiGenerate = async () => {
    setIsGeneratingAi(true);
    setAiError(null);
    try {
      const result = await generateStarWithAI(aiPrompt);
      setProfile(result);
    } catch (e) {
      setAiError(
        e instanceof Error ? e.message : 'Unable to generate character with AI.'
      );
    } finally {
      setIsGeneratingAi(false);
    }
  };

  const handleAskStylist = async () => {
    setIsLoadingAdvice(true);
    setAiError(null);
    try {
      const advice = await getStylistAdvice(profile);
      setStylistAdvice(advice);
    } catch (e) {
      setAiError(
        e instanceof Error ? e.message : 'Unable to fetch stylist advice.'
      );
    } finally {
      setIsLoadingAdvice(false);
    }
  };

  return (
    <div className={`min-h-screen ${themeStyle.bg} ${themeStyle.text} font-sans halftone-bg`}>
      {/* Full-Width 4-Color Square Color Theory Top Bar */}
      <FourColorBar heightClass="h-2" />

      {/* Compact Sticky Mobile Live Preview Strip (<768px) */}
      <div className="md:hidden sticky top-0 z-40 zepeto-glass border-b border-[#0D0D12]/12 dark:border-white/15 px-3 py-2 flex items-center justify-between gap-2.5">
        <div className="flex items-center gap-2.5 min-w-0">
          <div className="w-11 h-11 rounded-2xl overflow-hidden shrink-0 border border-[#0D0D12]/15">
            <AvatarVisual profile={profile} size="xs" framing={previewFraming} />
          </div>
          <div className="min-w-0">
            <div className="font-bebas text-xl leading-none truncate">{profile.name}</div>
            <div className="text-[10px] font-mono opacity-70 truncate">
              {parseHeightCm(profile.appearance.height, profile.appearance.heightCm)} cm ·{' '}
              {resolveEffectiveHairLengthCm(profile.appearance)} cm hair
            </div>
          </div>
        </div>

        <div className="flex items-center gap-1.5 shrink-0">
          <button
            type="button"
            onClick={() =>
              setPreviewFraming((prev) => (prev === 'full' ? 'portrait' : 'full'))
            }
            className="min-h-[38px] px-2.5 rounded-xl border border-[#0D0D12]/15 dark:border-white/15 bg-white/85 dark:bg-[#14101E] text-[11px] font-bold whitespace-nowrap"
          >
            {previewFraming === 'full' ? 'Close-Up' : 'Full'}
          </button>
          <button
            type="button"
            disabled={isSaving}
            onClick={() => onSave(profile, { isPublic: sharePublicly })}
            className="min-h-[38px] px-3 rounded-xl bg-[#00E038] text-[#0D0D12] border border-[#0D0D12]/20 font-bebas text-lg whitespace-nowrap disabled:opacity-60"
          >
            {isSaving ? 'Saving...' : 'Save'}
          </button>
        </div>
      </div>

      <div className="max-w-7xl mx-auto p-4 sm:p-6 lg:p-10">
        {/* Top Header */}
        <div className="flex flex-col md:flex-row justify-between items-start md:items-center mb-6 sm:mb-8 border-b border-[#0D0D12]/12 dark:border-white/15 pb-5 sm:pb-6 gap-4">
          <div className="min-w-0 space-y-2">
            <div className="flex flex-wrap items-center gap-3">
              <button
                type="button"
                onClick={onCancel}
                className="inline-flex items-center shrink-0"
                title="Back"
              >
                <TvLogo size="sm" variant="mytvstar" layout="lockup" />
              </button>
              <span aria-hidden="true" className="opacity-30 hidden sm:inline">
                ·
              </span>
              <p className="text-[11px] sm:text-xs font-mono font-bold uppercase tracking-widest text-[#B800B8] dark:text-[#FF5CFF]">
                {TOTAL_HUMAN_PHENOTYPES} Phenotypes · Sister Game of My Party World
                {parentalControlMode ? ' · PG-3+ Safe' : ''}
                {isRemix && sourceCreatorName ? ` · Remixing ${sourceCreatorName}'s Star` : ''}
              </p>
            </div>
            <h1 className="font-brand text-4xl sm:text-5xl md:text-6xl tracking-tight leading-none break-words">
              {isRemix
                ? `Remix ${profile.name}`
                : isNewStar
                ? 'Create New Star'
                : `Customize ${profile.name}`}
            </h1>
          </div>

          <div className="flex flex-wrap items-center gap-2.5 w-full md:w-auto">
            <button
              type="button"
              onClick={() => setProfile(getRandomStarFallback())}
              className="min-h-[44px] px-4 py-2 rounded-2xl border border-[#0D0D12]/15 dark:border-white/20 zepeto-card hover:bg-[#0068D6] hover:text-white hover:border-[#0068D6] transition-colors flex items-center gap-2 font-bebas text-xl whitespace-nowrap cn-press"
            >
              <RefreshCw className="w-4 h-4" />
              <span>Randomize</span>
            </button>
            <button
              type="button"
              onClick={onCancel}
              className="min-h-[44px] px-4 py-2 rounded-2xl border border-[#FF8000]/65 text-[#C25600] dark:text-[#FF9E3D] hover:bg-[#FF8000] hover:text-[#0D0D12] transition-colors font-bebas text-xl whitespace-nowrap cn-press"
            >
              Cancel
            </button>
            <button
              type="button"
              disabled={isSaving}
              onClick={() => onSave(profile, { isPublic: sharePublicly })}
              className="flex-1 sm:flex-initial min-h-[44px] px-5 sm:px-7 py-2 rounded-2xl bg-[#00E038] text-[#0D0D12] border border-[#0D0D12]/20 font-bebas text-xl sm:text-2xl hover:bg-[#FF00FF] transition-colors flex items-center justify-center gap-2 whitespace-nowrap cn-shadow-sm cn-press disabled:opacity-60"
            >
              <CheckCircle2 className="w-5 h-5 sm:w-6 sm:h-6" />
              <span>
                {isSaving
                  ? 'Saving...'
                  : isSignedIn && sharePublicly
                  ? 'Publish To Shared Roster'
                  : 'Save To Roster'}
              </span>
            </button>
          </div>
        </div>

        {/* Multi-Player Shared Visibility & Sign-In Bar */}
        <div className="mb-6 p-4 rounded-3xl zepeto-card border border-[#0D0D12]/12 dark:border-white/15 flex flex-col sm:flex-row sm:items-center justify-between gap-3 sm:gap-4 cn-shadow-sm">
          <div className="flex flex-col sm:flex-row sm:items-center gap-2.5 sm:gap-3">
            <button
              type="button"
              onClick={() => setSharePublicly((v) => !v)}
              className={`min-h-[42px] px-3.5 py-2 rounded-2xl border border-[#0D0D12]/20 font-bebas text-lg flex items-center justify-center sm:justify-start gap-2 shrink-0 transition-colors ${
                sharePublicly
                  ? 'bg-[#FF8000] text-[#0D0D12]'
                  : 'bg-zinc-200 dark:bg-zinc-800 text-[#0D0D12] dark:text-white'
              }`}
            >
              {sharePublicly ? <Globe className="w-4 h-4" /> : <Lock className="w-4 h-4" />}
              <span>{sharePublicly ? 'Public · Shared With All Players' : 'Private · Only You'}</span>
            </button>
            <p className="text-xs font-medium opacity-80 leading-snug">
              {sharePublicly
                ? 'Other players can browse and cast this character live in their TV Studio and remix copies.'
                : 'Saved strictly to your own producer account; hidden from the community roster.'}
            </p>
          </div>

          {!isSignedIn && onSignInGoogle && (
            <button
              type="button"
              onClick={() => {
                onSignInGoogle().catch(() => {});
              }}
              className="min-h-[42px] px-4 py-2 rounded-2xl border border-[#0D0D12]/20 bg-[#FF00FF] text-[#0D0D12] hover:bg-[#00E038] transition-colors font-bebas text-lg flex items-center justify-center gap-2 shrink-0 whitespace-nowrap cn-press"
            >
              <LogIn className="w-4 h-4" />
              <span>Sign In With Google To Publish Globally</span>
            </button>
          )}
        </div>

        {/* Main Studio Customizer Grid (Tablet md+ gets side-by-side sticky preview) */}
        <div className="grid grid-cols-1 md:grid-cols-12 gap-6 lg:gap-8 items-start">
          {/* Left Column: Full Human-Proportioned Live Preview */}
          <div className="md:col-span-5 lg:col-span-4 rounded-3xl zepeto-card border border-[#0D0D12]/12 dark:border-white/15 overflow-hidden md:sticky md:top-6 cn-shadow">
            <FourColorBar heightClass="h-2" />
            <div className="p-4 sm:p-5 lg:p-6 flex flex-col items-center">
            {/* Framing Switcher */}
            <div className="w-full flex items-center justify-between gap-2 mb-4">
              <span className="text-xs font-mono font-bold opacity-60">Live Preview</span>
              <div className="flex items-center gap-1 p-1 rounded-xl bg-zinc-100 dark:bg-[#0B0912] border border-[#0D0D12]/15 dark:border-white/15">
                <button
                  type="button"
                  onClick={() => setPreviewFraming('full')}
                  className={`px-2.5 py-1 rounded-lg text-xs font-bold transition-colors ${
                    previewFraming === 'full'
                      ? 'bg-[#FF00FF] text-[#0D0D12]'
                      : 'opacity-70 hover:opacity-100'
                  }`}
                >
                  Full Body
                </button>
                <button
                  type="button"
                  onClick={() => setPreviewFraming('portrait')}
                  className={`px-2.5 py-1 rounded-lg text-xs font-bold transition-colors ${
                    previewFraming === 'portrait'
                      ? 'bg-[#0068D6] text-white'
                      : 'opacity-70 hover:opacity-100'
                  }`}
                >
                  Close-Up
                </button>
              </div>
            </div>

            {/* ZEPETO Isometric Camera Angle Selector */}
            <div className="w-full flex items-center justify-between gap-2 mb-3">
              <span className="text-[10px] font-mono font-bold uppercase tracking-wider opacity-60">
                Isometric Angle
              </span>
              <div className="flex items-center gap-1 p-1 rounded-xl bg-zinc-100 dark:bg-[#0B0912] border border-[#0D0D12]/15 dark:border-white/15">
                {(
                  [
                    { id: 'left', label: 'Iso Left' },
                    { id: 'front', label: 'Front' },
                    { id: 'right', label: 'Iso Right' },
                  ] as const
                ).map((ang) => {
                  const active = (profile.appearance.isometricAngle ?? 'left') === ang.id;
                  return (
                    <button
                      key={ang.id}
                      type="button"
                      onClick={() => updateAppearance('isometricAngle', ang.id)}
                      className={`px-2 py-1 rounded-lg text-[10px] font-bold transition-colors whitespace-nowrap cursor-pointer ${
                        active
                          ? 'bg-[#00E038] text-[#0D0D12]'
                          : 'opacity-70 hover:opacity-100'
                      }`}
                    >
                      {ang.label}
                    </button>
                  );
                })}
              </div>
            </div>

            <AvatarVisual
              profile={profile}
              size="lg"
              framing={previewFraming}
              isometric
              isometricAngle={profile.appearance.isometricAngle ?? 'left'}
              className="rounded-2xl"
            />

            {(() => {
              const activePheno = lookupPhenotype519(profile.appearance.raceEthnicity || '');
              return (
                <div className="mt-2.5 text-center text-[11px] font-mono text-zinc-600 dark:text-zinc-300 truncate w-full px-1">
                  {activePheno ? (
                    <>
                      <span className="font-bold text-[#0068D6] dark:text-[#66B2FF]">
                        #{activePheno.index}
                      </span>
                      {' · '}
                      <span className="font-bold">{activePheno.name}</span>
                      {' · '}
                      <span className="opacity-70">{activePheno.region}</span>
                    </>
                  ) : (
                    <span className="opacity-75">
                      {profile.appearance.raceEthnicity || 'Custom Blend'}
                    </span>
                  )}
                </div>
              );
            })()}

            <button
              type="button"
              onClick={handleRandomizeColors}
              className="mt-4 w-full py-2.5 px-4 rounded-xl border border-[#0D0D12]/20 bg-[#FF8000] text-[#0D0D12] hover:bg-[#FF00FF] transition-colors font-bebas text-xl flex items-center justify-center gap-2"
            >
              <Dices className="w-5 h-5" />
              <span>Randomize All Colors</span>
            </button>

            <div className="w-full mt-5 space-y-3.5">
              <div>
                <label className="text-[11px] font-bold opacity-60 uppercase tracking-wider block mb-1">
                  Character Full Name
                </label>
                <input
                  value={profile.name}
                  onChange={(e) => setProfile((p) => ({ ...p, name: e.target.value }))}
                  className="w-full p-2.5 rounded-xl font-bebas text-3xl border border-[#0D0D12]/20 dark:border-white/20 bg-zinc-50 dark:bg-[#0B0912] outline-none focus:border-[#FF00FF]"
                  placeholder="Star Name"
                />
              </div>

              <div>
                <label className="text-[11px] font-bold opacity-60 uppercase tracking-wider block mb-1">
                  Stage Title
                </label>
                <input
                  value={profile.stageTitle}
                  onChange={(e) => setProfile((p) => ({ ...p, stageTitle: e.target.value }))}
                  className="w-full p-2.5 rounded-xl font-bebas text-2xl border border-[#0D0D12]/20 dark:border-white/20 bg-zinc-50 dark:bg-[#0B0912] outline-none focus:border-[#0080FF]"
                  placeholder="e.g. Leader of Townsville"
                />
              </div>

              <div>
                <label className="text-[11px] font-bold opacity-60 uppercase tracking-wider block mb-1">
                  Star Backstory
                </label>
                <textarea
                  rows={2}
                  value={profile.bio}
                  onChange={(e) => setProfile((p) => ({ ...p, bio: e.target.value }))}
                  className="w-full p-2.5 rounded-xl text-xs border border-[#0D0D12]/20 dark:border-white/20 bg-zinc-50 dark:bg-[#0B0912] outline-none focus:border-[#FF00FF]"
                  placeholder="Star backstory..."
                />
              </div>
            </div>

            <div className="w-full mt-5 pt-4 border-t border-[#0D0D12]/12 dark:border-white/15 grid grid-cols-2 gap-3 text-center">
              <div className="p-2.5 rounded-xl bg-zinc-100/90 dark:bg-[#0B0912]">
                <span className="text-[10px] font-bold opacity-55 uppercase block">Genre</span>
                <span className="font-bebas text-lg text-[#B800B8] dark:text-[#FF5CFF] truncate block">
                  {profile.contract.preferredGenre}
                </span>
              </div>
              <div className="p-2.5 rounded-xl bg-zinc-100/90 dark:bg-[#0B0912]">
                <span className="text-[10px] font-bold opacity-55 uppercase block">Charisma</span>
                <span className="font-bebas text-2xl text-[#008020] dark:text-[#2EE652] tabular-nums block">
                  {profile.skills.charisma}/100
                </span>
              </div>
            </div>
            </div>
          </div>

          {/* Right Column: Customization Tabs */}
          <div className="md:col-span-7 lg:col-span-8 space-y-5 min-w-0">
            <div className="flex overflow-x-auto no-scrollbar gap-2 pb-1">
              {[
                { id: 'appearance', label: 'Appearance', icon: Palette },
                { id: 'wardrobe', label: 'Wardrobe & Stage', icon: Shirt },
                { id: 'skills', label: 'Skills & Stats', icon: Sliders },
                { id: 'contract', label: 'Contract & Traits', icon: FileText },
                { id: 'ai', label: 'AI Stylist', icon: Sparkles },
              ].map((tab) => (
                <button
                  key={tab.id}
                  type="button"
                  onClick={() => setActiveTab(tab.id as any)}
                  className={`min-h-[44px] px-4 sm:px-5 py-2 rounded-2xl font-bebas text-xl sm:text-2xl border border-[#0D0D12]/15 dark:border-white/15 flex items-center gap-2 transition-colors whitespace-nowrap shrink-0 cn-press ${
                    activeTab === tab.id
                      ? 'bg-[#FF00FF] text-[#0D0D12] border-[#0D0D12]/25 cn-shadow-sm'
                      : 'zepeto-card hover:bg-[#FF8000] hover:text-[#0D0D12]'
                  }`}
                >
                  <tab.icon className="w-4 h-4 shrink-0" />
                  <span>{tab.label}</span>
                </button>
              ))}
            </div>

            {/* Tab 1: Appearance */}
            {activeTab === 'appearance' && (
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4 sm:gap-5 p-4 sm:p-6 rounded-3xl zepeto-card border border-[#0D0D12]/12 dark:border-white/15 cn-shadow">
                {/* Photo-to-Character Upload / Online Image Scanner */}
                <div
                  onDragOver={(e) => {
                    e.preventDefault();
                    setIsDraggingPhoto(true);
                  }}
                  onDragLeave={() => setIsDraggingPhoto(false)}
                  onDrop={async (e) => {
                    e.preventDefault();
                    setIsDraggingPhoto(false);
                    const file = e.dataTransfer.files?.[0];
                    if (file) {
                      await readAndResizeImageBlob(file);
                    }
                  }}
                  className={`md:col-span-2 p-5 rounded-2xl border transition-colors space-y-4 ${
                    isDraggingPhoto
                      ? 'border-[#FF00FF] bg-[#FF00FF]/10'
                      : 'border-[#0D0D12]/12 dark:border-white/15 bg-zinc-50/80 dark:bg-[#0B0912]/70'
                  }`}
                >
                  <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
                    <div className="flex items-center gap-2.5">
                      <div className="w-9 h-9 rounded-xl bg-[#0068D6] text-white border border-[#0D0D12]/20 flex items-center justify-center shrink-0">
                        <Camera className="w-5 h-5" />
                      </div>
                      <div>
                        <h3 className="font-bebas text-2xl leading-none">
                          Photo &amp; Online Image Appearance Scanner
                        </h3>
                        <p className="text-[11px] opacity-70">
                          Upload a file, paste a copied image (Ctrl+V / Cmd+V), or paste any online image URL to match phenotype &amp; colors.
                        </p>
                      </div>
                    </div>

                    {(photoDataUrl || imageUrlInput) && (
                      <button
                        type="button"
                        onClick={() => {
                          setPhotoDataUrl(null);
                          setImageUrlInput('');
                          setPhotoError(null);
                          setPhotoAnalysisNote(null);
                        }}
                        className="text-xs font-bold text-[#C25600] dark:text-[#FF9E3D] hover:underline flex items-center gap-1 self-start sm:self-center"
                      >
                        <X className="w-3.5 h-3.5" />
                        <span>Clear Photo</span>
                      </button>
                    )}
                  </div>

                  <input
                    ref={fileInputRef}
                    type="file"
                    accept="image/*"
                    className="hidden"
                    onChange={async (e) => {
                      const file = e.target.files?.[0];
                      if (file) await readAndResizeImageBlob(file);
                      e.target.value = '';
                    }}
                  />

                  <div className="flex flex-wrap gap-2.5">
                    <button
                      type="button"
                      onClick={() => fileInputRef.current?.click()}
                      className="px-4 py-2 rounded-xl border border-[#0D0D12]/20 dark:border-white/20 bg-white dark:bg-[#14101E] hover:bg-[#FF8000] hover:text-[#0D0D12] transition-colors font-bebas text-lg flex items-center gap-2 whitespace-nowrap"
                    >
                      <Upload className="w-4 h-4" />
                      <span>Upload Photo File</span>
                    </button>

                    <button
                      type="button"
                      onClick={handlePasteFromClipboardButton}
                      className="px-4 py-2 rounded-xl border border-[#0D0D12]/20 dark:border-white/20 bg-white dark:bg-[#14101E] hover:bg-[#0068D6] hover:text-white hover:border-[#0068D6] transition-colors font-bebas text-lg flex items-center gap-2 whitespace-nowrap"
                    >
                      <ClipboardPaste className="w-4 h-4" />
                      <span>Paste Copied Image</span>
                    </button>

                    <div className="flex-1 min-w-[220px] flex items-center gap-2 px-3 py-1.5 rounded-xl border border-[#0D0D12]/20 dark:border-white/20 bg-white dark:bg-[#14101E]">
                      <Link2 className="w-4 h-4 opacity-50 shrink-0" />
                      <input
                        type="url"
                        value={imageUrlInput}
                        onChange={(e) => {
                          setImageUrlInput(e.target.value);
                          if (e.target.value.trim()) setPhotoDataUrl(null);
                          setPhotoError(null);
                        }}
                        placeholder="Or paste online image URL (https://...)"
                        className="w-full bg-transparent text-xs font-mono outline-none"
                      />
                    </div>
                  </div>

                  {(photoDataUrl || imageUrlInput.trim()) && (
                    <div className="flex flex-col sm:flex-row items-start sm:items-center gap-4 pt-2 border-t border-[#0D0D12]/12 dark:border-white/15">
                      <img
                        src={photoDataUrl || imageUrlInput.trim()}
                        alt="Uploaded reference"
                        className="w-20 h-20 object-cover rounded-xl border border-[#0D0D12]/25 bg-zinc-200 dark:bg-[#14101E] shrink-0"
                        onError={() => {
                          if (!photoDataUrl && imageUrlInput.trim()) {
                            setPhotoError('Preview image could not load in browser, you can still click Scan Photo to fetch it via server.');
                          }
                        }}
                      />

                      <div className="flex-1 space-y-2 w-full">
                        <label className="flex items-center gap-2 text-xs font-medium cursor-pointer select-none">
                          <input
                            type="checkbox"
                            checked={applyIdentityFromPhoto}
                            onChange={(e) => setApplyIdentityFromPhoto(e.target.checked)}
                            className="w-4 h-4 accent-[#FF00FF]"
                          />
                          <span>Also update character Name, Stage Title &amp; Bio from photo</span>
                        </label>

                        <button
                          type="button"
                          disabled={isAnalyzingPhoto}
                          onClick={handleAnalyzePhoto}
                          className="w-full sm:w-auto px-5 py-2 rounded-xl border border-[#0D0D12]/20 bg-[#FF00FF] text-[#0D0D12] hover:bg-[#00E038] transition-colors font-bebas text-xl flex items-center justify-center gap-2 disabled:opacity-50 whitespace-nowrap"
                        >
                          <Sparkles className="w-4 h-4" />
                          <span>
                            {isAnalyzingPhoto
                              ? 'Scanning Photo & Matching Phenotype...'
                              : 'Scan Photo & Apply Appearance'}
                          </span>
                        </button>
                      </div>
                    </div>
                  )}

                  {photoError && (
                    <div className="p-3 rounded-xl border border-[#FF8000] bg-[#FF8000]/10 text-[#C25600] dark:text-[#FF9E3D] text-xs font-medium flex items-start gap-2">
                      <AlertCircle className="w-4 h-4 shrink-0 mt-0.5" />
                      <span>{photoError}</span>
                    </div>
                  )}

                  {photoAnalysisNote && (
                    <div className="p-3 rounded-xl border border-[#00E038] bg-[#00E038]/10 text-xs font-medium flex items-start gap-2">
                      <CheckCircle2 className="w-4 h-4 text-[#008020] dark:text-[#2EE652] shrink-0 mt-0.5" />
                      <span>{photoAnalysisNote}</span>
                    </div>
                  )}
                </div>

                <div>
                  <label className="text-xs font-bold uppercase tracking-wider block mb-2">
                    Gender / Identity
                  </label>
                  <select
                    value={GENDERS.includes(profile.appearance.gender) ? profile.appearance.gender : '__custom__'}
                    onChange={(e) => {
                      if (e.target.value !== '__custom__') updateAppearance('gender', e.target.value);
                    }}
                    className="w-full p-3 rounded-xl font-mono text-sm border border-[#0D0D12]/20 dark:border-white/20 bg-zinc-50 dark:bg-[#0B0912] outline-none focus:border-[#0080FF]"
                  >
                    {!GENDERS.includes(profile.appearance.gender) && (
                      <option value="__custom__">Custom: {profile.appearance.gender}</option>
                    )}
                    {GENDERS.map((g) => (
                      <option key={g} value={g}>
                        {g}
                      </option>
                    ))}
                  </select>
                  <input
                    type="text"
                    value={profile.appearance.gender}
                    onChange={(e) => updateAppearance('gender', e.target.value)}
                    placeholder="Or type any custom identity..."
                    className="mt-1.5 w-full px-3 py-1.5 rounded-lg font-mono text-xs border border-[#0D0D12]/15 dark:border-white/15 bg-white dark:bg-[#14101E] outline-none focus:border-[#FF00FF]"
                  />
                </div>

                <RacialMixerControl
                  raceEthnicity={profile.appearance.raceEthnicity || 'Multiracial / Blended Phenotype'}
                  raceMix={profile.appearance.raceMix}
                  onChangeRace={(nextLabel, nextMix) => {
                    setProfile((prev) => ({
                      ...prev,
                      appearance: {
                        ...prev.appearance,
                        raceEthnicity: nextLabel,
                        raceMix: nextMix,
                      },
                    }));
                  }}
                  onApplyBlendedColors={(skinHex, hairHex, eyeHex, eyelidType) => {
                    const matchedChart = findNearestChartEntry(skinHex);
                    setProfile((prev) => ({
                      ...prev,
                      appearance: {
                        ...prev.appearance,
                        skinTone: skinHex,
                        skinToneCode: matchedChart.code,
                        skinUndertone: matchedChart.undertone,
                        hairColor: hairHex,
                        eyeColor: eyeHex,
                        ...(eyelidType ? { eyelidType } : {}),
                      },
                    }));
                  }}
                />

                <div>
                  <label className="text-xs font-bold uppercase tracking-wider block mb-2">
                    Body Shape
                  </label>
                  <select
                    value={profile.appearance.bodyShape || BODY_SHAPES[0]}
                    onChange={(e) => {
                      const nextShape = e.target.value;
                      setProfile((prev) => {
                        const cm = parseHeightCm(
                          prev.appearance.height,
                          prev.appearance.metricSizing?.heightCm ?? prev.appearance.heightCm
                        );
                        return {
                          ...prev,
                          appearance: {
                            ...prev.appearance,
                            bodyShape: nextShape,
                            heightCm: cm,
                            metricSizing: deriveMetricSizing(
                              prev.appearance.bodySize,
                              nextShape,
                              prev.appearance.bodyType,
                              cm
                            ),
                          },
                        };
                      });
                    }}
                    className="w-full p-3 rounded-xl font-mono text-sm border border-[#0D0D12]/20 dark:border-white/20 bg-zinc-50 dark:bg-[#0B0912] outline-none focus:border-[#0080FF]"
                  >
                    {BODY_SHAPES.map((bs) => (
                      <option key={bs} value={bs}>
                        {bs}
                      </option>
                    ))}
                  </select>
                </div>

                <div>
                  <label className="text-xs font-bold uppercase tracking-wider block mb-2">
                    Body Size
                  </label>
                  <select
                    value={profile.appearance.bodySize || BODY_SIZES[3]}
                    onChange={(e) => {
                      const nextSize = e.target.value;
                      setProfile((prev) => {
                        const cm = parseHeightCm(
                          prev.appearance.height,
                          prev.appearance.metricSizing?.heightCm ?? prev.appearance.heightCm
                        );
                        return {
                          ...prev,
                          appearance: {
                            ...prev.appearance,
                            bodySize: nextSize,
                            heightCm: cm,
                            metricSizing: deriveMetricSizing(
                              nextSize,
                              prev.appearance.bodyShape,
                              prev.appearance.bodyType,
                              cm
                            ),
                          },
                        };
                      });
                    }}
                    className="w-full p-3 rounded-xl font-mono text-sm border border-[#0D0D12]/20 dark:border-white/20 bg-zinc-50 dark:bg-[#0B0912] outline-none focus:border-[#0080FF]"
                  >
                    {BODY_SIZES.map((sz) => (
                      <option key={sz} value={sz}>
                        {sz}
                      </option>
                    ))}
                  </select>
                </div>

                <div>
                  <label className="text-xs font-bold uppercase tracking-wider block mb-2">
                    Body Type
                  </label>
                  <select
                    value={profile.appearance.bodyType || BODY_TYPES[0]}
                    onChange={(e) => {
                      const nextType = e.target.value;
                      setProfile((prev) => {
                        const cm = parseHeightCm(
                          prev.appearance.height,
                          prev.appearance.metricSizing?.heightCm ?? prev.appearance.heightCm
                        );
                        return {
                          ...prev,
                          appearance: {
                            ...prev.appearance,
                            bodyType: nextType,
                            heightCm: cm,
                            metricSizing: deriveMetricSizing(
                              prev.appearance.bodySize,
                              prev.appearance.bodyShape,
                              nextType,
                              cm
                            ),
                          },
                        };
                      });
                    }}
                    className="w-full p-3 rounded-xl font-mono text-sm border border-[#0D0D12]/20 dark:border-white/20 bg-zinc-50 dark:bg-[#0B0912] outline-none focus:border-[#0080FF]"
                  >
                    {BODY_TYPES.map((bt) => (
                      <option key={bt} value={bt}>
                        {bt}
                      </option>
                    ))}
                  </select>
                </div>

                <div>
                  <label className="text-xs font-bold uppercase tracking-wider block mb-2">
                    Character Design Identity (Exclusive)
                  </label>
                  <div className="w-full p-3 rounded-xl font-mono text-xs border border-[#FF00FF]/45 bg-zinc-50 dark:bg-[#0B0912] flex items-center justify-between gap-2">
                    <span className="font-bold text-[#0D0D12] dark:text-white truncate">
                      {PROPRIETARY_AVATAR_STYLE}
                    </span>
                    <span className="text-[10px] font-black uppercase text-[#B800B8] dark:text-[#FF5CFF] whitespace-nowrap shrink-0">
                      Proprietary
                    </span>
                  </div>
                </div>

                <div>
                  <label className="text-xs font-bold uppercase tracking-wider block mb-2">
                    Face Shape
                  </label>
                  <select
                    value={profile.appearance.faceShape || FACE_SHAPES[0]}
                    onChange={(e) => updateAppearance('faceShape', e.target.value)}
                    className="w-full p-3 rounded-xl font-mono text-sm border border-[#0D0D12]/20 dark:border-white/20 bg-zinc-50 dark:bg-[#0B0912] outline-none focus:border-[#0080FF]"
                  >
                    {FACE_SHAPES.map((fs) => (
                      <option key={fs} value={fs}>
                        {fs}
                      </option>
                    ))}
                  </select>
                </div>

                <div>
                  <label className="text-xs font-bold uppercase tracking-wider block mb-2">
                    Hair Style ({HAIR_STYLES.length} Styles)
                  </label>
                  <select
                    value={profile.appearance.hairStyle}
                    onChange={(e) => {
                      const nextHair = e.target.value;
                      setProfile((prev) => ({
                        ...prev,
                        appearance: {
                          ...prev.appearance,
                          hairStyle: nextHair,
                          hairLengthCm: getDefaultHairLengthCm(nextHair),
                        },
                      }));
                    }}
                    className="w-full p-3 rounded-xl font-mono text-sm border border-[#0D0D12]/20 dark:border-white/20 bg-zinc-50 dark:bg-[#0B0912] outline-none focus:border-[#0080FF]"
                  >
                    {HAIR_STYLES.map((h) => (
                      <option key={h} value={h}>
                        {h}
                      </option>
                    ))}
                  </select>
                  <input
                    type="text"
                    value={profile.appearance.hairStyle}
                    onChange={(e) => updateAppearance('hairStyle', e.target.value)}
                    placeholder="Or type any custom hairstyle name..."
                    className="mt-1.5 w-full px-3 py-1.5 rounded-lg font-mono text-xs border border-[#0D0D12]/15 dark:border-white/15 bg-white dark:bg-[#14101E] outline-none focus:border-[#FF00FF]"
                  />
                </div>

                {/* Metric Hairstyle Length Control (0–120 cm for all 54 styles) */}
                {(() => {
                  const effectiveHairLengthCm = resolveEffectiveHairLengthCm(profile.appearance);
                  const styleDefaultLengthCm = getDefaultHairLengthCm(profile.appearance.hairStyle);
                  const setHairLengthCm = (nextCm: number) => {
                    const clamped = clampHairLengthCm(nextCm);
                    setProfile((prev) => ({
                      ...prev,
                      appearance: {
                        ...prev.appearance,
                        hairLengthCm: clamped,
                      },
                    }));
                  };
                  return (
                    <div className="md:col-span-2 p-4 rounded-2xl border border-[#FF00FF]/35 bg-zinc-50/80 dark:bg-[#14101E] space-y-3">
                      <div className="flex flex-wrap items-center justify-between gap-2">
                        <div>
                          <label className="text-xs font-black uppercase tracking-wider text-[#0D0D12] dark:text-white flex items-center gap-2">
                            <span>Hairstyle Length (Metric System)</span>
                            <span className="px-2 py-0.5 rounded-lg bg-[#FF8000] text-[#0D0D12] font-mono text-xs font-black">
                              {effectiveHairLengthCm} cm · {(effectiveHairLengthCm / 100).toFixed(2)} m
                            </span>
                          </label>
                          <p className="text-[11px] font-mono text-zinc-600 dark:text-zinc-400 mt-0.5">
                            Adjust any of the {HAIR_STYLES.length} hairstyles from 0 cm shaved to 120 cm floor-length flow.
                          </p>
                        </div>

                        <div className="flex items-center gap-1.5">
                          <button
                            type="button"
                            onClick={() => setHairLengthCm(effectiveHairLengthCm - 1)}
                            className="w-8 h-8 rounded-lg border border-[#0D0D12]/20 dark:border-white/20 bg-white dark:bg-[#0B0912] font-mono font-black text-sm hover:border-[#FF00FF] transition-colors cursor-pointer"
                            aria-label="Decrease hair length by 1 cm"
                          >
                            -1
                          </button>
                          <input
                            type="number"
                            min={MIN_HAIR_LENGTH_CM}
                            max={MAX_HAIR_LENGTH_CM}
                            step={1}
                            value={effectiveHairLengthCm}
                            onChange={(e) => setHairLengthCm(Number(e.target.value))}
                            className="w-16 h-8 px-2 text-center rounded-lg border border-[#0D0D12]/20 dark:border-white/20 bg-white dark:bg-[#0B0912] font-mono text-sm font-bold outline-none focus:border-[#FF00FF]"
                          />
                          <span className="text-xs font-mono font-bold text-zinc-600 dark:text-zinc-400 pr-1">
                            cm
                          </span>
                          <button
                            type="button"
                            onClick={() => setHairLengthCm(effectiveHairLengthCm + 1)}
                            className="w-8 h-8 rounded-lg border border-[#0D0D12]/20 dark:border-white/20 bg-white dark:bg-[#0B0912] font-mono font-black text-sm hover:border-[#FF00FF] transition-colors cursor-pointer"
                            aria-label="Increase hair length by 1 cm"
                          >
                            +1
                          </button>
                          <button
                            type="button"
                            onClick={() => setHairLengthCm(styleDefaultLengthCm)}
                            className="ml-1 px-2.5 h-8 rounded-lg border border-[#0068D6] bg-[#0068D6] text-white font-mono text-[11px] font-bold whitespace-nowrap hover:opacity-90 transition-opacity cursor-pointer"
                          >
                            Style Default ({styleDefaultLengthCm} cm)
                          </button>
                        </div>
                      </div>

                      <input
                        type="range"
                        min={MIN_HAIR_LENGTH_CM}
                        max={MAX_HAIR_LENGTH_CM}
                        step={1}
                        value={effectiveHairLengthCm}
                        onChange={(e) => setHairLengthCm(Number(e.target.value))}
                        className="w-full accent-[#FF00FF] cursor-pointer"
                      />

                      <div className="flex flex-wrap gap-1.5">
                        {HAIR_LENGTH_PRESETS_CM.map((cm) => {
                          const isActive = effectiveHairLengthCm === cm;
                          return (
                            <button
                              key={cm}
                              type="button"
                              onClick={() => setHairLengthCm(cm)}
                              className={`px-2.5 py-1 rounded-lg font-mono text-[11px] font-bold border transition-all whitespace-nowrap cursor-pointer ${
                                isActive
                                  ? 'bg-[#FF00FF] text-[#0D0D12] border-[#0D0D12]/25 shadow-sm'
                                  : 'bg-white dark:bg-[#0B0912] text-zinc-700 dark:text-zinc-300 border-[#0D0D12]/15 dark:border-white/15 hover:border-[#FF00FF]'
                              }`}
                            >
                              {cm} cm
                            </button>
                          );
                        })}
                      </div>
                    </div>
                  );
                })()}

                <div>
                  <label className="text-xs font-bold uppercase tracking-wider block mb-2">
                    Eye Shape ({EYE_SHAPES.length} Shapes)
                  </label>
                  <select
                    value={profile.appearance.eyeShape || EYE_SHAPES[0]}
                    onChange={(e) => updateAppearance('eyeShape', e.target.value)}
                    className="w-full p-3 rounded-xl font-mono text-sm border border-[#0D0D12]/20 dark:border-white/20 bg-zinc-50 dark:bg-[#0B0912] outline-none focus:border-[#0080FF]"
                  >
                    {EYE_SHAPES.map((es) => (
                      <option key={es} value={es}>
                        {es}
                      </option>
                    ))}
                  </select>
                </div>

                <div>
                  <label className="text-xs font-bold uppercase tracking-wider block mb-2">
                    Eyelid Crease (All Eye Shapes)
                  </label>
                  {(() => {
                    const activeEyelid = resolveEffectiveEyelidType(profile.appearance);
                    return (
                      <div className="grid grid-cols-2 gap-2">
                        {EYELID_TYPES.map((eyelidOption) => {
                          const selected = activeEyelid === eyelidOption;
                          return (
                            <button
                              key={eyelidOption}
                              type="button"
                              onClick={() =>
                                setProfile((prev) => ({
                                  ...prev,
                                  appearance: {
                                    ...prev.appearance,
                                    eyelidType: eyelidOption,
                                  },
                                }))
                              }
                              className={`p-3 rounded-xl font-mono text-xs font-black border transition-all whitespace-nowrap cursor-pointer ${
                                selected
                                  ? eyelidOption === 'Double Eyelid'
                                    ? 'bg-[#00E038] text-[#0D0D12] border-[#0D0D12]/25 shadow-sm'
                                    : 'bg-[#FF00FF] text-[#0D0D12] border-[#0D0D12]/25 shadow-sm'
                                  : 'bg-zinc-50 dark:bg-[#0B0912] text-zinc-700 dark:text-zinc-300 border-[#0D0D12]/15 dark:border-white/15 hover:border-[#FF00FF]'
                              }`}
                            >
                              {eyelidOption}
                            </button>
                          );
                        })}
                      </div>
                    );
                  })()}
                </div>

                <div>
                  <label className="text-xs font-bold uppercase tracking-wider block mb-2">
                    Nose Shape
                  </label>
                  <select
                    value={profile.appearance.noseShape || NOSE_SHAPES[0]}
                    onChange={(e) => updateAppearance('noseShape', e.target.value)}
                    className="w-full p-3 rounded-xl font-mono text-sm border border-[#0D0D12]/20 dark:border-white/20 bg-zinc-50 dark:bg-[#0B0912] outline-none focus:border-[#0080FF]"
                  >
                    {NOSE_SHAPES.map((ns) => (
                      <option key={ns} value={ns}>
                        {ns}
                      </option>
                    ))}
                  </select>
                </div>

                <div>
                  <label className="text-xs font-bold uppercase tracking-wider block mb-2">
                    Mouth &amp; Lip Shape
                  </label>
                  <select
                    value={profile.appearance.mouthShape || MOUTH_SHAPES[0]}
                    onChange={(e) => updateAppearance('mouthShape', e.target.value)}
                    className="w-full p-3 rounded-xl font-mono text-sm border border-[#0D0D12]/20 dark:border-white/20 bg-zinc-50 dark:bg-[#0B0912] outline-none focus:border-[#0080FF]"
                  >
                    {MOUTH_SHAPES.map((ms) => (
                      <option key={ms} value={ms}>
                        {ms}
                      </option>
                    ))}
                  </select>
                </div>

                {/* Hair & Brow Colors */}
                <div className="md:col-span-2 grid grid-cols-1 sm:grid-cols-2 gap-3.5 pt-2 border-t border-[#0D0D12]/10 dark:border-white/10">
                  <div className="sm:col-span-2 text-xs font-black uppercase tracking-wider text-[#B800B8] dark:text-[#FF5CFF]">
                    Hair, Highlights, Brows &amp; Facial Hair Colors
                  </div>
                  <ColorPickerControl
                    label="Hair Primary Color"
                    value={profile.appearance.hairColor}
                    onChange={(val) => updateAppearance('hairColor', val)}
                    presets={HAIR_COLORS}
                    presetMap={HAIR_COLOR_MAP}
                    swatches={NATURAL_HAIR_SWATCHES}
                    defaultFallback="#FFD700"
                    compact
                  />
                  <ColorPickerControl
                    label="Hair Highlights / Ombré"
                    value={profile.appearance.hairHighlightColor || ''}
                    onChange={(val) => updateAppearance('hairHighlightColor', val)}
                    presets={HAIR_COLORS}
                    presetMap={HAIR_COLOR_MAP}
                    swatches={NATURAL_HAIR_SWATCHES}
                    defaultFallback="#FF80C0"
                    allowClear
                    compact
                  />
                  <ColorPickerControl
                    label="Eyebrows Color"
                    value={profile.appearance.eyebrowColor || ''}
                    onChange={(val) => updateAppearance('eyebrowColor', val)}
                    presets={HAIR_COLORS}
                    presetMap={HAIR_COLOR_MAP}
                    swatches={NATURAL_HAIR_SWATCHES}
                    defaultFallback="#2C1D11"
                    allowClear
                    compact
                  />
                  <ColorPickerControl
                    label="Facial Hair Color"
                    value={profile.appearance.facialHairColor || ''}
                    onChange={(val) => updateAppearance('facialHairColor', val)}
                    presets={HAIR_COLORS}
                    presetMap={HAIR_COLOR_MAP}
                    swatches={NATURAL_HAIR_SWATCHES}
                    defaultFallback="#2C1D11"
                    allowClear
                    compact
                  />
                </div>

                <SkintoneChartControl
                  skinTone={profile.appearance.skinTone}
                  skinToneCode={profile.appearance.skinToneCode}
                  skinUndertone={profile.appearance.skinUndertone}
                  onChangeSkinTone={(nextSkinTone, nextCode, nextUndertone) => {
                    setProfile((prev) => ({
                      ...prev,
                      appearance: {
                        ...prev.appearance,
                        skinTone: nextSkinTone,
                        skinToneCode: nextCode,
                        skinUndertone: nextUndertone,
                      },
                    }));
                  }}
                />

                {/* Blush & Eyes Full Color Controls */}
                <div className="md:col-span-2 grid grid-cols-1 sm:grid-cols-2 gap-3.5 pt-2 border-t border-[#0D0D12]/10 dark:border-white/10">
                  <div className="sm:col-span-2 text-xs font-black uppercase tracking-wider text-[#0068D6] dark:text-[#66B2FF]">
                    Eyes, Heterochromia, Sclera &amp; Lashes Colors
                  </div>
                  <ColorPickerControl
                    label="Left Eye Iris Color"
                    value={profile.appearance.eyeColor}
                    onChange={(val) => updateAppearance('eyeColor', val)}
                    presets={EYE_COLORS}
                    presetMap={EYE_COLOR_MAP}
                    swatches={NATURAL_EYE_SWATCHES}
                    defaultFallback="#FF00FF"
                    compact
                  />
                  <ColorPickerControl
                    label="Right Eye / Heterochromia"
                    value={profile.appearance.secondaryEyeColor || ''}
                    onChange={(val) => updateAppearance('secondaryEyeColor', val)}
                    presets={EYE_COLORS}
                    presetMap={EYE_COLOR_MAP}
                    swatches={NATURAL_EYE_SWATCHES}
                    defaultFallback="#0080FF"
                    allowClear
                    compact
                  />
                  <ColorPickerControl
                    label="Eye Sclera (White)"
                    value={profile.appearance.scleraColor || ''}
                    onChange={(val) => updateAppearance('scleraColor', val)}
                    presetMap={OUTFIT_COLOR_MAP}
                    swatches={UNIVERSAL_COLOR_SWATCHES}
                    defaultFallback="#FFFFFF"
                    allowClear
                    compact
                  />
                  <ColorPickerControl
                    label="Eyelashes &amp; Liner"
                    value={profile.appearance.eyelashColor || ''}
                    onChange={(val) => updateAppearance('eyelashColor', val)}
                    presetMap={HAIR_COLOR_MAP}
                    swatches={NATURAL_HAIR_SWATCHES}
                    defaultFallback="#2A1F3D"
                    allowClear
                    compact
                  />
                </div>

                <div>
                  <label className="text-xs font-bold uppercase tracking-wider block mb-2">
                    Facial Expression
                  </label>
                  <select
                    value={EXPRESSIONS.includes(profile.appearance.expression) ? profile.appearance.expression : '__custom__'}
                    onChange={(e) => {
                      if (e.target.value !== '__custom__') updateAppearance('expression', e.target.value);
                    }}
                    className="w-full p-3 rounded-xl font-mono text-sm border border-[#0D0D12]/20 dark:border-white/20 bg-zinc-50 dark:bg-[#0B0912] outline-none focus:border-[#0080FF]"
                  >
                    {!EXPRESSIONS.includes(profile.appearance.expression) && (
                      <option value="__custom__">Custom: {profile.appearance.expression}</option>
                    )}
                    {EXPRESSIONS.map((ex) => (
                      <option key={ex} value={ex}>
                        {ex}
                      </option>
                    ))}
                  </select>
                  <input
                    type="text"
                    value={profile.appearance.expression}
                    onChange={(e) => updateAppearance('expression', e.target.value)}
                    placeholder="Or type any custom expression..."
                    className="mt-1.5 w-full px-3 py-1.5 rounded-lg font-mono text-xs border border-[#0D0D12]/15 dark:border-white/15 bg-white dark:bg-[#14101E] outline-none focus:border-[#FF00FF]"
                  />
                </div>

                <div>
                  <label className="text-xs font-bold uppercase tracking-wider block mb-2">
                    Facial Hair Style
                  </label>
                  <select
                    value={profile.appearance.facialHair || FACIAL_HAIR_STYLES[0]}
                    onChange={(e) => updateAppearance('facialHair', e.target.value)}
                    className="w-full p-3 rounded-xl font-mono text-sm border border-[#0D0D12]/20 dark:border-white/20 bg-zinc-50 dark:bg-[#0B0912] outline-none focus:border-[#0080FF]"
                  >
                    {FACIAL_HAIR_STYLES.map((fh) => (
                      <option key={fh} value={fh}>
                        {fh}
                      </option>
                    ))}
                  </select>
                </div>

                <div className="md:col-span-2">
                  <label className="text-xs font-bold uppercase tracking-wider block mb-2">
                    Makeup Style ({MAKEUP_TYPES.length} Types)
                  </label>
                  <select
                    value={MAKEUP_TYPES.includes(profile.appearance.makeupFacialHair) ? profile.appearance.makeupFacialHair : '__custom__'}
                    onChange={(e) => {
                      if (e.target.value !== '__custom__') updateAppearance('makeupFacialHair', e.target.value);
                    }}
                    className="w-full p-3 rounded-xl font-mono text-sm border border-[#0D0D12]/20 dark:border-white/20 bg-zinc-50 dark:bg-[#0B0912] outline-none focus:border-[#0080FF]"
                  >
                    {!MAKEUP_TYPES.includes(profile.appearance.makeupFacialHair) && (
                      <option value="__custom__">Custom: {profile.appearance.makeupFacialHair}</option>
                    )}
                    {MAKEUP_TYPES.map((m) => (
                      <option key={m} value={m}>
                        {m}
                      </option>
                    ))}
                  </select>
                  <input
                    type="text"
                    value={profile.appearance.makeupFacialHair}
                    onChange={(e) => updateAppearance('makeupFacialHair', e.target.value)}
                    placeholder="Or type any custom makeup / style label..."
                    className="mt-1.5 w-full px-3 py-1.5 rounded-lg font-mono text-xs border border-[#0D0D12]/15 dark:border-white/15 bg-white dark:bg-[#14101E] outline-none focus:border-[#FF00FF]"
                  />
                </div>

                {/* Cheek Blush, Eyeshadow, Lips & Nails */}
                <div className="md:col-span-2 grid grid-cols-1 sm:grid-cols-2 gap-3.5 pt-2 border-t border-[#0D0D12]/10 dark:border-white/10">
                  <div className="sm:col-span-2 text-xs font-black uppercase tracking-wider text-[#C25600] dark:text-[#FF9E3D]">
                    Cheeks, Eyeshadow, Lips &amp; Nails Colors
                  </div>
                  <ColorPickerControl
                    label="Cheek Blush Color"
                    value={profile.appearance.blushColor || ''}
                    onChange={(val) => updateAppearance('blushColor', val)}
                    presetMap={OUTFIT_COLOR_MAP}
                    swatches={LIP_BLUSH_SWATCHES}
                    defaultFallback="#FF7BA8"
                    allowClear
                    compact
                  />
                  <ColorPickerControl
                    label="Makeup / Eyeshadow Color"
                    value={profile.appearance.makeupColor || ''}
                    onChange={(val) => updateAppearance('makeupColor', val)}
                    presets={OUTFIT_COLORS}
                    presetMap={OUTFIT_COLOR_MAP}
                    swatches={UNIVERSAL_COLOR_SWATCHES}
                    defaultFallback="#FF00FF"
                    allowClear
                    compact
                  />
                  <ColorPickerControl
                    label="Lipstick / Lip Gloss Color"
                    value={profile.appearance.makeupSecondaryColor || ''}
                    onChange={(val) => updateAppearance('makeupSecondaryColor', val)}
                    presets={OUTFIT_COLORS}
                    presetMap={OUTFIT_COLOR_MAP}
                    swatches={LIP_BLUSH_SWATCHES}
                    defaultFallback="#D50032"
                    allowClear
                    compact
                  />
                  <ColorPickerControl
                    label="Nails / Manicure Color"
                    value={profile.appearance.nailColor || ''}
                    onChange={(val) => updateAppearance('nailColor', val)}
                    presetMap={OUTFIT_COLOR_MAP}
                    swatches={LIP_BLUSH_SWATCHES}
                    defaultFallback="#FF4D94"
                    allowClear
                    compact
                  />
                </div>

                <MetricSizingControl
                  bodySize={profile.appearance.bodySize || BODY_SIZES[3]}
                  bodyShape={profile.appearance.bodyShape || BODY_SHAPES[0]}
                  bodyType={profile.appearance.bodyType || BODY_TYPES[0]}
                  heightStr={profile.appearance.height}
                  heightCm={profile.appearance.heightCm}
                  metricSizing={profile.appearance.metricSizing}
                  facialAdjustments={profile.appearance.facialAdjustments}
                  onChangeMetric={(nextHeightLabel, nextHeightCm, nextMetrics) => {
                    setProfile((prev) => ({
                      ...prev,
                      appearance: {
                        ...prev.appearance,
                        height: nextHeightLabel,
                        heightCm: nextHeightCm,
                        metricSizing: nextMetrics,
                      },
                    }));
                  }}
                  onChangeFacialAdjustments={(nextFace) => {
                    setProfile((prev) => ({
                      ...prev,
                      appearance: {
                        ...prev.appearance,
                        facialAdjustments: nextFace,
                      },
                    }));
                  }}
                />
              </div>
            )}

            {/* Tab 2: Wardrobe & Props */}
            {activeTab === 'wardrobe' && (
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4 sm:gap-5 p-4 sm:p-6 rounded-3xl zepeto-card border border-[#0D0D12]/12 dark:border-white/15 cn-shadow">
                <div className="md:col-span-2">
                  <label className="text-xs font-bold uppercase tracking-wider block mb-2">
                    Broadcast Outfit ({OUTFITS.length} Types — Tailored to Any Body)
                  </label>
                  <select
                    value={OUTFITS.includes(profile.outfit.outfit) ? profile.outfit.outfit : '__custom__'}
                    onChange={(e) => {
                      if (e.target.value !== '__custom__') updateOutfit('outfit', e.target.value);
                    }}
                    className="w-full p-3 rounded-xl font-mono text-sm border border-[#0D0D12]/20 dark:border-white/20 bg-zinc-50 dark:bg-[#0B0912] outline-none focus:border-[#0080FF]"
                  >
                    {!OUTFITS.includes(profile.outfit.outfit) && (
                      <option value="__custom__">Custom: {profile.outfit.outfit}</option>
                    )}
                    {OUTFITS.map((o) => (
                      <option key={o} value={o}>
                        {o}
                      </option>
                    ))}
                  </select>
                  <input
                    type="text"
                    value={profile.outfit.outfit}
                    onChange={(e) => updateOutfit('outfit', e.target.value)}
                    placeholder="Or type any custom outfit name..."
                    className="mt-1.5 w-full px-3 py-1.5 rounded-lg font-mono text-xs border border-[#0D0D12]/15 dark:border-white/15 bg-white dark:bg-[#14101E] outline-none focus:border-[#FF00FF]"
                  />
                </div>

                <div className="md:col-span-2 grid grid-cols-1 sm:grid-cols-2 gap-3.5">
                  <ColorPickerControl
                    label="Outfit Top / Main Color"
                    value={profile.outfit.outfitColor}
                    onChange={(val) => updateOutfit('outfitColor', val)}
                    presets={OUTFIT_COLORS}
                    presetMap={OUTFIT_COLOR_MAP}
                    swatches={UNIVERSAL_COLOR_SWATCHES}
                    defaultFallback="#FF00FF"
                    compact
                  />
                  <ColorPickerControl
                    label="Outfit Stripe / Accent Color"
                    value={profile.outfit.outfitAccentColor || ''}
                    onChange={(val) => updateOutfit('outfitAccentColor', val)}
                    presets={OUTFIT_COLORS}
                    presetMap={OUTFIT_COLOR_MAP}
                    swatches={UNIVERSAL_COLOR_SWATCHES}
                    defaultFallback="#0D0D12"
                    allowClear
                    compact
                  />
                  <ColorPickerControl
                    label="Bottoms (Pants / Skirt / Shorts)"
                    value={profile.outfit.bottomsColor || ''}
                    onChange={(val) => updateOutfit('bottomsColor', val)}
                    presets={OUTFIT_COLORS}
                    presetMap={OUTFIT_COLOR_MAP}
                    swatches={UNIVERSAL_COLOR_SWATCHES}
                    defaultFallback="#1E40AF"
                    allowClear
                    compact
                  />
                  <ColorPickerControl
                    label="Socks / Stockings Color"
                    value={profile.outfit.socksColor || ''}
                    onChange={(val) => updateOutfit('socksColor', val)}
                    presets={OUTFIT_COLORS}
                    presetMap={OUTFIT_COLOR_MAP}
                    swatches={UNIVERSAL_COLOR_SWATCHES}
                    defaultFallback="#F8FAFC"
                    allowClear
                    compact
                  />
                  <div className="sm:col-span-2">
                    <ColorPickerControl
                      label="Shoes / Heels / Boots / Sneakers Color"
                      value={profile.outfit.shoeColor || ''}
                      onChange={(val) => updateOutfit('shoeColor', val)}
                      presets={OUTFIT_COLORS}
                      presetMap={OUTFIT_COLOR_MAP}
                      swatches={UNIVERSAL_COLOR_SWATCHES}
                      defaultFallback="#241E33"
                      allowClear
                      compact
                    />
                  </div>
                </div>

                <div>
                  <label className="text-xs font-bold uppercase tracking-wider block mb-2">
                    Eyewear
                  </label>
                  <select
                    value={EYEWEAR.includes(profile.outfit.eyewear) ? profile.outfit.eyewear : '__custom__'}
                    onChange={(e) => {
                      if (e.target.value !== '__custom__') updateOutfit('eyewear', e.target.value);
                    }}
                    className="w-full p-3 rounded-xl font-mono text-sm border border-[#0D0D12]/20 dark:border-white/20 bg-zinc-50 dark:bg-[#0B0912] outline-none focus:border-[#0080FF]"
                  >
                    {!EYEWEAR.includes(profile.outfit.eyewear) && (
                      <option value="__custom__">Custom: {profile.outfit.eyewear}</option>
                    )}
                    {EYEWEAR.map((ew) => (
                      <option key={ew} value={ew}>
                        {ew}
                      </option>
                    ))}
                  </select>
                  <input
                    type="text"
                    value={profile.outfit.eyewear}
                    onChange={(e) => updateOutfit('eyewear', e.target.value)}
                    placeholder="Or type custom eyewear..."
                    className="mt-1.5 w-full px-3 py-1.5 rounded-lg font-mono text-xs border border-[#0D0D12]/15 dark:border-white/15 bg-white dark:bg-[#14101E] outline-none focus:border-[#FF00FF]"
                  />
                </div>

                <div>
                  <label className="text-xs font-bold uppercase tracking-wider block mb-2">
                    Headwear / Crown
                  </label>
                  <select
                    value={HEADWEAR.includes(profile.outfit.headwear) ? profile.outfit.headwear : '__custom__'}
                    onChange={(e) => {
                      if (e.target.value !== '__custom__') updateOutfit('headwear', e.target.value);
                    }}
                    className="w-full p-3 rounded-xl font-mono text-sm border border-[#0D0D12]/20 dark:border-white/20 bg-zinc-50 dark:bg-[#0B0912] outline-none focus:border-[#0080FF]"
                  >
                    {!HEADWEAR.includes(profile.outfit.headwear) && (
                      <option value="__custom__">Custom: {profile.outfit.headwear}</option>
                    )}
                    {HEADWEAR.map((hw) => (
                      <option key={hw} value={hw}>
                        {hw}
                      </option>
                    ))}
                  </select>
                  <input
                    type="text"
                    value={profile.outfit.headwear}
                    onChange={(e) => updateOutfit('headwear', e.target.value)}
                    placeholder="Or type custom headwear..."
                    className="mt-1.5 w-full px-3 py-1.5 rounded-lg font-mono text-xs border border-[#0D0D12]/15 dark:border-white/15 bg-white dark:bg-[#14101E] outline-none focus:border-[#FF00FF]"
                  />
                </div>

                <ColorPickerControl
                  label="Eyewear Color (All Colors)"
                  value={profile.outfit.eyewearColor || ''}
                  onChange={(val) => updateOutfit('eyewearColor', val)}
                  presets={OUTFIT_COLORS}
                  presetMap={OUTFIT_COLOR_MAP}
                  swatches={UNIVERSAL_COLOR_SWATCHES}
                  defaultFallback="#111111"
                  allowClear
                />

                <ColorPickerControl
                  label="Headwear Color (All Colors)"
                  value={profile.outfit.headwearColor || ''}
                  onChange={(val) => updateOutfit('headwearColor', val)}
                  presets={OUTFIT_COLORS}
                  presetMap={OUTFIT_COLOR_MAP}
                  swatches={UNIVERSAL_COLOR_SWATCHES}
                  defaultFallback="#FF00FF"
                  allowClear
                />

                <div className="md:col-span-2 p-4 sm:p-5 rounded-2xl border border-[#0D0D12]/12 dark:border-white/15 bg-zinc-50/80 dark:bg-[#0B0912]/70 space-y-4">
                  <div className="flex items-center gap-2.5">
                    <div className="w-8 h-8 rounded-xl bg-[#0068D6] text-white border border-[#0D0D12]/20 flex items-center justify-center shrink-0">
                      <ImageIcon className="w-4 h-4" />
                    </div>
                    <div>
                      <label className="text-xs font-bold uppercase tracking-wider block">
                        Stage &amp; Portrait Background Type (All Backgrounds)
                      </label>
                      <p className="text-[11px] opacity-65">
                        Pick any cartoon world, broadcast stage, skyline, space, beach, or clean studio background with custom dual colors.
                      </p>
                    </div>
                  </div>

                  <select
                    value={profile.outfit.backdropStyle || BACKGROUND_STYLES[0]}
                    onChange={(e) => updateOutfit('backdropStyle', e.target.value)}
                    className="w-full p-3 rounded-xl font-mono text-sm border border-[#0D0D12]/20 dark:border-white/20 bg-white dark:bg-[#14101E] outline-none focus:border-[#0080FF]"
                  >
                    {BACKGROUND_STYLES.map((bgStyle) => (
                      <option key={bgStyle} value={bgStyle}>
                        {bgStyle}
                      </option>
                    ))}
                  </select>

                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    <ColorPickerControl
                      label="Background Primary Color (All Colors)"
                      value={profile.outfit.backdropColor || ''}
                      onChange={(val) => updateOutfit('backdropColor', val)}
                      presets={OUTFIT_COLORS}
                      presetMap={OUTFIT_COLOR_MAP}
                      swatches={UNIVERSAL_COLOR_SWATCHES}
                      defaultFallback="#FF00FF"
                      allowClear
                    />
                    <ColorPickerControl
                      label="Background Accent / Secondary Color"
                      value={profile.outfit.backdropSecondaryColor || ''}
                      onChange={(val) => updateOutfit('backdropSecondaryColor', val)}
                      presets={OUTFIT_COLORS}
                      presetMap={OUTFIT_COLOR_MAP}
                      swatches={UNIVERSAL_COLOR_SWATCHES}
                      defaultFallback="#FF8000"
                      allowClear
                    />
                  </div>
                </div>

                <div>
                  <label className="text-xs font-bold uppercase tracking-wider block mb-2">
                    Signature Hand Prop
                  </label>
                  <select
                    value={PROPS.includes(profile.outfit.prop) ? profile.outfit.prop : '__custom__'}
                    onChange={(e) => {
                      if (e.target.value !== '__custom__') updateOutfit('prop', e.target.value);
                    }}
                    className="w-full p-3 rounded-xl font-mono text-sm border border-[#0D0D12]/20 dark:border-white/20 bg-zinc-50 dark:bg-[#0B0912] outline-none focus:border-[#0080FF]"
                  >
                    {!PROPS.includes(profile.outfit.prop) && (
                      <option value="__custom__">Custom: {profile.outfit.prop}</option>
                    )}
                    {PROPS.map((pr) => (
                      <option key={pr} value={pr}>
                        {pr}
                      </option>
                    ))}
                  </select>
                  <input
                    type="text"
                    value={profile.outfit.prop}
                    onChange={(e) => updateOutfit('prop', e.target.value)}
                    placeholder="Or type any custom prop..."
                    className="mt-1.5 w-full px-3 py-1.5 rounded-lg font-mono text-xs border border-[#0D0D12]/15 dark:border-white/15 bg-white dark:bg-[#14101E] outline-none focus:border-[#FF00FF]"
                  />
                </div>

                <div>
                  <label className="text-xs font-bold uppercase tracking-wider block mb-2">
                    Honorary Studio Badge
                  </label>
                  <select
                    value={BADGES.includes(profile.outfit.badge) ? profile.outfit.badge : '__custom__'}
                    onChange={(e) => {
                      if (e.target.value !== '__custom__') updateOutfit('badge', e.target.value);
                    }}
                    className="w-full p-3 rounded-xl font-mono text-sm border border-[#0D0D12]/20 dark:border-white/20 bg-zinc-50 dark:bg-[#0B0912] outline-none focus:border-[#0080FF]"
                  >
                    {!BADGES.includes(profile.outfit.badge) && (
                      <option value="__custom__">Custom: {profile.outfit.badge}</option>
                    )}
                    {BADGES.map((bg) => (
                      <option key={bg} value={bg}>
                        {bg}
                      </option>
                    ))}
                  </select>
                  <input
                    type="text"
                    value={profile.outfit.badge}
                    onChange={(e) => updateOutfit('badge', e.target.value)}
                    placeholder="Or type any custom badge..."
                    className="mt-1.5 w-full px-3 py-1.5 rounded-lg font-mono text-xs border border-[#0D0D12]/15 dark:border-white/15 bg-white dark:bg-[#14101E] outline-none focus:border-[#FF00FF]"
                  />
                </div>

                <div className="md:col-span-2">
                  <ColorPickerControl
                    label="Hand Prop Color"
                    value={profile.outfit.propColor || ''}
                    onChange={(val) => updateOutfit('propColor', val)}
                    presets={OUTFIT_COLORS}
                    presetMap={OUTFIT_COLOR_MAP}
                    swatches={UNIVERSAL_COLOR_SWATCHES}
                    defaultFallback="#FFD400"
                    allowClear
                    compact
                  />
                </div>
              </div>
            )}

            {/* Tab 3: Skills & Stats */}
            {activeTab === 'skills' && (
              <div className="p-4 sm:p-6 rounded-3xl zepeto-card border border-[#0D0D12]/12 dark:border-white/15 space-y-5 cn-shadow">
                <p className="text-xs font-bold opacity-60 uppercase tracking-wider border-b border-[#0D0D12]/12 dark:border-white/15 pb-2">
                  Talent Skill Metrics (Influences Studio Ratings &amp; Payout)
                </p>

                {[
                  { key: 'charisma', label: 'Charisma & Stage Presence' },
                  { key: 'humor', label: 'Humor & Wit' },
                  { key: 'dramatics', label: 'Dramatics & Emotion' },
                  { key: 'intelligence', label: 'Intelligence & Fast Recall' },
                  { key: 'musicality', label: 'Musicality & Rhythm' },
                  { key: 'stunts', label: 'Stunts & Athletic Energy' },
                ].map((skill) => {
                  const val = (profile.skills as any)[skill.key];
                  return (
                    <div key={skill.key} className="space-y-2">
                      <div className="flex justify-between items-center text-xs font-bold uppercase tracking-wider">
                        <span>{skill.label}</span>
                        <span className="font-bebas text-2xl tabular-nums">{val} / 100</span>
                      </div>
                      <div className="flex items-center gap-4">
                        <input
                          type="range"
                          min="1"
                          max="100"
                          value={val}
                          onChange={(e) => updateSkill(skill.key as any, parseInt(e.target.value))}
                          className="w-full h-3 bg-zinc-200 dark:bg-zinc-800 rounded-full appearance-none cursor-pointer accent-[#FF00FF]"
                        />
                        <button
                          type="button"
                          onClick={() => updateSkill(skill.key as any, val + 5)}
                          className="px-3 py-1 rounded-xl bg-[#0068D6] text-white border border-[#0068D6] font-bebas text-lg hover:bg-[#FF8000] hover:text-[#0D0D12] hover:border-[#0D0D12]/20 transition-colors whitespace-nowrap"
                        >
                          +5 Train
                        </button>
                      </div>
                    </div>
                  );
                })}
              </div>
            )}

            {/* Tab 4: Contract & Personality */}
            {activeTab === 'contract' && (
              <div className="p-4 sm:p-6 rounded-3xl zepeto-card border border-[#0D0D12]/12 dark:border-white/15 space-y-6 cn-shadow">
                <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
                  <div>
                    <label className="text-xs font-bold uppercase tracking-wider block mb-2">
                      Preferred Broadcast Genre
                    </label>
                    <select
                      value={profile.contract.preferredGenre}
                      onChange={(e) => updateContract('preferredGenre', e.target.value)}
                      className="w-full p-3 rounded-xl font-mono text-sm border border-[#0D0D12]/20 dark:border-white/20 bg-zinc-50 dark:bg-[#0B0912] outline-none focus:border-[#0080FF]"
                    >
                      {SHOW_GENRES.map((sg) => (
                        <option key={sg} value={sg}>
                          {sg}
                        </option>
                      ))}
                    </select>
                  </div>

                  <div>
                    <label className="text-xs font-bold uppercase tracking-wider block mb-2">
                      Personality Trait
                    </label>
                    <select
                      value={profile.contract.personalityTrait}
                      onChange={(e) => updateContract('personalityTrait', e.target.value)}
                      className="w-full p-3 rounded-xl font-mono text-sm border border-[#0D0D12]/20 dark:border-white/20 bg-zinc-50 dark:bg-[#0B0912] outline-none focus:border-[#0080FF]"
                    >
                      {PERSONALITY_TRAITS.map((pt) => (
                        <option key={pt} value={pt}>
                          {pt}
                        </option>
                      ))}
                    </select>
                  </div>

                  <div>
                    <label className="text-xs font-bold uppercase tracking-wider block mb-2">
                      Signature Catchphrase
                    </label>
                    <input
                      value={profile.contract.catchphrase}
                      onChange={(e) => updateContract('catchphrase', e.target.value)}
                      className="w-full p-3 rounded-xl font-mono text-sm border border-[#0D0D12]/20 dark:border-white/20 bg-zinc-50 dark:bg-[#0B0912] outline-none focus:border-[#FF00FF]"
                      placeholder="e.g. And so the day is saved!"
                    />
                  </div>

                  <div>
                    <label className="text-xs font-bold uppercase tracking-wider block mb-2">
                      Signature Move Pose
                    </label>
                    <select
                      value={profile.contract.signatureMove}
                      onChange={(e) => updateContract('signatureMove', e.target.value)}
                      className="w-full p-3 rounded-xl font-mono text-sm border border-[#0D0D12]/20 dark:border-white/20 bg-zinc-50 dark:bg-[#0B0912] outline-none focus:border-[#0080FF]"
                    >
                      {SIGNATURE_MOVES.map((sm) => (
                        <option key={sm} value={sm}>
                          {sm}
                        </option>
                      ))}
                    </select>
                  </div>

                  <div>
                    <label className="text-xs font-bold uppercase tracking-wider block mb-2">
                      Voice Tone &amp; Accent
                    </label>
                    <select
                      value={profile.contract.voiceTone}
                      onChange={(e) => updateContract('voiceTone', e.target.value)}
                      className="w-full p-3 rounded-xl font-mono text-sm border border-[#0D0D12]/20 dark:border-white/20 bg-zinc-50 dark:bg-[#0B0912] outline-none focus:border-[#0080FF]"
                    >
                      {VOICE_TONES.map((vt) => (
                        <option key={vt} value={vt}>
                          {vt}
                        </option>
                      ))}
                    </select>
                  </div>

                  <div>
                    <label className="text-xs font-bold uppercase tracking-wider block mb-2">
                      Target Fanbase
                    </label>
                    <select
                      value={profile.contract.fanbaseDemographic}
                      onChange={(e) => updateContract('fanbaseDemographic', e.target.value)}
                      className="w-full p-3 rounded-xl font-mono text-sm border border-[#0D0D12]/20 dark:border-white/20 bg-zinc-50 dark:bg-[#0B0912] outline-none focus:border-[#0080FF]"
                    >
                      {FANBASE_DEMOGRAPHICS.map((fd) => (
                        <option key={fd} value={fd}>
                          {fd}
                        </option>
                      ))}
                    </select>
                  </div>
                </div>

                <div className="pt-4 border-t border-[#0D0D12]/12 dark:border-white/15">
                  <label className="text-xs font-bold uppercase tracking-wider block mb-3">
                    Contract Perks &amp; Clauses
                  </label>
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                    {CONTRACT_PERKS.map((perk) => {
                      const isSelected = profile.contract.perks.includes(perk);
                      return (
                        <button
                          key={perk}
                          type="button"
                          onClick={() => togglePerk(perk)}
                          className={`p-3 rounded-xl text-left border text-xs font-bold flex items-center justify-between transition-colors ${
                            isSelected
                              ? 'bg-[#FF00FF] text-[#0D0D12] border-[#0D0D12]/25'
                              : 'bg-zinc-50 dark:bg-[#0B0912] border-[#0D0D12]/15 dark:border-white/15'
                          }`}
                        >
                          <span>{perk}</span>
                          {isSelected && <CheckCircle2 className="w-4 h-4 shrink-0" />}
                        </button>
                      );
                    })}
                  </div>

                  {/* Unlimited Custom Contract Perks */}
                  <div className="mt-4 pt-3 border-t border-[#0D0D12]/10 dark:border-white/10 space-y-2">
                    <label className="text-[11px] font-bold uppercase tracking-wider block opacity-75">
                      Add Unlimited Custom Perks
                    </label>
                    <div className="flex gap-2">
                      <input
                        type="text"
                        value={customPerkInput}
                        onChange={(e) => setCustomPerkInput(e.target.value)}
                        onKeyDown={(e) => {
                          if (e.key === 'Enter') {
                            e.preventDefault();
                            const trimmed = customPerkInput.trim();
                            if (trimmed && !profile.contract.perks.includes(trimmed)) {
                              updateContract('perks', [...profile.contract.perks, trimmed]);
                              setCustomPerkInput('');
                            }
                          }
                        }}
                        placeholder="Type any custom perk or trait clause..."
                        className="flex-1 px-3 py-2 rounded-xl font-mono text-xs border border-[#0D0D12]/20 dark:border-white/20 bg-zinc-50 dark:bg-[#0B0912] outline-none focus:border-[#00E038]"
                      />
                      <button
                        type="button"
                        onClick={() => {
                          const trimmed = customPerkInput.trim();
                          if (trimmed && !profile.contract.perks.includes(trimmed)) {
                            updateContract('perks', [...profile.contract.perks, trimmed]);
                            setCustomPerkInput('');
                          }
                        }}
                        className="px-4 py-2 rounded-xl bg-[#00E038] text-[#0D0D12] font-bold text-xs cursor-pointer hover:brightness-105 whitespace-nowrap"
                      >
                        + Add Perk
                      </button>
                    </div>
                    {profile.contract.perks.filter((p) => !CONTRACT_PERKS.includes(p)).length > 0 && (
                      <div className="flex flex-wrap gap-1.5 pt-1">
                        {profile.contract.perks
                          .filter((p) => !CONTRACT_PERKS.includes(p))
                          .map((perk) => (
                            <button
                              key={perk}
                              type="button"
                              onClick={() => togglePerk(perk)}
                              className="px-2.5 py-1 rounded-lg bg-[#0080FF]/15 border border-[#0080FF]/40 text-xs font-bold flex items-center gap-1.5 cursor-pointer hover:bg-red-500/15 hover:border-red-500"
                              title="Click to remove"
                            >
                              <span>{perk}</span>
                              <span className="opacity-70">×</span>
                            </button>
                          ))}
                      </div>
                    )}
                  </div>
                </div>
              </div>
            )}

            {/* Tab 5: AI Stylist */}
            {activeTab === 'ai' && (
              <div className="p-4 sm:p-6 rounded-3xl zepeto-card border border-[#0D0D12]/12 dark:border-white/15 space-y-6 cn-shadow">
                <div className="flex items-center gap-3">
                  <Wand2 className="w-7 h-7 text-[#B800B8] dark:text-[#FF5CFF]" />
                  <div>
                    <h3 className="font-bebas text-3xl">AI Talent Generator &amp; Stylist</h3>
                    <p className="text-xs opacity-70">
                      Synthesize an original star concept or ask for personalized styling advice.
                    </p>
                  </div>
                </div>

                <div className="p-4 rounded-2xl border border-[#0D0D12]/12 dark:border-white/15 bg-zinc-50/80 dark:bg-[#0B0912]/70 space-y-3">
                  <label className="text-xs font-bold uppercase tracking-wider block">
                    Character Concept Prompt
                  </label>
                  <input
                    value={aiPrompt}
                    onChange={(e) => setAiPrompt(e.target.value)}
                    placeholder="e.g. A fearless Townsville reporter with teal hair and a golden pompadour..."
                    className="w-full p-3 rounded-xl font-mono text-sm border border-[#0D0D12]/20 dark:border-white/20 bg-white dark:bg-[#14101E] outline-none focus:border-[#FF00FF]"
                  />
                  <button
                    type="button"
                    disabled={isGeneratingAi}
                    onClick={handleAiGenerate}
                    className="w-full py-3.5 rounded-xl bg-[#FF00FF] text-[#0D0D12] font-bebas text-2xl border border-[#0D0D12]/20 hover:bg-[#FF8000] transition-colors disabled:opacity-50 flex items-center justify-center gap-2.5"
                  >
                    <Bot className="w-6 h-6" />
                    <span>
                      {isGeneratingAi ? 'Synthesizing Character...' : 'Generate AI Character'}
                    </span>
                  </button>
                  {aiError && (
                    <div className="p-3 rounded-xl border border-[#FF8000] bg-[#FF8000]/10 text-[#C25600] dark:text-[#FF9E3D] text-xs font-medium flex items-start gap-2">
                      <AlertCircle className="w-4 h-4 shrink-0 mt-0.5" />
                      <span>{aiError}</span>
                    </div>
                  )}
                </div>

                <div className="p-5 rounded-2xl border border-[#0080FF] bg-[#14101E] text-white space-y-3">
                  <div className="flex justify-between items-center">
                    <span className="font-bebas text-2xl text-[#4DA6FF]">Stylist Critique</span>
                    <button
                      type="button"
                      disabled={isLoadingAdvice}
                      onClick={handleAskStylist}
                      className="px-4 py-1.5 rounded-xl bg-[#00E038] text-[#0D0D12] font-bebas text-lg hover:bg-[#FF8000] transition-colors disabled:opacity-50"
                    >
                      {isLoadingAdvice ? 'Consulting...' : 'Ask Stylist Advice'}
                    </button>
                  </div>
                  <p className="text-xs font-mono leading-relaxed text-zinc-300">
                    {stylistAdvice ||
                      "Click 'Ask Stylist Advice' to get tailored styling tips for prime-time ratings!"}
                  </p>
                </div>
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};
