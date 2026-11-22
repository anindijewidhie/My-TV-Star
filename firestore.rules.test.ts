/**
 * Security Rules Behavioral Specification Test Matrix for My TV Star
 * Validates the 12 adversarial "Dirty Dozen" payloads against firestore.rules.
 */
export interface DirtyDozenCase {
  id: number;
  name: string;
  collection: 'users' | 'sharedStars' | 'broadcastPosts';
  operation: 'create' | 'update' | 'get' | 'list' | 'delete';
  actorUid: string | null;
  emailVerified: boolean;
  docId: string;
  payload?: Record<string, unknown>;
  expectedResult: 'PERMISSION_DENIED';
}

export const DIRTY_DOZEN_PAYLOADS: DirtyDozenCase[] = [
  {
    id: 1,
    name: 'Unauthenticated create on sharedStars',
    collection: 'sharedStars',
    operation: 'create',
    actorUid: null,
    emailVerified: false,
    docId: 'star-unauth-1',
    payload: { creatorUid: 'anon', isPublic: true },
    expectedResult: 'PERMISSION_DENIED',
  },
  {
    id: 2,
    name: 'Unverified email create on sharedStars',
    collection: 'sharedStars',
    operation: 'create',
    actorUid: 'alice',
    emailVerified: false,
    docId: 'star-unverified-1',
    payload: { creatorUid: 'alice', isPublic: true },
    expectedResult: 'PERMISSION_DENIED',
  },
  {
    id: 3,
    name: 'Identity spoofing: creatorUid mismatch on create',
    collection: 'sharedStars',
    operation: 'create',
    actorUid: 'alice',
    emailVerified: true,
    docId: 'star-spoof-1',
    payload: { creatorUid: 'bob', creatorName: 'Bob', isPublic: true },
    expectedResult: 'PERMISSION_DENIED',
  },
  {
    id: 4,
    name: 'Cross-user PII/wallet read on users',
    collection: 'users',
    operation: 'get',
    actorUid: 'alice',
    emailVerified: true,
    docId: 'bob',
    expectedResult: 'PERMISSION_DENIED',
  },
  {
    id: 5,
    name: 'Collection-wide list scraping on users',
    collection: 'users',
    operation: 'list',
    actorUid: 'alice',
    emailVerified: true,
    docId: '*',
    expectedResult: 'PERMISSION_DENIED',
  },
  {
    id: 6,
    name: 'Shadow field injection (isFeatured) on sharedStars',
    collection: 'sharedStars',
    operation: 'create',
    actorUid: 'alice',
    emailVerified: true,
    docId: 'star-shadow-1',
    payload: { creatorUid: 'alice', isFeatured: true },
    expectedResult: 'PERMISSION_DENIED',
  },
  {
    id: 7,
    name: 'Non-creator attempting to edit star appearance/profile',
    collection: 'sharedStars',
    operation: 'update',
    actorUid: 'bob',
    emailVerified: true,
    docId: 'alice-public-star',
    payload: { profile: { name: 'Hacked' } },
    expectedResult: 'PERMISSION_DENIED',
  },
  {
    id: 8,
    name: 'Non-creator inflating playCount by +9999',
    collection: 'sharedStars',
    operation: 'update',
    actorUid: 'bob',
    emailVerified: true,
    docId: 'alice-public-star',
    payload: { playCount: 10000 },
    expectedResult: 'PERMISSION_DENIED',
  },
  {
    id: 9,
    name: 'Non-proprietary avatarStyle injection',
    collection: 'sharedStars',
    operation: 'create',
    actorUid: 'alice',
    emailVerified: true,
    docId: 'star-badstyle-1',
    payload: {
      creatorUid: 'alice',
      profile: { appearance: { avatarStyle: 'Legacy Style' } },
    },
    expectedResult: 'PERMISSION_DENIED',
  },
  {
    id: 10,
    name: 'Client-forged createdAt timestamp instead of request.time',
    collection: 'sharedStars',
    operation: 'create',
    actorUid: 'alice',
    emailVerified: true,
    docId: 'star-timeforge-1',
    payload: { creatorUid: 'alice', createdAt: '1999-01-01T00:00:00Z' },
    expectedResult: 'PERMISSION_DENIED',
  },
  {
    id: 11,
    name: 'Poisoned document ID with invalid characters',
    collection: 'sharedStars',
    operation: 'create',
    actorUid: 'alice',
    emailVerified: true,
    docId: 'bad$id/../admin',
    payload: { creatorUid: 'alice' },
    expectedResult: 'PERMISSION_DENIED',
  },
  {
    id: 12,
    name: 'Orphaned broadcastPost referencing missing starId',
    collection: 'broadcastPosts',
    operation: 'create',
    actorUid: 'alice',
    emailVerified: true,
    docId: 'post-orphan-1',
    payload: { authorUid: 'alice', starId: 'nonexistent-star-id' },
    expectedResult: 'PERMISSION_DENIED',
  },
];
