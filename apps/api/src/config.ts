import { z } from 'zod';

const emptyToUndefined = (value: unknown) => (value === '' ? undefined : value);

const envSchema = z.object({
  NODE_ENV: z.enum(['development', 'test', 'production']).default('development'),
  HOST: z.string().default('0.0.0.0'),
  PORT: z.coerce.number().int().positive().default(4000),
  LOG_LEVEL: z.enum(['fatal', 'error', 'warn', 'info', 'debug', 'trace', 'silent']).default('info'),
  DATABASE_URL: z
    .string()
    .default('postgresql://website_factory:website_factory@localhost:5432/website_factory'),
  WEB_ORIGIN: z.string().default('http://localhost:3000'),
  ADMIN_API_KEY: z.preprocess(emptyToUndefined, z.string().min(12).optional()),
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
  OPSI_IMPORT_USER_AGENT: z.string().default('WebsiteFactoryMVP/0.2 (+local OPSI sync)'),
});

export const config = envSchema.parse(process.env);
export type AppConfig = typeof config;
