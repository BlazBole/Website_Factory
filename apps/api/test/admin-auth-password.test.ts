import { describe, expect, it } from 'vitest';
import { AuthError } from '../src/auth/errors.js';
import {
  hashPassword,
  validatePasswordStrength,
  verifyPassword,
} from '../src/auth/password.js';

describe('admin password security', () => {
  it('hashes with a unique salt and verifies only the correct password', async () => {
    const password = 'Zelo dolgo in unikatno geslo 2026!';
    const first = await hashPassword(password);
    const second = await hashPassword(password);

    expect(first).not.toBe(second);
    expect(await verifyPassword(password, first)).toBe(true);
    expect(await verifyPassword('napačno geslo 123456', first)).toBe(false);
  });

  it('rejects short and account-derived passwords', () => {
    expect(() => validatePasswordStrength('prekratko')).toThrow(AuthError);
    expect(() =>
      validatePasswordStrength('blazbole-unikatno-geslo', 'blazbole@example.com'),
    ).toThrow(AuthError);
  });
});
