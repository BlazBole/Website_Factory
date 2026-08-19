import { z } from 'zod';

const emptyToUndefined = (value: unknown) => (value === '' ? undefined : value);
const booleanFromEnv = z.preprocess((value) => {
  if (typeof value !== 'string') return value;
  return ['1', 'true', 'yes', 'on'].includes(value.trim().toLowerCase());
}, z.boolean());

const envSchema = z
  .object({
    NODE_ENV: z.enum(['development', 'test', 'production']).default('development'),
    HOST: z.string().default('0.0.0.0'),
    PORT: z.coerce.number().int().positive().default(4000),
    LOG_LEVEL: z.enum(['fatal', 'error', 'warn', 'info', 'debug', 'trace', 'silent']).default('info'),
    DATABASE_URL: z
      .string()
      .default('postgresql://website_factory:website_factory@localhost:5432/website_factory'),
    WEB_ORIGIN: z.string().default('http://localhost:3000'),
    AUTH_PUBLIC_URL: z.string().url().default('http://localhost:3000'),
    AUTH_JWT_SECRET: z
      .string()
      .min(32)
      .default('local-development-jwt-secret-change-before-public-deploy-2026'),
    AUTH_OTP_SECRET: z
      .string()
      .min(32)
      .default('local-development-otp-secret-change-before-public-deploy-2026'),
    AUTH_REFRESH_SECRET: z
      .string()
      .min(32)
      .default('local-development-refresh-secret-change-before-public-deploy-2026'),
    AUTH_ISSUER: z.string().min(3).default('website-factory-api'),
    AUTH_AUDIENCE: z.string().min(3).default('website-factory-admin'),
    AUTH_ACCESS_TTL_SECONDS: z.coerce.number().int().min(120).max(3600).default(600),
    AUTH_REFRESH_TTL_SECONDS: z.coerce
      .number()
      .int()
      .min(3600)
      .max(60 * 60 * 24 * 30)
      .default(60 * 60 * 24 * 7),
    AUTH_OTP_TTL_SECONDS: z.coerce.number().int().min(120).max(1800).default(600),
    AUTH_INVITE_TTL_SECONDS: z.coerce
      .number()
      .int()
      .min(900)
      .max(60 * 60 * 24 * 7)
      .default(60 * 60 * 24),
    AUTH_OTP_MAX_ATTEMPTS: z.coerce.number().int().min(3).max(10).default(5),
    AUTH_OTP_MAX_RESENDS: z.coerce.number().int().min(1).max(10).default(3),
    AUTH_MAX_LOGIN_ATTEMPTS: z.coerce.number().int().min(3).max(20).default(5),
    AUTH_LOCKOUT_SECONDS: z.coerce.number().int().min(60).max(86400).default(900),
    AUTH_SESSION_TOUCH_SECONDS: z.coerce.number().int().min(30).max(3600).default(300),
    AUTH_REFRESH_REUSE_GRACE_SECONDS: z.coerce.number().int().min(5).max(120).default(10),
    AUTH_SCRYPT_N: z.coerce.number().int().min(8192).max(262144).default(32768),
    AUTH_SCRYPT_R: z.coerce.number().int().min(8).max(32).default(8),
    AUTH_SCRYPT_P: z.coerce.number().int().min(1).max(10).default(3),
    AUTH_COOKIE_SECURE: booleanFromEnv.default(false),
    AUTH_DEBUG_LINKS: booleanFromEnv.default(true),
    MAIL_MODE: z.enum(['console', 'smtp']).default('console'),
    SMTP_HOST: z.preprocess(emptyToUndefined, z.string().min(1).optional()),
    SMTP_PORT: z.coerce.number().int().min(1).max(65535).default(587),
    SMTP_SECURE: booleanFromEnv.default(false),
    SMTP_REQUIRE_TLS: booleanFromEnv.default(true),
    SMTP_USER: z.preprocess(emptyToUndefined, z.string().min(1).optional()),
    SMTP_PASSWORD: z.preprocess(emptyToUndefined, z.string().min(1).optional()),
    SMTP_FROM_EMAIL: z.preprocess(emptyToUndefined, z.string().email().optional()),
    SMTP_FROM_NAME: z.string().default('Website Factory'),
    SWAGGER_ENABLED: booleanFromEnv.default(true),
    CONTENT_PROVIDER: z.enum(['mock', 'openai']).default('mock'),
    OPENAI_API_KEY: z.preprocess(emptyToUndefined, z.string().min(1).optional()),
    OPENAI_MODEL: z.string().default('gpt-5.6-luna'),
    OPENAI_INPUT_USD_PER_MILLION: z.coerce.number().nonnegative().default(0.2),
    OPENAI_OUTPUT_USD_PER_MILLION: z.coerce.number().nonnegative().default(1.2),
    AI_NICHE_MIN_CONFIDENCE: z.coerce.number().min(0).max(1).default(0.72),
    OPSI_PRS_CSV_URL: z
      .string()
      .url()
      .default(
        'https://podatki.gov.si/dataset/9ee1a9aa-c224-4995-b2ad-3760d7af0748/resource/beb70929-3d0d-41c6-9af2-25d525d906d3/download/opsiprs.csv',
      ),
    OPSI_IMPORT_BATCH_SIZE: z.coerce.number().int().min(50).max(2000).default(500),
    OPSI_IMPORT_TIMEOUT_MS: z.coerce.number().int().min(60000).default(7200000),
    OPSI_MIN_EXPECTED_ROWS: z.coerce.number().int().min(1).default(100000),
    OPSI_IMPORT_USER_AGENT: z.string().default('WebsiteFactoryMVP/0.3 (+admin auth)'),
  })
  .superRefine((value, context) => {
    const publicUrl = new URL(value.AUTH_PUBLIC_URL);
    const localHosts = new Set(['localhost', '127.0.0.1', '::1']);
    const isLocalDeployment = localHosts.has(publicUrl.hostname.toLowerCase());

    if (!isLocalDeployment) {
      if (publicUrl.protocol !== 'https:') {
        context.addIssue({
          code: 'custom',
          path: ['AUTH_PUBLIC_URL'],
          message: 'A public AUTH_PUBLIC_URL must use HTTPS.',
        });
      }
      if (!value.AUTH_COOKIE_SECURE) {
        context.addIssue({
          code: 'custom',
          path: ['AUTH_COOKIE_SECURE'],
          message: 'AUTH_COOKIE_SECURE must be true on a public deployment.',
        });
      }
      if (value.AUTH_DEBUG_LINKS) {
        context.addIssue({
          code: 'custom',
          path: ['AUTH_DEBUG_LINKS'],
          message: 'AUTH_DEBUG_LINKS must be false on a public deployment.',
        });
      }
      if (value.MAIL_MODE !== 'smtp') {
        context.addIssue({
          code: 'custom',
          path: ['MAIL_MODE'],
          message: 'MAIL_MODE must be smtp on a public deployment.',
        });
      }
      if (!value.SMTP_SECURE && !value.SMTP_REQUIRE_TLS) {
        context.addIssue({
          code: 'custom',
          path: ['SMTP_REQUIRE_TLS'],
          message: 'Public SMTP delivery must use SMTPS or require STARTTLS.',
        });
      }
      if (
        value.AUTH_JWT_SECRET.includes('local-development') ||
        value.AUTH_JWT_SECRET.startsWith('replace-with-')
      ) {
        context.addIssue({
          code: 'custom',
          path: ['AUTH_JWT_SECRET'],
          message: 'Replace the development JWT secret before public deployment.',
        });
      }
      if (
        value.AUTH_OTP_SECRET.includes('local-development') ||
        value.AUTH_OTP_SECRET.startsWith('replace-with-')
      ) {
        context.addIssue({
          code: 'custom',
          path: ['AUTH_OTP_SECRET'],
          message: 'Replace the development OTP secret before public deployment.',
        });
      }
      if (
        value.AUTH_REFRESH_SECRET.includes('local-development') ||
        value.AUTH_REFRESH_SECRET.startsWith('replace-with-')
      ) {
        context.addIssue({
          code: 'custom',
          path: ['AUTH_REFRESH_SECRET'],
          message: 'Replace the development refresh-token secret before public deployment.',
        });
      }
      if (
        value.AUTH_JWT_SECRET === value.AUTH_OTP_SECRET ||
        value.AUTH_JWT_SECRET === value.AUTH_REFRESH_SECRET ||
        value.AUTH_OTP_SECRET === value.AUTH_REFRESH_SECRET
      ) {
        context.addIssue({
          code: 'custom',
          path: ['AUTH_REFRESH_SECRET'],
          message: 'JWT, OTP, and refresh-token secrets must be independent.',
        });
      }
    }

    if (value.MAIL_MODE === 'smtp') {
      if (!value.SMTP_HOST) {
        context.addIssue({ code: 'custom', path: ['SMTP_HOST'], message: 'SMTP_HOST is required.' });
      }
      if (!value.SMTP_FROM_EMAIL) {
        context.addIssue({
          code: 'custom',
          path: ['SMTP_FROM_EMAIL'],
          message: 'SMTP_FROM_EMAIL is required.',
        });
      }
      if ((value.SMTP_USER && !value.SMTP_PASSWORD) || (!value.SMTP_USER && value.SMTP_PASSWORD)) {
        context.addIssue({
          code: 'custom',
          path: ['SMTP_USER'],
          message: 'SMTP_USER and SMTP_PASSWORD must be configured together.',
        });
      }
    }
  });

export const config = envSchema.parse(process.env);
export type AppConfig = typeof config;
