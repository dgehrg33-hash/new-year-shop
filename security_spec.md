# Firestore Security Specification

## Data Invariants
1. User PII (`email`, `phone`, `address`) lives exclusively in `/users/{userId}/private/{docId}` or owner-scoped `/orders/{orderId}` and is readable only by the owner or verified admin.
2. Users cannot assign or escalate roles (`admins` collection is non-writable by clients).
3. All documents enforce strict key allowlists (`hasAll` + `hasOnly`), string `.size()` limits, valid ID regexes, and `request.time` server timestamps.
4. `allow list` queries strictly validate `resource.data.userId == request.auth.uid` or parent path ownership.
5. Terminal order statuses (`cancelled`, `refunded`, `delivered`) lock non-admin edits.
