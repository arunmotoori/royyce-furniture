# Royyce Furniture — Firestore Security Specification (Phase 0)

## 1. Data Invariants
1. **No Public Pricing Exposure**: `internalPrice` is strictly isolated in `/productPricing/{productId}`, which denies all unauthenticated and non-admin reads (`allow read, write: if isAdmin()`).
2. **Draft & Discontinued Isolation**: Unauthenticated or non-admin visitors may only read `products` where `publicationStatus == 'Published'` and `availabilityStatus != 'Discontinued'`.
3. **Referential Category Integrity**: Creating or updating a product requires `exists(/databases/$(database)/documents/categories/$(incoming().categoryId))`.
4. **Admin-Only Mutations**: Only verified administrators (`isAdmin()`) can create, update, or delete any document across all collections.
5. **Path ID & Payload Boundaries**: All document IDs match `^[a-zA-Z0-9_\-]+$` (`<= 128` chars), all strings have strict `.size()` upper bounds, and all arrays are bounded (e.g., `<= 20` items).
6. **Temporal Integrity**: `createdAt == request.time` on creation and immutable on update; `updatedAt == request.time` on both creation and update.
7. **Email Verification Gate**: Email-based admin fallback checks strictly require `request.auth.token.email_verified == true`.

## 2. "Dirty Dozen" Attack Payloads (All Must Yield `PERMISSION_DENIED`)
1. **Unauthenticated Product Create**: Anonymous visitor writes `{ productName: "Hack Sofa" }` to `/products/hack`.
2. **Shadow Field Injection on Product**: Non-admin or admin attempts to write `{ ..., internalPrice: "50000" }` into `/products/{id}` (rejected by `hasOnly`).
3. **Public Read of Private Pricing**: Unauthenticated user calls `getDoc` on `/productPricing/sofa-01`.
4. **Public Read of Draft Product**: Unauthenticated user calls `getDoc` or `list` targeting a `publicationStatus == 'Draft'` product.
5. **Public Read of Discontinued Product**: Unauthenticated user queries a `Discontinued` product.
6. **Unverified Admin Email Spoof**: User with `email == 'arun.motoori@gmail.com'` and `email_verified == false` attempts to write to `/categories/sofas`.
7. **Self-Privilege Escalation**: Non-admin signed-in user attempts to create `/admins/{theirUid}` with `{ role: 'owner' }`.
8. **ID Poisoning Attack**: Attempt to write `/products/` with a 500-character or slash/dot-containing ID.
9. **Orphaned Category Reference**: Attempt to create a product referencing non-existent `categoryId: "nonexistent-cat"`.
10. **Immutable `createdAt` Tampering**: Attempt to alter `createdAt` during an update on `/products/{id}`.
11. **Unbounded Array / Payload DoS**: Attempt to write 50 `additionalImages` or a 50KB `shortDescription`.
12. **Hidden Gallery / Category Scraping**: Unauthenticated user reads a category with `isVisible == false` or gallery image with `isVisible == false`.
