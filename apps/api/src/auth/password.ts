import { randomBytes, scrypt, timingSafeEqual } from 'node:crypto';
import { config } from '../config.js';
import { AuthError } from './errors.js';

const KEY_LENGTH = 64;
const SALT_LENGTH = 16;
const FORMAT = 'scrypt-v1';
const COMMON_PASSWORDS = new Set([
  'password',
  'password123',
  '12345678901234',
  'qwerty123456789',
  'admin123456789',
  'letmein12345678',
  'websitefactory',
  'geslo123456789',
]);

function derive(password: string, salt: Buffer, n: number, r: number, p: number): Promise<Buffer> {
  return new Promise((resolve, reject) => {
    scrypt(
      password,
      salt,
      KEY_LENGTH,
      {
        N: n,
        r,
        p,
        maxmem: Math.max(128 * n * r + 1024 * 1024, 128 * 1024 * 1024),
      },
      (error, key) => {
        if (error) reject(error);
        else resolve(Buffer.from(key));
      },
    );
  });
}

export function validatePasswordStrength(password: string, email?: string): void {
  if (password.length < 14 || password.length > 128) {
    throw new AuthError(
      'PASSWORD_POLICY',
      400,
      'Geslo mora vsebovati od 14 do 128 znakov.',
    );
  }

  const normalized = password.normalize('NFKC').toLowerCase();
  const emailLocalPart = email?.split('@')[0]?.toLowerCase();
  if (COMMON_PASSWORDS.has(normalized) || (emailLocalPart && normalized.includes(emailLocalPart))) {
    throw new AuthError(
      'PASSWORD_POLICY',
      400,
      'Izberi unikatno geslo, ki ne vsebuje tvojega e-poštnega imena in ni med pogostimi gesli.',
    );
  }
}

export async function hashPassword(password: string): Promise<string> {
  const salt = randomBytes(SALT_LENGTH);
  const key = await derive(password, salt, config.AUTH_SCRYPT_N, config.AUTH_SCRYPT_R, config.AUTH_SCRYPT_P);
  return [
    FORMAT,
    String(config.AUTH_SCRYPT_N),
    String(config.AUTH_SCRYPT_R),
    String(config.AUTH_SCRYPT_P),
    salt.toString('base64url'),
    key.toString('base64url'),
  ].join('$');
}

export async function verifyPassword(password: string, encodedHash: string): Promise<boolean> {
  const parts = encodedHash.split('$');
  if (parts.length !== 6 || parts[0] !== FORMAT) return false;

  const n = Number(parts[1]);
  const r = Number(parts[2]);
  const p = Number(parts[3]);
  const salt = Buffer.from(parts[4] ?? '', 'base64url');
  const expected = Buffer.from(parts[5] ?? '', 'base64url');

  if (
    !Number.isSafeInteger(n) ||
    !Number.isSafeInteger(r) ||
    !Number.isSafeInteger(p) ||
    n < 8192 ||
    r < 1 ||
    p < 1 ||
    salt.length < 16 ||
    expected.length !== KEY_LENGTH
  ) {
    return false;
  }

  try {
    const actual = await derive(password, salt, n, r, p);
    return timingSafeEqual(actual, expected);
  } catch {
    return false;
  }
}

export async function consumeDummyPasswordWork(password: string): Promise<void> {
  const dummySalt = Buffer.from('d2Vic2l0ZS1mYWN0b3J5LWR1bW15LXNhbHQ', 'base64url').subarray(0, SALT_LENGTH);
  await derive(password, dummySalt, config.AUTH_SCRYPT_N, config.AUTH_SCRYPT_R, config.AUTH_SCRYPT_P);
}
