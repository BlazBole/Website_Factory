import {
  createHash,
  createHmac,
  randomBytes,
  randomInt,
  timingSafeEqual,
} from 'node:crypto';
import { SignJWT, jwtVerify, type JWTPayload } from 'jose';
import { config } from '../config.js';

const jwtKey = new TextEncoder().encode(config.AUTH_JWT_SECRET);
const canonicalUuidPattern = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;

export type AccessTokenClaims = JWTPayload & {
  sub: string;
  sid: string;
  email: string;
  role: 'ADMIN';
  tokenType: 'access';
};

export function randomSecret(bytes = 32): string {
  return randomBytes(bytes).toString('base64url');
}

export function hashToken(value: string): string {
  return createHash('sha256').update(value, 'utf8').digest('hex');
}

export function createStructuredToken(id: string): { token: string; secretHash: string } {
  const secret = randomSecret(32);
  return { token: `${id}.${secret}`, secretHash: hashToken(secret) };
}

export function parseStructuredToken(value: string): { id: string; secret: string } | null {
  const separator = value.indexOf('.');
  if (separator < 1 || separator === value.length - 1) return null;
  const id = value.slice(0, separator);
  const secret = value.slice(separator + 1);
  if (!canonicalUuidPattern.test(id) || secret.length < 32) return null;
  return { id, secret };
}

export function secureHashMatches(value: string, expectedHex: string): boolean {
  const actual = Buffer.from(hashToken(value), 'hex');
  const expected = Buffer.from(expectedHex, 'hex');
  return actual.length === expected.length && timingSafeEqual(actual, expected);
}


function refreshSecret(sessionId: string, version: number): string {
  return createHmac('sha256', config.AUTH_REFRESH_SECRET)
    .update(`refresh:${sessionId}:${version}`, 'utf8')
    .digest('base64url');
}

export function createRefreshToken(
  sessionId: string,
  version: number,
): { token: string; secretHash: string } {
  const secret = refreshSecret(sessionId, version);
  return {
    token: `${sessionId}.${version}.${secret}`,
    secretHash: hashToken(secret),
  };
}

export function parseRefreshToken(
  value: string,
): { id: string; version: number; secret: string } | null {
  const parts = value.split('.');
  if (parts.length !== 3) return null;
  const [id, rawVersion, secret] = parts;
  const version = Number(rawVersion);
  if (
    !id ||
    !canonicalUuidPattern.test(id) ||
    !Number.isSafeInteger(version) ||
    version < 1 ||
    !secret ||
    secret.length < 32
  ) {
    return null;
  }
  return { id, version, secret };
}

export function refreshTokenMatches(
  sessionId: string,
  version: number,
  providedSecret: string,
): boolean {
  const expected = Buffer.from(refreshSecret(sessionId, version), 'utf8');
  const actual = Buffer.from(providedSecret, 'utf8');
  return actual.length === expected.length && timingSafeEqual(actual, expected);
}

export function generateOtpCode(): string {
  return randomInt(0, 100_000_000).toString().padStart(8, '0');
}

export function hashOtp(challengeId: string, code: string): string {
  return createHmac('sha256', config.AUTH_OTP_SECRET)
    .update(`${challengeId}:${code}`, 'utf8')
    .digest('hex');
}

export function otpMatches(challengeId: string, code: string, expectedHex: string): boolean {
  const actual = Buffer.from(hashOtp(challengeId, code), 'hex');
  const expected = Buffer.from(expectedHex, 'hex');
  return actual.length === expected.length && timingSafeEqual(actual, expected);
}

export async function signAccessToken(input: {
  userId: string;
  sessionId: string;
  email: string;
}): Promise<{ token: string; expiresAt: Date }> {
  const now = Math.floor(Date.now() / 1000);
  const expiresAt = new Date((now + config.AUTH_ACCESS_TTL_SECONDS) * 1000);
  const token = await new SignJWT({
    sid: input.sessionId,
    email: input.email,
    role: 'ADMIN',
    tokenType: 'access',
  })
    .setProtectedHeader({ alg: 'HS256', typ: 'JWT' })
    .setSubject(input.userId)
    .setIssuer(config.AUTH_ISSUER)
    .setAudience(config.AUTH_AUDIENCE)
    .setIssuedAt(now)
    .setJti(randomSecret(16))
    .setExpirationTime(Math.floor(expiresAt.getTime() / 1000))
    .sign(jwtKey);

  return { token, expiresAt };
}

export async function verifyAccessToken(token: string): Promise<AccessTokenClaims> {
  const result = await jwtVerify(token, jwtKey, {
    issuer: config.AUTH_ISSUER,
    audience: config.AUTH_AUDIENCE,
    algorithms: ['HS256'],
  });
  const payload = result.payload;
  if (
    typeof payload.sub !== 'string' ||
    typeof payload.sid !== 'string' ||
    typeof payload.email !== 'string' ||
    payload.role !== 'ADMIN' ||
    payload.tokenType !== 'access'
  ) {
    throw new Error('INVALID_ACCESS_TOKEN');
  }
  return payload as AccessTokenClaims;
}
