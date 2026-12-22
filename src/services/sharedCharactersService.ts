import { User } from 'firebase/auth';
import {
  collection,
  deleteDoc,
  doc,
  getDoc,
  onSnapshot,
  query,
  serverTimestamp,
  setDoc,
  Timestamp,
  updateDoc,
  where,
} from 'firebase/firestore';
import { PROPRIETARY_AVATAR_STYLE } from '../data/characterOptions';
import { db, handleFirestoreError, OperationType } from '../firebase';
import { BroadcastPostRecord, CharacterProfile, StarProfile } from '../types';

const USERS_COLLECTION = 'users';
const SHARED_STARS_COLLECTION = 'sharedStars';
const BROADCAST_POSTS_COLLECTION = 'broadcastPosts';

export interface ProducerUserRecord {
  uid: string;
  displayName: string;
  producerHandle: string;
  money: number;
  theme: 'light' | 'dark';
  parentalControlUnder18: boolean;
}

function clampString(value: unknown, fallback: string, maxLen: number): string {
  const s = typeof value === 'string' ? value.trim() : '';
  if (!s) return fallback.slice(0, maxLen);
  return s.slice(0, maxLen);
}

function clampInt(value: unknown, min: number, max: number, fallback: number): number {
  const num = typeof value === 'number' && Number.isFinite(value) ? Math.round(value) : fallback;
  return Math.max(min, Math.min(max, num));
}

function clampNumber(value: unknown, min: number, max: number, fallback: number): number {
  const num = typeof value === 'number' && Number.isFinite(value) ? value : fallback;
  return Math.max(min, Math.min(max, num));
}

function stripUndefinedDeep<T>(input: T): T {
  if (Array.isArray(input)) {
    return input
      .filter((item) => item !== undefined)
      .map((item) => stripUndefinedDeep(item)) as unknown as T;
  }
  if (input !== null && typeof input === 'object') {
    const out: Record<string, unknown> = {};
    for (const [k, v] of Object.entries(input as Record<string, unknown>)) {
      if (v !== undefined) {
        out[k] = stripUndefinedDeep(v);
      }
    }
    return out as T;
  }
  return input;
}

function timestampToMs(val: unknown): number {
  if (val instanceof Timestamp) return val.toMillis();
  if (typeof val === 'number' && Number.isFinite(val)) return val;
  if (
    val &&
    typeof val === 'object' &&
    'toMillis' in val &&
    typeof (val as { toMillis: () => number }).toMillis === 'function'
  ) {
    return (val as { toMillis: () => number }).toMillis();
  }
  return Date.now();
}

