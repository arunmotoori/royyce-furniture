/**
 * Royyce Furniture — Dirty Dozen Security Rule Verification Matrix
 * Maps each adversarial payload in security_spec.md to the rule gate that rejects it.
 */

export interface SecurityTestCase {
  id: number;
  name: string;
  targetPath: string;
  operation: 'get' | 'list' | 'create' | 'update' | 'delete';
  expectedOutcome: 'PERMISSION_DENIED';
  enforcingGate: string;
}

export const DIRTY_DOZEN_TESTS: SecurityTestCase[] = [
  {
    id: 1,
    name: 'Unauthenticated Product Create',
    targetPath: '/products/hack-sofa',
    operation: 'create',
    expectedOutcome: 'PERMISSION_DENIED',
    enforcingGate: 'isAdmin() requires request.auth != null and verified admin identity',
  },
  {
    id: 2,
    name: 'Shadow Field Injection (internalPrice on public Product)',
    targetPath: '/products/sofa-01',
    operation: 'create',
    expectedOutcome: 'PERMISSION_DENIED',
    enforcingGate: 'isValidProduct() enforces data.keys().hasOnly([...]) excluding internalPrice',
  },
  {
    id: 3,
    name: 'Public Read of Private Pricing',
    targetPath: '/productPricing/sofa-01',
    operation: 'get',
    expectedOutcome: 'PERMISSION_DENIED',
    enforcingGate: 'match /productPricing/{productId} allow get, list: if isAdmin()',
  },
  {
    id: 4,
    name: 'Public Read of Draft Product',
    targetPath: '/products/draft-sofa',
    operation: 'get',
    expectedOutcome: 'PERMISSION_DENIED',
    enforcingGate: "publicationStatus == 'Published' enforced on allow get and allow list",
  },
  {
    id: 5,
    name: 'Public Read of Discontinued Product',
    targetPath: '/products/old-sofa',
    operation: 'list',
    expectedOutcome: 'PERMISSION_DENIED',
    enforcingGate: "availabilityStatus != 'Discontinued' enforced on allow get and allow list",
  },
  {
    id: 6,
    name: 'Unverified Admin Email Spoof',
    targetPath: '/categories/sofas',
    operation: 'create',
    expectedOutcome: 'PERMISSION_DENIED',
    enforcingGate: 'isVerifiedEmail() mandates request.auth.token.email_verified == true',
  },
  {
    id: 7,
    name: 'Self-Privilege Escalation in /admins',
    targetPath: '/admins/attacker-uid',
    operation: 'create',
    expectedOutcome: 'PERMISSION_DENIED',
    enforcingGate: 'allow create on /admins requires existing isAdmin() authorization',
  },
  {
    id: 8,
    name: 'ID Poisoning Attack',
    targetPath: '/products/invalid.id.with.dots',
    operation: 'create',
    expectedOutcome: 'PERMISSION_DENIED',
    enforcingGate: "isValidId() enforces length <= 128 and '^[a-zA-Z0-9_\\\\-]+$'",
  },
  {
    id: 9,
    name: 'Orphaned Category Reference',
    targetPath: '/products/orphan-item',
    operation: 'create',
    expectedOutcome: 'PERMISSION_DENIED',
    enforcingGate: 'exists(/databases/$(database)/documents/categories/$(incoming().categoryId))',
  },
  {
    id: 10,
    name: 'Immutable createdAt Tampering',
    targetPath: '/products/sofa-01',
    operation: 'update',
    expectedOutcome: 'PERMISSION_DENIED',
    enforcingGate: 'incoming().createdAt == existing().createdAt and affectedKeys().hasOnly(...)',
  },
  {
    id: 11,
    name: 'Unbounded Array / Payload DoS',
    targetPath: '/products/sofa-01',
    operation: 'create',
    expectedOutcome: 'PERMISSION_DENIED',
    enforcingGate: 'isValidStringList(..., 12) and string .size() upper bounds',
  },
  {
    id: 12,
    name: 'Hidden Category / Gallery Scraping',
    targetPath: '/gallery/hidden-img',
    operation: 'get',
    expectedOutcome: 'PERMISSION_DENIED',
    enforcingGate: 'existing().isVisible == true enforced on allow get and allow list',
  },
];
