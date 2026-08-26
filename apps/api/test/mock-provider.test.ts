import { websiteContentSchema, type Company } from '@website-factory/contracts';
import { describe, expect, it } from 'vitest';
import { MockWebsiteContentProvider } from '../src/services/content/mock-provider.js';

const company: Company = {
  id: '11111111-1111-4111-8111-111111111111',
  legalName: 'Test računovodstvo s.p.',
  displayName: 'Test računovodstvo',
  registrationNumber: null,
  taxNumber: null,
  niche: 'accounting',
  nicheConfidence: 0.96,
  nicheSource: 'rules',
  nicheReason: 'Testno pravilo.',
  classifiedAt: new Date(0).toISOString(),
  status: 'NEW',
  email: null,
  phone: null,
  websiteUrl: null,
  addressLine1: null,
  postalCode: null,
  city: 'Kranj',
  countryCode: 'SI',
  source: 'test',
  sourceId: null,
  hseid: null,
  organizationForm: null,
  registrationAuthority: null,
  street: null,
  houseNumber: null,
  houseNumberAddition: null,
  settlement: null,
  postOffice: null,
  isBranch: false,
  sourceActive: true,
  sourceLastSeenAt: null,
  sourceRemovedAt: null,
  importedAt: null,
  notes: null,
  createdAt: new Date(0).toISOString(),
  updatedAt: new Date(0).toISOString(),
};

describe('MockWebsiteContentProvider', () => {
  it('returns content that matches the shared schema', async () => {
    const provider = new MockWebsiteContentProvider();
    const result = await provider.generate({ company, theme: 'slate', experience: 'expert' });
    expect(websiteContentSchema.safeParse(result.content).success).toBe(true);
    expect(result.content.services).toHaveLength(6);
    expect(result.usage).toEqual({ inputTokens: 0, outputTokens: 0 });
  });

  it('keeps generated fields inside schema limits for long imported names', async () => {
    const provider = new MockWebsiteContentProvider();
    const result = await provider.generate({
      company: {
        ...company,
        legalName: 'Zelo dolgo pravno ime podjetja z dodatnimi poslovnimi oznakami in opisom dejavnosti, Primer Primer s.p.',
        displayName: null,
        city: 'Zelo dolgo ime kraja, ki je bilo uvoženo iz zunanjega vira in ga je treba omejiti',
      },
      theme: 'slate',
      experience: 'expert',
    });
    expect(websiteContentSchema.safeParse(result.content).success).toBe(true);
  });
});
