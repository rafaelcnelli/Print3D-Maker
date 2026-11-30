# Firestore Security Specification (Phase 0)

## 1. Data Invariants
1. **Default Deny**: All unspecified Firestore paths must deny read and write access.
2. **PII Isolation**: User profile documents (`/users/{userId}`) contain PII (`email`, `displayName`) and are readable (`get`) and writable exclusively by their verified owner (`request.auth.uid == userId`). Collection `list` on `/users` is forbidden.
3. **Master Gate & Ownership**: Subcollection documents (`/users/{userId}/projects/{projectId}`) require the parent `/users/{userId}` document to exist on creation, must have `ownerId == request.auth.uid == userId`, and must never be listed or read by any other user.
4. **Immutable Identity & Creation Time**: `uid`, `ownerId`, `id`, and `createdAt` cannot be modified on update.
5. **Temporal Integrity**: `createdAt` (on create) and `updatedAt` (on create and update) must equal `request.time` (server timestamp).
6. **Strict Field Allowlisting**: No shadow/extra fields (e.g. `role`, `isAdmin`, `isVerified`) are accepted on create (`hasOnly`) or update (`affectedKeys().hasOnly(...)`).
7. **Verified Auth & Bounded Payloads**: Writes require `request.auth.token.email_verified == true` and bounded string lengths (`name` 1–48 chars, `displayName` 1–80 chars, IDs `^[a-zA-Z0-9_\\-]+$` up to 128 chars).

## 2. Dirty Dozen Attack Payloads (Expected: PERMISSION_DENIED)
1. **Unauthenticated read on `/users/{uid}`**: `request.auth == null`.
2. **Cross-user profile read (`get`)**: Authenticated user A reading `/users/userB`.
3. **User directory enumeration (`list` on `/users`)**: Any user attempting to list `/users`.
4. **Unverified email write**: Authenticated user with `email_verified == false` creating `/users/{uid}`.
5. **Privilege escalation / Shadow field on profile create**: Adding `isAdmin: true` or `role: "admin"` to `/users/{uid}`.
6. **Spoofed UID on profile create**: Setting `uid: "otherUser"` inside `/users/userA`.
7. **Client-forged timestamp on create/update**: Passing an arbitrary past/future timestamp instead of `request.time`.
8. **ID Poisoning**: Document ID > 128 chars or containing invalid characters (`../` or spaces).
9. **Orphan project creation**: Creating `/users/{uid}/projects/{pid}` when parent `/users/{uid}` does not exist.
10. **Project ownership spoofing**: Setting `ownerId: "userB"` inside `/users/userA/projects/proj1`.
11. **Project immutable field tamper on update**: Modifying `createdAt`, `id`, or `ownerId` during an update.
12. **Oversized or wrong-type payload**: Project `name` > 48 chars (`"A".repeat(80)`) or non-map `config`.
