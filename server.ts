import path from 'path';
import dns from 'dns/promises';
import net from 'net';
import express from 'express';
import type { Request, Response } from 'express';
import { createServer as createViteServer } from 'vite';
import { GoogleGenAI, Type } from '@google/genai';
import {
  GENDERS,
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
} from './src/data/characterOptions.ts';
import {
  SKIN_UNDERTONES,
  SKINTONE_CHART_LEVELS,
} from './src/data/skintoneChart.ts';

const PORT = 3000;
const MAX_IMAGE_BYTES = 8 * 1024 * 1024; // 8 MB

function getGeminiClient(): GoogleGenAI {
  const apiKey = process.env.GEMINI_API_KEY?.trim();
  if (!apiKey) {
    throw Object.assign(
      new Error('GEMINI_API_KEY is not configured in Settings > Secrets.'),
      { status: 503 }
    );
  }
  return new GoogleGenAI({
    apiKey,
    httpOptions: {
      headers: {
        'User-Agent': 'aistudio-build',
      },
    },
  });
}

function isPrivateOrReservedIp(ip: string): boolean {
  const normalized = ip.toLowerCase();
  if (net.isIPv4(normalized)) {
    const parts = normalized.split('.').map(Number);
    const [a, b] = parts;
    if (a === 0 || a === 10 || a === 127) return true;
    if (a === 169 && b === 254) return true;
    if (a === 172 && b >= 16 && b <= 31) return true;
    if (a === 192 && b === 168) return true;
    if (a === 100 && b >= 64 && b <= 127) return true;
    if (a >= 224) return true;
    return false;
  }
  if (net.isIPv6(normalized)) {
    if (normalized === '::1' || normalized === '::') return true;
    if (normalized.startsWith('fe80:') || normalized.startsWith('fc') || normalized.startsWith('fd')) {
      return true;
    }
    if (normalized.startsWith('::ffff:')) {
      return isPrivateOrReservedIp(normalized.slice(7));
    }
    return false;
  }
  return true;
}

async function assertSafePublicUrl(rawUrl: string): Promise<URL> {
  let parsed: URL;
  try {
    parsed = new URL(rawUrl.trim());
  } catch {
    throw Object.assign(new Error('Invalid image URL format.'), { status: 400 });
  }

  if (parsed.protocol !== 'http:' && parsed.protocol !== 'https:') {
    throw Object.assign(new Error('Only http:// and https:// image URLs are supported.'), {
      status: 400,
    });
  }

  const host = parsed.hostname.toLowerCase();
  if (
    !host ||
    host === 'localhost' ||
    host.endsWith('.localhost') ||
    host.endsWith('.local') ||
    host.endsWith('.internal')
  ) {
    throw Object.assign(new Error('Local or private network URLs cannot be fetched.'), {
      status: 400,
    });
  }

  if (net.isIP(host)) {
    if (isPrivateOrReservedIp(host)) {
      throw Object.assign(new Error('Private IP addresses cannot be fetched.'), { status: 400 });
    }
    return parsed;
  }

  let resolved: Array<{ address: string }>;
  try {
    resolved = await dns.lookup(host, { all: true });
  } catch {
    throw Object.assign(new Error('Could not resolve image host.'), { status: 400 });
  }

  if (!resolved.length || resolved.some((entry) => isPrivateOrReservedIp(entry.address))) {
    throw Object.assign(new Error('Host resolves to a restricted network address.'), {
      status: 400,
    });
  }

  return parsed;
}