export function sanitizeStarProfile(profile: StarProfile): StarProfile {
  const clean = stripUndefinedDeep(profile);
  const rawAppearance = clean.appearance || ({} as StarProfile['appearance']);
  const rawOutfit = clean.outfit || ({} as StarProfile['outfit']);
  const rawSkills = clean.skills || ({} as StarProfile['skills']);
  const rawContract = clean.contract || ({} as StarProfile['contract']);

  const heightStr = clampString(
    rawAppearance.height ||
      (typeof rawAppearance.heightCm === 'number' ? `${Math.round(rawAppearance.heightCm)} cm` : ''),
    '170 cm',
    20
  );

  const sanitizedPerks = Array.isArray(rawContract.perks)
    ? rawContract.perks
        .filter((item): item is string => typeof item === 'string' && item.trim().length > 0)
        .map((item) => item.trim().slice(0, 80))
        .slice(0, 20)
    : [];

  return {
    name: clampString(clean.name, 'New TV Star', 80),
    stageTitle: clampString(clean.stageTitle, 'Prime Time Host', 80),
    bio: (typeof clean.bio === 'string' ? clean.bio.trim() : '').slice(0, 500),
    appearance: stripUndefinedDeep({
      ...rawAppearance,
      gender: clampString(rawAppearance.gender, 'Female', 40) as StarProfile['appearance']['gender'],
      avatarStyle: PROPRIETARY_AVATAR_STYLE,
      hairStyle: clampString(rawAppearance.hairStyle, 'Sleek Studio Bob', 80),
      hairColor: clampString(rawAppearance.hairColor, '#1C1917', 40),
      skinTone: clampString(rawAppearance.skinTone, '#F3C6A5', 40),
      eyeColor: clampString(rawAppearance.eyeColor, '#0068D6', 40),
      expression: clampString(rawAppearance.expression, 'Confident Host Smile', 60),
      makeupFacialHair: clampString(rawAppearance.makeupFacialHair, 'Natural Clean Look', 60),
      height: heightStr,
    }),
    outfit: stripUndefinedDeep({
      ...rawOutfit,
      outfit: clampString(rawOutfit.outfit, 'Executive Broadcast Anchor Suit', 80),
      outfitColor: clampString(rawOutfit.outfitColor, '#FF00FF', 40),
      eyewear: clampString(rawOutfit.eyewear, 'None', 60),
      headwear: clampString(rawOutfit.headwear, 'None', 60),
      backdropStyle: clampString(rawOutfit.backdropStyle, 'Prime-Time TV Studio Set', 60),
      prop: clampString(rawOutfit.prop, 'Golden Microphone', 60),
      badge: clampString(rawOutfit.badge, 'Prime Time Star', 60),
    }),
    skills: {
      charisma: clampNumber(rawSkills.charisma, 0, 100, 75),
      humor: clampNumber(rawSkills.humor, 0, 100, 75),
      dramatics: clampNumber(rawSkills.dramatics, 0, 100, 75),
      intelligence: clampNumber(rawSkills.intelligence, 0, 100, 75),
      musicality: clampNumber(rawSkills.musicality, 0, 100, 75),
      stunts: clampNumber(rawSkills.stunts, 0, 100, 75),
    },
    contract: stripUndefinedDeep({
      preferredGenre: clampString(rawContract.preferredGenre, 'Late Night Talk Show', 80),
      personalityTrait: clampString(rawContract.personalityTrait, 'Camera Magnet', 80),
      catchphrase: clampString(rawContract.catchphrase, 'Stay tuned, stay fabulous!', 200),
      signatureMove: clampString(rawContract.signatureMove, 'The Victory Spin', 80),
      voiceTone: clampString(rawContract.voiceTone, 'Silky Smooth Velvet', 80),
      fanbaseDemographic: clampString(rawContract.fanbaseDemographic, 'Prime Time Families', 80),
      perks: sanitizedPerks,
      baseSalaryRate: clampNumber(rawContract.baseSalaryRate, 0.5, 10, 1.5),
      stamina: clampNumber(rawContract.stamina, 0, 100, 100),
      morale: clampNumber(rawContract.morale, 0, 100, 100),
    }),
  };
}

function docToCharacterProfile(id: string, data: Record<string, unknown>): CharacterProfile {
  const createdAtMs = timestampToMs(data.createdAt);
  const updatedAtMs = timestampToMs(data.updatedAt);
  return {
    id,
    creatorUid: typeof data.creatorUid === 'string' ? data.creatorUid : undefined,
    creatorName: typeof data.creatorName === 'string' ? data.creatorName : 'Creator',
    isPublic: typeof data.isPublic === 'boolean' ? data.isPublic : true,
    playCount: typeof data.playCount === 'number' ? Math.max(0, Math.round(data.playCount)) : 0,
    level: typeof data.level === 'number' ? Math.max(1, Math.round(data.level)) : 1,
    earnings: typeof data.earnings === 'number' ? Math.max(0, data.earnings) : 0,
    totalBroadcastMinutes:
      typeof data.totalBroadcastMinutes === 'number'
        ? Math.max(0, Math.round(data.totalBroadcastMinutes))
        : 0,
    showsHostedCount:
      typeof data.showsHostedCount === 'number' ? Math.max(0, Math.round(data.showsHostedCount)) : 0,
    profile: sanitizeStarProfile(data.profile as StarProfile),
    createdAt: createdAtMs,
    updatedAtMs,
    isStarter: false,
  };
}

