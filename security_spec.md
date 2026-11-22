# Firestore Security Specification — My TV Star (`mytvstar.id`)

## 1. Data Invariants
1. **Default-Deny Baseline**: Every path not explicitly matched is denied (`allow read, write: if false`).
2. **Private User Isolation**: `/users/{userId}` documents contain producer wallet/settings and are readable and writable exclusively by the verified owner (`request.auth.uid == userId`). No cross-user reads or collection-wide `list` scraping of user documents are permitted.
3. **Unlimited Playable Characters (`/sharedStars/{starId}`)**:
   - Every character document has `creatorUid == request.auth.uid` on creation, `avatarStyle == 'ZEPETO × 90s–00s Cartoon Network Hybrid'`, bounded string lengths, and server-validated `createdAt == request.time` and `updatedAt == request.time`.
   - Public characters (`isPublic == true`) can be read and listed by anyone so all players can browse and play community characters. Private drafts (`isPublic == false`) are readable only by their `creatorUid`.
   - Creators can edit or delete their own characters.
   - Other verified players playing a public character (`isPublic == true`) may ONLY increment gameplay telemetry (`playCount`, `totalBroadcastMinutes`, `showsHostedCount`, `earnings`, `level`, `updatedAt`) and are blocked from altering `profile`, `creatorUid`, `creatorName`, `isPublic`, or `createdAt`.
4. **Broadcast Posts (`/broadcastPosts/{postId}`)**:
   - Creation requires `authorUid == request.auth.uid` and `exists(/databases/$(database)/documents/sharedStars/$(incoming().starId))` to prevent orphaned references.
   - Public posts (`isPublic == true`) are readable/listable; authors can edit post text or delete their own posts; other verified players can only increment engagement counters (`likesCount`, `repostsCount`, `updatedAt`).

## 2. Adversarial "Dirty Dozen" Payloads (Expected: `PERMISSION_DENIED`)
1. Unauthenticated write to `/sharedStars/star-x` -> Denied (`isSignedIn()`).
2. Unverified email write (`email_verified: false`) to `/sharedStars/star-x` -> Denied (`isVerified()`).
3. Identity spoofing: user `alice` creates `/sharedStars/star-x` with `creatorUid: "bob"` -> Denied (`creatorUid == request.auth.uid`).
4. Cross-user profile read: user `alice` reads `/users/bob` -> Denied (`isOwner(userId)`).
5. Blanket user collection list: `getDocs(collection(db, 'users'))` -> Denied (`allow list: if false`).
6. Shadow / Ghost field injection on `/sharedStars/star-x`: adding `{ isFeatured: true }` -> Denied (`keys().hasOnly(...)`).
7. Non-creator profile hijack: user `bob` updates `profile.name` on `alice`'s public star -> Denied (gameplay update allows only telemetry keys and verifies `incoming().profile == existing().profile`).
8. Replay / artificial counter inflation: user `bob` sets `playCount: 999999` on `alice`'s star -> Denied (`incoming().playCount <= existing().playCount + 1`).
9. Non-proprietary `avatarStyle` bypass: submitting `avatarStyle: "Other Style"` -> Denied.
10. Timestamp forgery: setting `createdAt` to a client past timestamp instead of `request.time` -> Denied.
11. Poisoned oversized document ID (>128 chars or special chars like `../admin`) -> Denied (`isValidId(starId)`).
12. Orphaned broadcast post referencing a non-existent `starId` -> Denied (`exists(...)`).