async function fetchRemoteImageAsBase64(
  rawUrl: string
): Promise<{ data: string; mimeType: string }> {
  let currentUrl = await assertSafePublicUrl(rawUrl);

  for (let hops = 0; hops < 4; hops++) {
    const res = await fetch(currentUrl.toString(), {
      method: 'GET',
      redirect: 'manual',
      signal: AbortSignal.timeout(10000),
      headers: {
        Accept: 'image/avif,image/webp,image/png,image/jpeg,image/gif,*/*;q=0.8',
        'User-Agent': 'MyTVStar-ImageReader/1.0',
      },
    });

    if (res.status >= 300 && res.status < 400) {
      const location = res.headers.get('location');
      if (!location) {
        throw Object.assign(new Error('Image redirect missing destination URL.'), { status: 400 });
      }
      currentUrl = await assertSafePublicUrl(new URL(location, currentUrl).toString());
      continue;
    }

    if (!res.ok) {
      throw Object.assign(
        new Error(`Unable to fetch image URL (HTTP ${res.status}). Try copying or saving the image file instead.`),
        { status: 400 }
      );
    }

    const contentType = (res.headers.get('content-type') || '').split(';')[0].trim().toLowerCase();
    const supportedMimes = new Set([
      'image/png',
      'image/jpeg',
      'image/jpg',
      'image/webp',
      'image/gif',
    ]);
    if (!supportedMimes.has(contentType)) {
      throw Object.assign(
        new Error(
          `URL did not return a supported image (received ${contentType || 'unknown'}). Use PNG, JPG, WEBP, or GIF, or paste/upload the image directly.`
        ),
        { status: 400 }
      );
    }

    const arrayBuf = await res.arrayBuffer();
    if (arrayBuf.byteLength === 0 || arrayBuf.byteLength > MAX_IMAGE_BYTES) {
      throw Object.assign(new Error('Image must be non-empty and under 8 MB.'), { status: 400 });
    }

    return {
      data: Buffer.from(arrayBuf).toString('base64'),
      mimeType: contentType === 'image/jpg' ? 'image/jpeg' : contentType,
    };
  }

  throw Object.assign(new Error('Too many redirects while fetching image URL.'), { status: 400 });
}

function parseImageDataUrl(dataUrl: string): { data: string; mimeType: string } {
  const match = dataUrl.match(/^data:(image\/(?:png|jpeg|jpg|webp|gif));base64,([A-Za-z0-9+/=]+)$/i);
  if (!match) {
    throw Object.assign(
      new Error('Unsupported image file format. Please upload or paste a PNG, JPG, WEBP, or GIF image.'),
      { status: 400 }
    );
  }
  const mimeType = match[1].toLowerCase() === 'image/jpg' ? 'image/jpeg' : match[1].toLowerCase();
  const base64 = match[2];
  const byteLen = Buffer.byteLength(base64, 'base64');
  if (byteLen === 0 || byteLen > MAX_IMAGE_BYTES) {
    throw Object.assign(new Error('Uploaded image must be under 8 MB.'), { status: 400 });
  }
  return { data: base64, mimeType };
}

function sendApiError(res: Response, err: unknown) {
  const anyErr = err as { status?: number; message?: string };
  const status = typeof anyErr?.status === 'number' && anyErr.status >= 400 ? anyErr.status : 500;
  const message =
    anyErr?.message || 'Unexpected error communicating with Gemini AI service.';
  res.status(status).json({ error: message });
}