export async function ensureUserProfile(
  user: User,
  fallback: {
    producerHandle: string;
    money: number;
    theme: 'light' | 'dark';
    parentalControlUnder18: boolean;
  }
): Promise<ProducerUserRecord> {
  const path = `${USERS_COLLECTION}/${user.uid}`;
  const ref = doc(db, USERS_COLLECTION, user.uid);
  try {
    const snap = await getDoc(ref);
    if (snap.exists()) {
      const d = snap.data();
      return {
        uid: user.uid,
        displayName: clampString(d.displayName, user.displayName || 'TV Producer', 80),
        producerHandle: clampString(d.producerHandle, fallback.producerHandle, 40),
        money: clampNumber(d.money, 0, 100000000, fallback.money),
        theme: d.theme === 'dark' ? 'dark' : 'light',
        parentalControlUnder18:
          typeof d.parentalControlUnder18 === 'boolean'
            ? d.parentalControlUnder18
            : fallback.parentalControlUnder18,
      };
    }

    const record: ProducerUserRecord = {
      uid: user.uid,
      displayName: clampString(user.displayName || user.email?.split('@')[0], 'TV Producer', 80),
      producerHandle: clampString(fallback.producerHandle, `ID-${user.uid.slice(0, 6)}`, 40),
      money: clampNumber(fallback.money, 0, 100000000, 150),
      theme: fallback.theme === 'dark' ? 'dark' : 'light',
      parentalControlUnder18: Boolean(fallback.parentalControlUnder18),
    };

    await setDoc(ref, {
      ...record,
      createdAt: serverTimestamp(),
      updatedAt: serverTimestamp(),
    });
    return record;
  } catch (error) {
    handleFirestoreError(error, OperationType.WRITE, path);
  }
}

export async function updateUserProducerState(
  uid: string,
  patch: Partial<Omit<ProducerUserRecord, 'uid'>>
): Promise<void> {
  const path = `${USERS_COLLECTION}/${uid}`;
  const ref = doc(db, USERS_COLLECTION, uid);
  const cleanPatch: Record<string, unknown> = { updatedAt: serverTimestamp() };
  if (patch.displayName !== undefined) {
    cleanPatch.displayName = clampString(patch.displayName, 'TV Producer', 80);
  }
  if (patch.producerHandle !== undefined) {
    cleanPatch.producerHandle = clampString(patch.producerHandle, 'ID-1000', 40);
  }
  if (patch.money !== undefined) {
    cleanPatch.money = clampNumber(patch.money, 0, 100000000, 0);
  }
  if (patch.theme !== undefined) {
    cleanPatch.theme = patch.theme === 'dark' ? 'dark' : 'light';
  }
  if (patch.parentalControlUnder18 !== undefined) {
    cleanPatch.parentalControlUnder18 = Boolean(patch.parentalControlUnder18);
  }

  try {
    await updateDoc(ref, cleanPatch);
  } catch (error) {
    handleFirestoreError(error, OperationType.UPDATE, path);
  }
}

export function subscribePublicSharedStars(
  onData: (stars: CharacterProfile[]) => void
): () => void {
  const q = query(collection(db, SHARED_STARS_COLLECTION), where('isPublic', '==', true));
  return onSnapshot(
    q,
    (snapshot) => {
      const list = snapshot.docs
        .map((d) => docToCharacterProfile(d.id, d.data() as Record<string, unknown>))
        .sort((a, b) => (b.updatedAtMs || b.createdAt) - (a.updatedAtMs || a.createdAt));
      onData(list);
    },
    (error) => {
      handleFirestoreError(error, OperationType.LIST, SHARED_STARS_COLLECTION);
    }
  );
}

export function subscribeUserStars(
  uid: string,
  onData: (stars: CharacterProfile[]) => void
): () => void {
  const q = query(collection(db, SHARED_STARS_COLLECTION), where('creatorUid', '==', uid));
  return onSnapshot(
    q,
    (snapshot) => {
      const list = snapshot.docs
        .map((d) => docToCharacterProfile(d.id, d.data() as Record<string, unknown>))
        .sort((a, b) => (b.updatedAtMs || b.createdAt) - (a.updatedAtMs || a.createdAt));
      onData(list);
    },
    (error) => {
      handleFirestoreError(error, OperationType.LIST, SHARED_STARS_COLLECTION);
    }
  );
}

