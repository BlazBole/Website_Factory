import type { WebsiteContent } from '@website-factory/contracts';
import {
  char,
  integer,
  jsonb,
  numeric,
  pgTable,
  text,
  timestamp,
  uuid,
} from 'drizzle-orm/pg-core';

const timestamps = {
  createdAt: timestamp('created_at', { withTimezone: true, mode: 'date' }).notNull().defaultNow(),
  updatedAt: timestamp('updated_at', { withTimezone: true, mode: 'date' }).notNull().defaultNow(),
};

export const companies = pgTable('companies', {
  id: uuid('id').primaryKey().defaultRandom(),
  legalName: text('legal_name').notNull(),
  displayName: text('display_name'),
  registrationNumber: text('registration_number'),
  taxNumber: text('tax_number'),
  niche: text('niche').notNull().default('generic'),
  status: text('status').notNull().default('NEW'),
  email: text('email'),
  phone: text('phone'),
  websiteUrl: text('website_url'),
  addressLine1: text('address_line_1'),
  postalCode: text('postal_code'),
  city: text('city'),
  countryCode: char('country_code', { length: 2 }).notNull().default('SI'),
  source: text('source').notNull().default('manual'),
  sourcePayload: jsonb('source_payload').$type<Record<string, unknown>>().notNull().default({}),
  notes: text('notes'),
  ...timestamps,
});

export const sites = pgTable('sites', {
  id: uuid('id').primaryKey().defaultRandom(),
  companyId: uuid('company_id')
    .notNull()
    .unique()
    .references(() => companies.id, { onDelete: 'cascade' }),
  slug: text('slug').notNull().unique(),
  theme: text('theme').notNull().default('slate'),
  status: text('status').notNull().default('DRAFT'),
  content: jsonb('content').$type<WebsiteContent>(),
  provider: text('provider'),
  model: text('model'),
  generatedAt: timestamp('generated_at', { withTimezone: true, mode: 'date' }),
  publishedAt: timestamp('published_at', { withTimezone: true, mode: 'date' }),
  ...timestamps,
});

export const generations = pgTable('generations', {
  id: uuid('id').primaryKey().defaultRandom(),
  companyId: uuid('company_id')
    .notNull()
    .references(() => companies.id, { onDelete: 'cascade' }),
  siteId: uuid('site_id').references(() => sites.id, { onDelete: 'set null' }),
  provider: text('provider').notNull(),
  model: text('model').notNull(),
  promptVersion: text('prompt_version').notNull().default('website-copy-v1'),
  status: text('status').notNull().default('RUNNING'),
  inputTokens: integer('input_tokens').notNull().default(0),
  outputTokens: integer('output_tokens').notNull().default(0),
  estimatedCostUsd: numeric('estimated_cost_usd', { precision: 14, scale: 8 }).notNull().default('0'),
  requestPayload: jsonb('request_payload').$type<Record<string, unknown>>().notNull().default({}),
  responsePayload: jsonb('response_payload').$type<WebsiteContent>(),
  errorMessage: text('error_message'),
  createdAt: timestamp('created_at', { withTimezone: true, mode: 'date' }).notNull().defaultNow(),
  completedAt: timestamp('completed_at', { withTimezone: true, mode: 'date' }),
});

export type CompanyRow = typeof companies.$inferSelect;
export type NewCompanyRow = typeof companies.$inferInsert;
export type SiteRow = typeof sites.$inferSelect;
export type NewSiteRow = typeof sites.$inferInsert;
export type GenerationRow = typeof generations.$inferSelect;
