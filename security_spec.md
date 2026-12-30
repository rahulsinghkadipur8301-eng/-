# Security Specification — Ram Naam Jap Firestore Rules

## Data Invariants
1. `counters/global` stores ONLY aggregate integers (`eventTotal`, `practiceTotal`) and server `updatedAt`. Zero PII.
2. `counters/global` may NEVER be decremented, deleted, or jumped by more than `32` Jap in a single atomic transaction.
3. `devotees/{uid}` and `devotees/{uid}/days/{day}` are strictly owner-only (`request.auth.uid == uid`). No cross-user reads or writes.
4. `registrations/{regId}` contains phone PII — strictly admin-only read/list/update/delete. No public reads.
5. `createdAt` and `updatedAt` timestamps must strictly equal `request.time`.
6. No client can inject shadow fields (`hasOnly` enforced on create and `affectedKeys().hasOnly()` on update).
7. Admin identity requires either `/admins/{uid}` document OR verified email matching `rahulsinghkadipur8301@gmail.com` with `email_verified == true`.

## Dirty Dozen Attack Payloads (All Must Be Denied)
1. Unauthenticated write to `counters/global`.
2. Decrementing `counters/global.eventTotal` from `100` to `50`.
3. Jumping `counters/global.practiceTotal` by `+500` in one write (`> 32`).
4. Adding shadow field `isAdmin: true` to `devotees/{uid}`.
5. Reading another user's `devotees/{otherUid}`.
6. Spoofing `uid` field inside `devotees/{uid}` to a different UID.
7. Listing all documents in `devotees` collection.
8. Writing client-forged `updatedAt` timestamp instead of `request.time`.
9. Injecting a 2KB junk string as `day` or `devotees` document ID.
10. Decrementing `devotees/{uid}/days/{day}.count` or jumping by `> 32`.
11. Reading `registrations` as a non-admin user.
12. Accessing admin routes with unverified matching email (`email_verified: false`).