export function generateSafeStarId(): string {
  const rand = Math.random().toString(36).replace(/[^a-z0-9]/g, '').slice(0, 8) || 'star';
  return `star-${Date.now()}-${rand}`;
}

export async function createSharedStar(
  user: User,
  starProfile: StarProfile,
  isPublic = true,
  preferredId?: string
): Promise<CharacterProfile> {
  const rawId = preferredId && /^[a-zA-Z0-9_-]{1,128}$/.test(preferredId)
    ? preferredId
    : generateSafeStarId();
  const path = `${SHARED_STARS_COLLECTION}/${rawId}`;
  const ref = doc(db, SHARED_STARS_COLLECTION, rawId);
  const creatorName = clampString(
    user.displayName || user.email?.split('@')[0],
    'TV Producer',
    80
  );
  const cleanProfile = sanitizeStarProfile(starProfile);

  try {
    await setDoc(ref, {
      id: rawId,
      creatorUid: user.uid,
      creatorName,
      isPublic: Boolean(isPublic),
      playCount: 0,
      level: 1,
      earnings: 0,
      totalBroadcastMinutes: 0,
      showsHostedCount: 0,
      profile: cleanProfile,
      createdAt: serverTimestamp(),
      updatedAt: serverTimestamp(),
    });

    const now = Date.now();
    return {
      id: rawId,
      creatorUid: user.uid,
      creatorName,
      isPublic: Boolean(isPublic),
      playCount: 0,
      level: 1,
      earnings: 0,
      totalBroadcastMinutes: 0,
      showsHostedCount: 0,
      profile: cleanProfile,
      createdAt: now,
      updatedAtMs: now,
      isStarter: false,
    };
  } catch (error) {
    handleFirestoreError(error, OperationType.CREATE, path);
  }
}

export async function updateOwnSharedStar(
  starId: string,
  user: User,
  character: CharacterProfile,
  isPublic: boolean
): Promise<void> {
  const path = `${SHARED_STARS_COLLECTION}/${starId}`;
  const ref = doc(db, SHARED_STARS_COLLECTION, starId);
  const cleanProfile = sanitizeStarProfile(character.profile);
  const creatorName = clampString(
    user.displayName || user.email?.split('@')[0] || character.creatorName,
    'TV Producer',
    80
  );

  try {
    await updateDoc(ref, {
      creatorName,
      isPublic: Boolean(isPublic),
      playCount: clampInt(character.playCount, 0, 10000000, 0),
      level: clampInt(character.level, 1, 999, 1),
      earnings: clampNumber(character.earnings, 0, 100000000, 0),
      totalBroadcastMinutes: clampInt(character.totalBroadcastMinutes, 0, 10000000, 0),
      showsHostedCount: clampInt(character.showsHostedCount, 0, 10000000, 0),
      profile: cleanProfile,
      updatedAt: serverTimestamp(),
    });
  } catch (error) {
    handleFirestoreError(error, OperationType.UPDATE, path);
  }
}

export async function recordPublicStarPlay(
  character: CharacterProfile,
  options: {
    incrementPlayCount?: boolean;
    deltaMinutes?: number;
    deltaEarnings?: number;
    incrementShowsHosted?: boolean;
    levelUp?: boolean;
  }
): Promise<void> {
  if (!character.creatorUid) return;
  const path = `${SHARED_STARS_COLLECTION}/${character.id}`;
  const ref = doc(db, SHARED_STARS_COLLECTION, character.id);

  const curPlayCount = clampInt(character.playCount, 0, 10000000, 0);
  const curMinutes = clampInt(character.totalBroadcastMinutes, 0, 10000000, 0);
  const curEarnings = clampNumber(character.earnings, 0, 100000000, 0);
  const curShows = clampInt(character.showsHostedCount, 0, 10000000, 0);
  const curLevel = clampInt(character.level, 1, 999, 1);

  const safePlayInc = options.incrementPlayCount ? 1 : 0;
  const safeMinInc = clampInt(options.deltaMinutes, 0, 60, 0);
  const safeEarnInc = clampNumber(options.deltaEarnings, 0, 500, 0);
  const safeShowInc = options.incrementShowsHosted ? 1 : 0;
  const safeLevelInc = options.levelUp && curLevel < 999 ? 1 : 0;

  try {
    await updateDoc(ref, {
      playCount: curPlayCount + safePlayInc,
      totalBroadcastMinutes: curMinutes + safeMinInc,
      earnings: Number((curEarnings + safeEarnInc).toFixed(2)),
      showsHostedCount: curShows + safeShowInc,
      level: curLevel + safeLevelInc,
      updatedAt: serverTimestamp(),
    });
  } catch (error) {
    handleFirestoreError(error, OperationType.UPDATE, path);
  }
}

