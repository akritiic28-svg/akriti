# HealthSlot Security Specification

## 1. Data Invariants
1. **Identity Integrity**: A patient profile (`/users/{userId}`) can only be read, created, or updated by the verified authenticated user whose `request.auth.uid == userId` and `request.auth.token.email_verified == true`.
2. **PII Isolation**: Patient personal data (`patientName`, `patientPhone`, `patientEmail`, `visitReason`) resides exclusively inside `/appointments/{appointmentId}` and `/users/{userId}`. `/slotLocks/{slotLockId}` stores zero PII and zero user UIDs.
3. **Atomic Slot Locking (No Double-Booking)**: An appointment cannot be created without atomically creating its corresponding `/slotLocks/{slotLockId}` document in the same batch, and a slot lock cannot be created unless the referenced appointment belongs to `request.auth.uid` and points back to `slotLockId`.
4. **Atomic Slot Release**: Cancelling or rescheduling a confirmed appointment must atomically delete the prior `/slotLocks/{slotLockId}` document so the time slot becomes available to other patients.
5. **Terminal State Locking**: Once an appointment transitions to `cancelled` or `completed`, no further updates are permitted.
6. **Strict Schema & Bounds**: Every string field enforces `.size()` bounds; every document enforces exact allowed/required keys via `hasAll` and `hasOnly` on create and `affectedKeys().hasOnly(...)` on update.

## 2. The "Dirty Dozen" Adversarial Payloads (Must Return PERMISSION_DENIED)
1. **Unauthenticated Appointment Read**: Unauthenticated client attempts `list` or `get` on `/appointments`.
2. **Unverified Email Create**: User with `email_verified: false` attempts to create `/appointments/apt_1`.
3. **Identity Spoofing**: User A (`uid_a`) creates `/appointments/apt_1` with `patientId: "uid_b"`.
4. **Cross-Patient PII Read**: User A attempts `get` on `/appointments/apt_b` owned by `uid_b`.
5. **Unscoped List Query**: User A runs `getDocs(collection(db, "appointments"))` without `where("patientId", "==", uid_a)`.
6. **Shadow Field Injection**: User A creates `/users/uid_a` with an extra ghost field `{ isAdmin: true }`.
7. **Orphaned Appointment Without Slot Lock**: User A creates `/appointments/apt_1` without creating `/slotLocks/{slotLockId}` in the same batch.
8. **Slot Lock Hijack**: User A deletes `/slotLocks/lock_b` belonging to User B's appointment.
9. **Client Timestamp Spoofing**: User A sets `createdAt` to a backdated client timestamp instead of `serverTimestamp()`.
10. **Terminal State Resurrection**: User A attempts to update a `cancelled` appointment back to `confirmed`.
11. **Value Poisoning / Resource Exhaustion**: User A sends a 10,000-character `visitReason` or invalid `doctorId` containing `/` or spaces.
12. **Immutable Fee Tampering**: User A updates `consultationFeeInr` or `bookingCode` on an existing appointment.
