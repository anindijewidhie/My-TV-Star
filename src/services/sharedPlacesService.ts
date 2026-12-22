import { User } from 'firebase/auth';
import {
  collection,
  deleteDoc,
  doc,
  onSnapshot,
  query,
  serverTimestamp,
  setDoc,
  Timestamp,
  updateDoc,
  where,
} from 'firebase/firestore';
import { db, handleFirestoreError, OperationType } from '../firebase';
import {
  CustomPlaceData,
  CustomPlaceRecord,
  PlaceItem,
  PlaceItemKind,
  PlaceLightingMood,
  PlaceTilePattern,
  PlaceWeatherFx,
} from '../types';

const SHARED_PLACES_COLLECTION = 'sharedPlaces';

const ALLOWED_ITEM_KINDS = new Set<PlaceItemKind>([
  'stage',
  'camera',
  'spotlight',
  'arch',
  'tree',
  'palm',
  'ferris',
  'booth',
  'sofa',
  'fountain',
  'podium',
  'balloons',
  'lamp',
  'screen',
  'planter',
  'block',
]);

const ALLOWED_PATTERNS = new Set<PlaceTilePattern>([
  'square4',
  'checker',
  'plaza',
  'wood',
  'grid',
  'grass',
  'runway',
  'sand',
  'solid',
]);

const ALLOWED_MOODS = new Set<PlaceLightingMood>([
  'sunny',
  'sunset',
  'neon',
  'pastel',
  'starlight',
  'candy',
  'twilight',
]);

const ALLOWED_WEATHER = new Set<PlaceWeatherFx>([
  'none',
  'sparkles',
  'confetti',
  'rain',
  'snow',
  'petals',
  'bubbles',
]);

function clampStr(v: unknown, fallback: string, maxLen: number): string {
  const s = typeof v === 'string' ? v.trim() : '';
  return (s || fallback).slice(0, maxLen);
}

function clampInt(v: unknown, min: number, max: number, fallback: number): number {
  const n = typeof v === 'number' && Number.isFinite(v) ? Math.round(v) : fallback;
  return Math.max(min, Math.min(max, n));
}

function clampNum(v: unknown, min: number, max: number, fallback: number): number {
  const n = typeof v === 'number' && Number.isFinite(v) ? v : fallback;
  return Math.max(min, Math.min(max, n));
}