export async function deleteSharedStar(starId: string): Promise<void> {
  const path = `${SHARED_STARS_COLLECTION}/${starId}`;
  const ref = doc(db, SHARED_STARS_COLLECTION, starId);
  try {
    await deleteDoc(ref);
  } catch (error) {
    handleFirestoreError(error, OperationType.DELETE, path);
  }
}

export function subscribePublicBroadcastPosts(
  onData: (posts: BroadcastPostRecord[]) => void
): () => void {
  const q = query(collection(db, BROADCAST_POSTS_COLLECTION), where('isPublic', '==', true));
  return onSnapshot(
    q,
    (snapshot) => {
      const list: BroadcastPostRecord[] = snapshot.docs
        .map((d) => {
          const data = d.data() as Record<string, unknown>;
          return {
            id: d.id,
            authorUid: String(data.authorUid || ''),
            authorName: clampString(data.authorName, 'Producer', 80),
            starId: String(data.starId || ''),
            starName: clampString(data.starName, 'TV Star', 80),
            text: clampString(data.text, '', 400),
            isPublic: Boolean(data.isPublic),
            likesCount: clampInt(data.likesCount, 0, 10000000, 0),
            repostsCount: clampInt(data.repostsCount, 0, 10000000, 0),
            createdAtMs: timestampToMs(data.createdAt),
          };
        })
        .sort((a, b) => b.createdAtMs - a.createdAtMs);
      onData(list);
    },
    (error) => {
      handleFirestoreError(error, OperationType.LIST, BROADCAST_POSTS_COLLECTION);
    }
  );
}

export async function createBroadcastPost(
  user: User,
  star: CharacterProfile,
  text: string
): Promise<void> {
  const cleanText = text.trim().slice(0, 400);
  if (!cleanText) return;

  let targetStarId = star.id;
  if (!star.creatorUid) {
    const created = await createSharedStar(user, star.profile, true);
    targetStarId = created.id;
  }

  const postId = `post-${Date.now()}-${Math.random().toString(36).slice(2, 8)}`;
  const path = `${BROADCAST_POSTS_COLLECTION}/${postId}`;
  const postRef = doc(db, BROADCAST_POSTS_COLLECTION, postId);
  const authorName = clampString(
    user.displayName || user.email?.split('@')[0],
    'TV Producer',
    80
  );

  try {
    await setDoc(postRef, {
      id: postId,
      authorUid: user.uid,
      authorName,
      starId: targetStarId,
      starName: clampString(star.profile.name, 'TV Star', 80),
      text: cleanText,
      isPublic: true,
      likesCount: 0,
      repostsCount: 0,
      createdAt: serverTimestamp(),
      updatedAt: serverTimestamp(),
    });
  } catch (error) {
    handleFirestoreError(error, OperationType.CREATE, path);
  }
}

export async function engageBroadcastPost(
  post: BroadcastPostRecord,
  type: 'like' | 'repost'
): Promise<void> {
  const path = `${BROADCAST_POSTS_COLLECTION}/${post.id}`;
  const ref = doc(db, BROADCAST_POSTS_COLLECTION, post.id);
  try {
    await updateDoc(ref, {
      likesCount: type === 'like' ? post.likesCount + 1 : post.likesCount,
      repostsCount: type === 'repost' ? post.repostsCount + 1 : post.repostsCount,
      updatedAt: serverTimestamp(),
    });
  } catch (error) {
    handleFirestoreError(error, OperationType.UPDATE, path);
  }
}
