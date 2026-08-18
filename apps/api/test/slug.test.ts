import { describe, expect, it } from 'vitest';
import { slugify } from '../src/lib/slug.js';

describe('slugify', () => {
  it('normalizes Slovenian characters and legal names', () => {
    expect(slugify('Računovodstvo Čebelica, Žan Kovač s.p.')).toBe(
      'racunovodstvo-cebelica-zan-kovac-s-p',
    );
  });
});