function tsToMs(val: unknown): number {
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

export function sanitizePlaceData(raw: CustomPlaceData): CustomPlaceData {
  const gridSize = clampInt(raw.gridSize, 4, 14, 7);
  const rawItems = Array.isArray(raw.items) ? raw.items : [];
  const items: PlaceItem[] = rawItems.slice(0, 200).map((it, idx) => {
    const kind = ALLOWED_ITEM_KINDS.has(it.kind) ? it.kind : 'block';
    return {
      id: clampStr(it.id, `item-${idx}`, 80),
      kind,
      gx: clampInt(it.gx, 0, gridSize - 1, 0),
      gy: clampInt(it.gy, 0, gridSize - 1, 0),
      color: clampStr(it.color, '#FF00FF', 40),
      scale: Number(clampNum(it.scale, 0.5, 2.0, 1).toFixed(2)),
      ...(it.label && it.label.trim() ? { label: it.label.trim().slice(0, 60) } : {}),
    };
  });

  const tags = Array.isArray(raw.tags)
    ? raw.tags
        .filter((t): t is string => typeof t === 'string' && t.trim().length > 0)
        .map((t) => t.trim().slice(0, 40))
        .slice(0, 30)
    : [];

  const tilePattern = ALLOWED_PATTERNS.has(raw.tilePattern) ? raw.tilePattern : 'square4';
  const lightingMood = ALLOWED_MOODS.has(raw.lightingMood) ? raw.lightingMood : 'sunny';
  const weatherFx = ALLOWED_WEATHER.has(raw.weatherFx) ? raw.weatherFx : 'none';

  const result: CustomPlaceData = {
    name: clampStr(raw.name, 'Custom Isometric Place', 100),
    shortName: clampStr(raw.shortName || raw.name, 'Custom Place', 40),
    districtLabel: (typeof raw.districtLabel === 'string' ? raw.districtLabel.trim() : '').slice(0, 80),
    description: (typeof raw.description === 'string' ? raw.description.trim() : '').slice(0, 600),
    accent: clampStr(raw.accent, '#FF00FF', 40),
    secondaryHex: clampStr(raw.secondaryHex, '#0080FF', 40),
    groundColor: clampStr(raw.groundColor, '#E2E8F0', 40),
    edgeColor: clampStr(raw.edgeColor, '#334155', 40),
    skyTopColor: clampStr(raw.skyTopColor, '#38BDF8', 40),
    skyBottomColor: clampStr(raw.skyBottomColor, '#E0F2FE', 40),
    backdropStyle: (typeof raw.backdropStyle === 'string' ? raw.backdropStyle.trim() : '').slice(0, 80),
    defaultSegment: (typeof raw.defaultSegment === 'string' ? raw.defaultSegment.trim() : '').slice(0, 80),
    tilePattern,
    lightingMood,
    weatherFx,
    gridSize,
    tags,
    items,
  };

  if (raw.sisterGame === true) {
    result.sisterGame = true;
  }

  return result;
}

function docToCustomPlaceRecord(id: string, d: Record<string, unknown>): CustomPlaceRecord {
  return {
    id,
    creatorUid: typeof d.creatorUid === 'string' ? d.creatorUid : undefined,
    creatorName: typeof d.creatorName === 'string' ? d.creatorName : 'Creator',
    isPublic: typeof d.isPublic === 'boolean' ? d.isPublic : true,
    isStarter: false,
    visitCount: typeof d.visitCount === 'number' ? Math.max(0, Math.round(d.visitCount)) : 0,
    data: sanitizePlaceData((d.data || {}) as CustomPlaceData),
    createdAt: tsToMs(d.createdAt),
    updatedAtMs: tsToMs(d.updatedAt),
  };
}

export function subscribePublicSharedPlaces(
  onData: (places: CustomPlaceRecord[]) => void
): () => void {
  const q = query(collection(db, SHARED_PLACES_COLLECTION), where('isPublic', '==', true));
  return onSnapshot(
    q,
    (snapshot) => {
      const list = snapshot.docs
        .map((d) => docToCustomPlaceRecord(d.id, d.data() as Record<string, unknown>))
        .sort((a, b) => (b.updatedAtMs || b.createdAt) - (a.updatedAtMs || a.createdAt));
      onData(list);
    },
    (error) => {
      handleFirestoreError(error, OperationType.LIST, SHARED_PLACES_COLLECTION);
    }
  );
}

export function subscribeUserPlaces(
  uid: string,
  onData: (places: CustomPlaceRecord[]) => void
): () => void {
  const q = query(collection(db, SHARED_PLACES_COLLECTION), where('creatorUid', '==', uid));
  return onSnapshot(
    q,
    (snapshot) => {
      const list = snapshot.docs
        .map((d) => docToCustomPlaceRecord(d.id, d.data() as Record<string, unknown>))
        .sort((a, b) => (b.updatedAtMs || b.createdAt) - (a.updatedAtMs || a.createdAt));
      onData(list);
    },
    (error) => {
      handleFirestoreError(error, OperationType.LIST, SHARED_PLACES_COLLECTION);
    }
  );
}

export function generateSafePlaceId(): string {
  const rand = Math.random().toString(36).replace(/[^a-z0-9]/g, '').slice(0, 8) || 'place';
  return `place-${Date.now()}-${rand}`;
}

export async function createSharedPlace(
  user: User,
  placeData: CustomPlaceData,
  isPublic = true,
  preferredId?: string
): Promise<CustomPlaceRecord> {
  const rawId =
    preferredId && /^[a-zA-Z0-9_-]{1,128}$/.test(preferredId)
      ? preferredId
      : generateSafePlaceId();
  const path = `${SHARED_PLACES_COLLECTION}/${rawId}`;
  const ref = doc(db, SHARED_PLACES_COLLECTION, rawId);
  const creatorName = clampStr(user.displayName || user.email?.split('@')[0], 'TV Producer', 80);
  const cleanData = sanitizePlaceData(placeData);

  try {
    await setDoc(ref, {
      id: rawId,
      creatorUid: user.uid,
      creatorName,
      isPublic: Boolean(isPublic),
      visitCount: 0,
      data: cleanData,
      createdAt: serverTimestamp(),
      updatedAt: serverTimestamp(),
    });

    const now = Date.now();
    return {
      id: rawId,
      creatorUid: user.uid,
      creatorName,
      isPublic: Boolean(isPublic),
      isStarter: false,
      visitCount: 0,
      data: cleanData,
      createdAt: now,
      updatedAtMs: now,
    };
  } catch (error) {
    handleFirestoreError(error, OperationType.CREATE, path);
  }
}

export async function updateOwnSharedPlace(
  placeId: string,
  user: User,
  placeData: CustomPlaceData,
  isPublic: boolean,
  visitCount = 0
): Promise<void> {
  const path = `${SHARED_PLACES_COLLECTION}/${placeId}`;
  const ref = doc(db, SHARED_PLACES_COLLECTION, placeId);
  const creatorName = clampStr(user.displayName || user.email?.split('@')[0], 'TV Producer', 80);
  const cleanData = sanitizePlaceData(placeData);

  try {
    await updateDoc(ref, {
      creatorName,
      isPublic: Boolean(isPublic),
      visitCount: clampInt(visitCount, 0, 10000000, 0),
      data: cleanData,
      updatedAt: serverTimestamp(),
    });
  } catch (error) {
    handleFirestoreError(error, OperationType.UPDATE, path);
  }
}

export async function recordPublicPlaceVisit(place: {
  id: string;
  creatorUid?: string;
  isPublic?: boolean;
  visitCount?: number;
}): Promise<void> {
  if (!place.creatorUid || place.isPublic === false) return;
  const path = `${SHARED_PLACES_COLLECTION}/${place.id}`;
  const ref = doc(db, SHARED_PLACES_COLLECTION, place.id);
  const nextCount = clampInt(place.visitCount, 0, 10000000, 0) + 1;
  try {
    await updateDoc(ref, {
      visitCount: nextCount,
      updatedAt: serverTimestamp(),
    });
  } catch (error) {
    handleFirestoreError(error, OperationType.UPDATE, path);
  }
}

export async function deleteSharedPlace(placeId: string): Promise<void> {
  const path = `${SHARED_PLACES_COLLECTION}/${placeId}`;
  const ref = doc(db, SHARED_PLACES_COLLECTION, placeId);
  try {
    await deleteDoc(ref);
  } catch (error) {
    handleFirestoreError(error, OperationType.DELETE, path);
  }
}
