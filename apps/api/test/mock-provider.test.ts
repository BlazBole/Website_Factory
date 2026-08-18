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
  status: 'NEW',
  email: null,
  phone: null,
  websiteUrl: null,
  addressLine1: null,
  postalCode: null,
  city: 'Kranj',
  countryCode: 'SI',
  source: 'test',
  notes: null,
  createdAt: new Date(0).toISOString(),
  updatedAt: new Date(0).toISOString(),
};

describe('MockWebsiteContentProvider', () => {
  it('returns content that matches the shared schema', async () => {
    const provider = new MockWebsiteContentProvider();
    const result = await provider.generate({ company, theme: 'slate' });
    expect(websiteContentSchema.safeParse(result.content).success).toBe(true);
    expect(result.usage).toEqual({ inputTokens: 0, outputTokens: 0 });
  });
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
  });
  expect(websiteContentSchema.safeParse(result.content).success).toBe(true);
});
