import { randomUUID } from 'node:crypto';
import { describe, expect, it } from 'vitest';
import {
  createRefreshToken,
  createStructuredToken,
  generateOtpCode,
  parseRefreshToken,
  parseStructuredToken,
  refreshTokenMatches,
  secureHashMatches,
  signAccessToken,
  verifyAccessToken,
} from '../src/auth/tokens.js';

describe('admin auth tokens', () => {
  it('creates hashed opaque one-time tokens', () => {
    const id = randomUUID();
    const created = createStructuredToken(id);
    const parsed = parseStructuredToken(created.token);

    expect(parsed?.id).toBe(id);
    expect(parsed && secureHashMatches(parsed.secret, created.secretHash)).toBe(true);
    expect(secureHashMatches('wrong-secret-value-that-is-long-enough', created.secretHash)).toBe(false);
  });

  it('creates deterministic, versioned refresh tokens for safe rotation retries', () => {
    const id = randomUUID();
    const first = createRefreshToken(id, 1);
    const same = createRefreshToken(id, 1);
    const rotated = createRefreshToken(id, 2);
    const parsed = parseRefreshToken(first.token);

    expect(first.token).toBe(same.token);
    expect(first.token).not.toBe(rotated.token);
    expect(parsed?.version).toBe(1);
    expect(parsed && refreshTokenMatches(parsed.id, parsed.version, parsed.secret)).toBe(true);
  });


  it('rejects malformed identifiers and modified refresh secrets', () => {
    expect(parseStructuredToken('not-a-uuid.secret-that-is-long-enough-to-look-valid')).toBeNull();
    expect(parseRefreshToken('not-a-uuid.1.secret-that-is-long-enough-to-look-valid')).toBeNull();

    const id = randomUUID();
    const refresh = createRefreshToken(id, 1);
    const parsed = parseRefreshToken(refresh.token);
    expect(parsed).not.toBeNull();
    expect(parsed && refreshTokenMatches(parsed.id, parsed.version, `${parsed.secret}x`)).toBe(false);
  });

  it('issues a short-lived signed access JWT with the required claims', async () => {
    const userId = randomUUID();
    const sessionId = randomUUID();
    const signed = await signAccessToken({ userId, sessionId, email: 'admin@example.com' });
    const claims = await verifyAccessToken(signed.token);

    expect(claims.sub).toBe(userId);
    expect(claims.sid).toBe(sessionId);
    expect(claims.role).toBe('ADMIN');
    expect(claims.tokenType).toBe('access');
  });


  it('rejects a modified access JWT', async () => {
    const signed = await signAccessToken({
      userId: randomUUID(),
      sessionId: randomUUID(),
      email: 'admin@example.com',
    });
    const [header, payload, signature] = signed.token.split('.');
    if (!header || !payload || !signature) throw new Error('Unexpected JWT format.');
    const index = Math.min(5, signature.length - 1);
    const replacement = signature[index] === 'a' ? 'b' : 'a';
    const tamperedSignature = `${signature.slice(0, index)}${replacement}${signature.slice(index + 1)}`;
    await expect(verifyAccessToken(`${header}.${payload}.${tamperedSignature}`)).rejects.toThrow();
  });

  it('generates an eight-digit OTP', () => {
    expect(generateOtpCode()).toMatch(/^\d{8}$/);
  });
});