async function startServer() {
  const app = express();
  app.use(express.json({ limit: '12mb' }));

  app.post('/api/ai/analyze-photo', async (req: Request, res: Response) => {
    try {
      const { imageDataUrl, imageUrl } = req.body || {};

      let imagePayload: { data: string; mimeType: string };
      if (typeof imageDataUrl === 'string' && imageDataUrl.trim()) {
        imagePayload = parseImageDataUrl(imageDataUrl.trim());
      } else if (typeof imageUrl === 'string' && imageUrl.trim()) {
        if (imageUrl.trim().startsWith('data:image/')) {
          imagePayload = parseImageDataUrl(imageUrl.trim());
        } else {
          imagePayload = await fetchRemoteImageAsBase64(imageUrl.trim());
        }
      } else {
        res.status(400).json({
          error: 'Please upload an image file, paste an image from clipboard, or provide an image URL.',
        });
        return;
      }

      const ai = getGeminiClient();
      const prompt = `Analyze the person or character in this photo to configure a character in the TV Star simulator (proprietary ZEPETO × Cartoon Network hybrid art style with realistic human body proportions and apparel-optimized anatomy).
Classify and extract every visual attribute carefully:
- raceEthnicity: MUST be the closest match from this exact humanphenotypes.net taxonomy list: ${RACES_ETHNICITIES.join(', ')}.
- raceMix: If the subject appears mixed-race or multiracial, provide an array of 2-4 objects { phenotype, percentage } using exact humanphenotypes.net basic types summing to 100 (e.g. [{"phenotype":"Congolid","percentage":50},{"phenotype":"Sinid","percentage":50}]). If single-phenotype, return an empty array [].
- gender: MUST be one of: ${GENDERS.join(', ')}.
- bodyShape: MUST be one of: ${BODY_SHAPES.join(', ')}.
- bodySize: MUST be one of: ${BODY_SIZES.join(', ')}.
- bodyType: MUST be one of: ${BODY_TYPES.join(', ')}.
- heightCm: Estimated height in centimeters as an integer between 120 and 200.
- height: MUST be one of: ${HEIGHTS.join(', ')}.
- avatarStyle: MUST ALWAYS BE "${PROPRIETARY_AVATAR_STYLE}" (the exclusive proprietary character design of this game combining ZEPETO and 1990s–2000s Cartoon Network shows).
- faceShape: Closest match from: ${FACE_SHAPES.join(', ')}.
- hairStyle: MUST be the closest silhouette from: ${HAIR_STYLES.join(', ')}.
- hairLengthCm: Estimated hairstyle length in metric centimeters as an integer from 0 (shaved/bald) to 120 (floor-length hair).
- hairColor: Exact dominant hair color as a #RRGGBB hex string (or #000000/#FFFFFF/vibrant dyed color if visible).
- skinTone: Exact natural or stylized skin tone sampled from the subject's face/skin as a #RRGGBB hex string.
- skinToneCode: Closest depth code from Skintone Chart: ${SKINTONE_CHART_LEVELS.map((l) => l.label).join(', ')}.
- skinUndertone: Closest undertone from the 8 undertones: ${SKIN_UNDERTONES.join(', ')}.
- eyeShape: Closest match from: ${EYE_SHAPES.join(', ')}.
- eyelidType: MUST be one of: ${EYELID_TYPES.join(', ')} (compatible with ANY eye shape).
- eyeColor: Exact iris/eye color as a #RRGGBB hex string.
- secondaryEyeColor: Empty string "" unless heterochromia is clearly visible, in which case return #RRGGBB for the right eye.
- noseShape: Closest match from: ${NOSE_SHAPES.join(', ')}.
- mouthShape: Closest match from: ${MOUTH_SHAPES.join(', ')}.
- expression: Closest match from: ${EXPRESSIONS.join(', ')}.
- facialHair: Closest match from: ${FACIAL_HAIR_STYLES.join(', ')}.
- makeupFacialHair: Closest match from: ${MAKEUP_FACIAL_HAIR.join(', ')}.
- makeupColor: Primary eyeshadow/blush/face-paint color as #RRGGBB hex string (or "" if natural clean look).
- makeupSecondaryColor: Lipstick or secondary makeup accent color as #RRGGBB hex string (or "" if natural clean look).
- outfit: Closest silhouette from: ${OUTFITS.join(', ')}.
- outfitColor: Primary clothing color as #RRGGBB hex string.
- outfitAccentColor: Secondary clothing color or belt/stripe color as #RRGGBB hex string.
- eyewear: Closest match from: ${EYEWEAR.join(', ')}.
- headwear: Closest match from: ${HEADWEAR.join(', ')}.
- backdropStyle: Closest background scene from: ${BACKGROUND_STYLES.join(', ')}.
- backdropColor: Dominant background color as #RRGGBB hex string.
- backdropSecondaryColor: Accent background color as #RRGGBB hex string.
- suggestedName: Creative TV star name inspired by the look (if unknown/non-celebrity, invent a fitting stage name).
- suggestedStageTitle: Short 2-4 word TV stage title.
- suggestedBio: Short 1-2 sentence charismatic TV star bio based on the look.
- analysisNotes: 1-2 sentences explaining the detected humanphenotypes.net phenotype classification, skin/hair/eye colors, build, and styling.`;

      const response = await ai.models.generateContent({
        model: 'gemini-4-hydrogen',
        contents: {
          parts: [
            { inlineData: imagePayload },
            { text: prompt },
          ],
        },
        config: {
          responseMimeType: 'application/json',
          responseSchema: {
            type: Type.OBJECT,
            properties: {
              gender: { type: Type.STRING },
              raceEthnicity: { type: Type.STRING },
              raceMix: {
                type: Type.ARRAY,
                items: {
                  type: Type.OBJECT,
                  properties: {
                    phenotype: { type: Type.STRING },
                    percentage: { type: Type.NUMBER },
                  },
                },
              },
              bodyShape: { type: Type.STRING },
              bodySize: { type: Type.STRING },
              bodyType: { type: Type.STRING },
              heightCm: { type: Type.NUMBER },
              height: { type: Type.STRING },
              avatarStyle: { type: Type.STRING },
              faceShape: { type: Type.STRING },
              hairStyle: { type: Type.STRING },
              hairLengthCm: { type: Type.NUMBER },
              hairColor: { type: Type.STRING },
              skinTone: { type: Type.STRING },
              skinToneCode: { type: Type.STRING },
              skinUndertone: { type: Type.STRING },
              eyeShape: { type: Type.STRING },
              eyelidType: { type: Type.STRING },
              eyeColor: { type: Type.STRING },
              secondaryEyeColor: { type: Type.STRING },
              noseShape: { type: Type.STRING },
              mouthShape: { type: Type.STRING },
              expression: { type: Type.STRING },
              facialHair: { type: Type.STRING },
              makeupFacialHair: { type: Type.STRING },
              makeupColor: { type: Type.STRING },
              makeupSecondaryColor: { type: Type.STRING },
              outfit: { type: Type.STRING },
              outfitColor: { type: Type.STRING },
              outfitAccentColor: { type: Type.STRING },
              eyewear: { type: Type.STRING },
              headwear: { type: Type.STRING },
              backdropStyle: { type: Type.STRING },
              backdropColor: { type: Type.STRING },
              backdropSecondaryColor: { type: Type.STRING },
              suggestedName: { type: Type.STRING },
              suggestedStageTitle: { type: Type.STRING },
              suggestedBio: { type: Type.STRING },
              analysisNotes: { type: Type.STRING },
            },
            required: [
              'gender',
              'raceEthnicity',
              'bodyShape',
              'bodySize',
              'bodyType',
              'height',
              'avatarStyle',
              'hairStyle',
              'hairColor',
              'skinTone',
              'eyeColor',
              'expression',
              'makeupFacialHair',
              'outfit',
              'outfitColor',
              'eyewear',
              'headwear',
              'analysisNotes',
            ],
          },
        },
      });

      const parsed = JSON.parse((response.text ?? '{}').trim());
      res.json(parsed);
    } catch (err) {
      sendApiError(res, err);
    }
  });

  app.post('/api/ai/generate-star', async (req: Request, res: Response) => {
    try {
      const { userPrompt } = req.body || {};
      const ai = getGeminiClient();

      const prompt = `Generate a complete, highly detailed TV Star character profile for a TV Studio broadcast game using ONLY our exclusive proprietary character design "${PROPRIETARY_AVATAR_STYLE}" (a hybrid between ZEPETO and 1990s & 2000s Cartoon Network shows) with real-life human body proportions and apparel-ready anatomy.
${typeof userPrompt === 'string' && userPrompt.trim() ? `User request preferences: "${userPrompt.trim()}".` : ''}
Use exact option values from these lists (for colors you may use named presets or #RRGGBB hex codes):
- gender: ${GENDERS.join(', ')}
- raceEthnicity (humanphenotypes.net): ${RACES_ETHNICITIES.join(', ')}
- raceMix: Optional array of 2-4 { phenotype, percentage } entries from humanphenotypes.net summing to 100 if creating a mixed-race star (or [] if single phenotype)
- bodyShape: ${BODY_SHAPES.join(', ')}
- bodySize: ${BODY_SIZES.join(', ')}
- bodyType: ${BODY_TYPES.join(', ')}
- heightCm: Integer height in metric centimeters between 120 and 200
- avatarStyle: MUST ALWAYS BE "${PROPRIETARY_AVATAR_STYLE}"
- faceShape: ${FACE_SHAPES.join(', ')}
- hairStyle: ${HAIR_STYLES.join(', ')}
- hairLengthCm: Integer hair length in metric centimeters between 0 and 120
- hairColor: ${HAIR_COLORS.join(', ')} or #RRGGBB hex
- skinTone: ${SKIN_TONES.join(', ')} or #RRGGBB hex
- skinToneCode: Skintone chart depth (${SKINTONE_CHART_LEVELS.map((l) => l.code).join(', ')})
- skinUndertone: ${SKIN_UNDERTONES.join(', ')}
- eyeShape: ${EYE_SHAPES.join(', ')}
- eyelidType: ${EYELID_TYPES.join(', ')}
- eyeColor: ${EYE_COLORS.join(', ')} or #RRGGBB hex
- noseShape: ${NOSE_SHAPES.join(', ')}
- mouthShape: ${MOUTH_SHAPES.join(', ')}
- expression: ${EXPRESSIONS.join(', ')}
- facialHair: ${FACIAL_HAIR_STYLES.join(', ')}
- makeupFacialHair: ${MAKEUP_FACIAL_HAIR.join(', ')}
- makeupColor: #RRGGBB hex color for eyeshadow/blush/paint (or "")
- makeupSecondaryColor: #RRGGBB hex color for lipstick/secondary accent (or "")
- height: ${HEIGHTS.join(', ')}
- outfit: ${OUTFITS.join(', ')}
- outfitColor: ${OUTFIT_COLORS.join(', ')} or #RRGGBB hex
- eyewear: ${EYEWEAR.join(', ')}
- headwear: ${HEADWEAR.join(', ')}
- prop: ${PROPS.join(', ')}
- badge: ${BADGES.join(', ')}
- backdropStyle: ${BACKGROUND_STYLES.join(', ')}
- backdropColor: ${OUTFIT_COLORS.join(', ')} or #RRGGBB hex
- backdropSecondaryColor: ${OUTFIT_COLORS.join(', ')} or #RRGGBB hex
- preferredGenre: ${SHOW_GENRES.join(', ')}
- personalityTrait: ${PERSONALITY_TRAITS.join(', ')}
- catchphrase: creative or from ${CATCHPHRASES.slice(0, 4).join(' | ')}
- signatureMove: ${SIGNATURE_MOVES.join(', ')}
- voiceTone: ${VOICE_TONES.join(', ')}
- fanbaseDemographic: ${FANBASE_DEMOGRAPHICS.join(', ')}
- perks (2-3 items): ${CONTRACT_PERKS.join(', ')}`;

      const response = await ai.models.generateContent({
        model: 'gemini-4-hydrogen',
        contents: prompt,
        config: {
          responseMimeType: 'application/json',
          responseSchema: {
            type: Type.OBJECT,
            properties: {
              name: { type: Type.STRING },
              stageTitle: { type: Type.STRING },
              bio: { type: Type.STRING },
              gender: { type: Type.STRING },
              raceEthnicity: { type: Type.STRING },
              raceMix: {
                type: Type.ARRAY,
                items: {
                  type: Type.OBJECT,
                  properties: {
                    phenotype: { type: Type.STRING },
                    percentage: { type: Type.NUMBER },
                  },
                },
              },
              bodyShape: { type: Type.STRING },
              bodySize: { type: Type.STRING },
              bodyType: { type: Type.STRING },
              heightCm: { type: Type.NUMBER },
              avatarStyle: { type: Type.STRING },
              faceShape: { type: Type.STRING },
              hairStyle: { type: Type.STRING },
              hairLengthCm: { type: Type.NUMBER },
              hairColor: { type: Type.STRING },
              skinTone: { type: Type.STRING },
              skinToneCode: { type: Type.STRING },
              skinUndertone: { type: Type.STRING },
              eyeShape: { type: Type.STRING },
              eyelidType: { type: Type.STRING },
              eyeColor: { type: Type.STRING },
              noseShape: { type: Type.STRING },
              mouthShape: { type: Type.STRING },
              expression: { type: Type.STRING },
              facialHair: { type: Type.STRING },
              makeupFacialHair: { type: Type.STRING },
              makeupColor: { type: Type.STRING },
              makeupSecondaryColor: { type: Type.STRING },
              height: { type: Type.STRING },
              outfit: { type: Type.STRING },
              outfitColor: { type: Type.STRING },
              outfitAccentColor: { type: Type.STRING },
              eyewear: { type: Type.STRING },
              headwear: { type: Type.STRING },
              prop: { type: Type.STRING },
              badge: { type: Type.STRING },
              backdropStyle: { type: Type.STRING },
              backdropColor: { type: Type.STRING },
              backdropSecondaryColor: { type: Type.STRING },
              charisma: { type: Type.NUMBER },
              humor: { type: Type.NUMBER },
              dramatics: { type: Type.NUMBER },
              intelligence: { type: Type.NUMBER },
              musicality: { type: Type.NUMBER },
              stunts: { type: Type.NUMBER },
              preferredGenre: { type: Type.STRING },
              personalityTrait: { type: Type.STRING },
              catchphrase: { type: Type.STRING },
              signatureMove: { type: Type.STRING },
              voiceTone: { type: Type.STRING },
              fanbaseDemographic: { type: Type.STRING },
              perks: { type: Type.ARRAY, items: { type: Type.STRING } },
              baseSalaryRate: { type: Type.NUMBER },
            },
            required: [
              'name',
              'stageTitle',
              'bio',
              'gender',
              'raceEthnicity',
              'bodyShape',
              'bodySize',
              'bodyType',
              'avatarStyle',
              'hairStyle',
              'hairColor',
              'skinTone',
              'eyeColor',
              'expression',
              'makeupFacialHair',
              'height',
              'outfit',
              'outfitColor',
              'eyewear',
              'headwear',
              'prop',
              'badge',
              'charisma',
              'humor',
              'dramatics',
              'intelligence',
              'musicality',
              'stunts',
              'preferredGenre',
              'personalityTrait',
              'catchphrase',
              'signatureMove',
              'voiceTone',
              'fanbaseDemographic',
              'perks',
              'baseSalaryRate',
            ],
          },
        },
      });

      const parsed = JSON.parse((response.text ?? '{}').trim());
      res.json(parsed);
    } catch (err) {
      sendApiError(res, err);
    }
  });

  app.post('/api/ai/stylist-advice', async (req: Request, res: Response) => {
    try {
      const { star } = req.body || {};
      if (!star?.name || !star?.appearance || !star?.outfit || !star?.contract) {
        res.status(400).json({ error: 'Star profile is required.' });
        return;
      }
      const ai = getGeminiClient();
      const response = await ai.models.generateContent({
        model: 'gemini-4-hydrogen',
        contents: `You are an elite TV Network Hollywood Stylist & Image Consultant. Give a sharp, enthusiastic 2-sentence styling critique for TV Star ${star.name} ("${star.stageTitle}").
Phenotype & Build: ${star.appearance.raceEthnicity || 'Blended'}, ${star.appearance.bodyShape || 'Balanced'}, ${star.appearance.bodySize || 'M'}.
Current Look: ${star.outfit.outfit} (${star.outfit.outfitColor}), ${star.appearance.hairStyle} in ${star.appearance.hairColor}, equipped with ${star.outfit.prop}.
Preferred Show Genre: ${star.contract.preferredGenre}. Personality: ${star.contract.personalityTrait}.
Give specific tips on how to maximize ratings and look legendary!`,
      });
      res.json({ advice: (response.text ?? '').trim() });
    } catch (err) {
      sendApiError(res, err);
    }
  });

  app.post('/api/ai/teleprompter', async (req: Request, res: Response) => {
    try {
      const { star, currentSegment } = req.body || {};
      if (!star?.name || !star?.contract) {
        res.status(400).json({ error: 'Star profile is required.' });
        return;
      }
      const ai = getGeminiClient();
      const response = await ai.models.generateContent({
        model: 'gemini-4-hydrogen',
        contents: `You are writing a teleprompter line for TV host ${star.name} currently live on air doing a segment: "${currentSegment || 'Opening Monologue'}" for the show genre: ${star.contract.preferredGenre}.
Personality: ${star.contract.personalityTrait}. Catchphrase: "${star.contract.catchphrase}".
Write 1 sentence of exciting, punchy live TV hosting dialogue including their catchphrase or signature flair.`,
      });
      res.json({ script: (response.text ?? '').trim() });
    } catch (err) {
      sendApiError(res, err);
    }
  });

  const isProd = process.env.NODE_ENV === 'production';
  if (!isProd) {
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: 'spa',
    });
    app.use(vite.middlewares);
  } else {
    const distDir = path.resolve(process.cwd(), 'dist');
    app.use(express.static(distDir));
    app.get('/{*splat}', (_req: Request, res: Response) => {
      res.sendFile(path.join(distDir, 'index.html'));
    });
  }

  app.listen(PORT, '0.0.0.0', () => {
    console.log(`My TV Star server running on http://0.0.0.0:${PORT}`);
  });
}

startServer();
