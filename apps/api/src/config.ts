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
});

export const config = envSchema.parse(process.env);
export type AppConfig = typeof config;
