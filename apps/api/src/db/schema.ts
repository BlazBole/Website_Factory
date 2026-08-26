import type {
  DemoGenerationJobStatus,
  DemoGenerationItemStatus,
  DemoSelectionMode,
  GenerationCompanyFilter,
  NicheClassificationMode,
  ThemeSelection,
  WebsiteContent,
} from '@website-factory/contracts';
import {
  bigint,
  boolean,
  char,
  integer,
  jsonb,
  numeric,
  pgTable,
  text,
  timestamp,
  uuid,
  type AnyPgColumn,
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
  nicheConfidence: numeric('niche_confidence', { precision: 5, scale: 4 }).notNull().default('0'),
  nicheSource: text('niche_source').notNull().default('manual'),
  nicheReason: text('niche_reason'),
  classifiedAt: timestamp('classified_at', { withTimezone: true, mode: 'date' }),
  status: text('status').notNull().default('NEW'),
  email: text('email'),
  phone: text('phone'),
  websiteUrl: text('website_url'),
  addressLine1: text('address_line_1'),
  postalCode: text('postal_code'),
  city: text('city'),
  countryCode: char('country_code', { length: 2 }).notNull().default('SI'),
  source: text('source').notNull().default('manual'),
  sourceId: text('source_id'),
  sourcePayload: jsonb('source_payload').$type<Record<string, unknown>>().notNull().default({}),
  hseid: text('hseid'),
  organizationForm: text('organization_form'),
  registrationAuthority: text('registration_authority'),
  street: text('street'),
  houseNumber: text('house_number'),
  houseNumberAddition: text('house_number_addition'),
  settlement: text('settlement'),
  postOffice: text('post_office'),
  isBranch: boolean('is_branch').notNull().default(false),
  sourceActive: boolean('source_active').notNull().default(true),
  sourceLastSeenAt: timestamp('source_last_seen_at', { withTimezone: true, mode: 'date' }),
  sourceRemovedAt: timestamp('source_removed_at', { withTimezone: true, mode: 'date' }),
  sourceSyncId: uuid('source_sync_id'),
  sourceRowHash: text('source_row_hash'),
  importedAt: timestamp('imported_at', { withTimezone: true, mode: 'date' }),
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

export const opsiSyncJobs = pgTable('opsi_sync_jobs', {
  id: uuid('id').primaryKey().defaultRandom(),
  status: text('status').notNull().default('QUEUED'),
  sourceUrl: text('source_url').notNull(),
  sourceEtag: text('source_etag'),
  sourceLastModified: text('source_last_modified'),
  sourceContentLength: bigint('source_content_length', { mode: 'number' }),
  downloadedBytes: bigint('downloaded_bytes', { mode: 'number' }).notNull().default(0),
  processedRows: integer('processed_rows').notNull().default(0),
  insertedCount: integer('inserted_count').notNull().default(0),
  updatedCount: integer('updated_count').notNull().default(0),
  skippedCount: integer('skipped_count').notNull().default(0),
  failedCount: integer('failed_count').notNull().default(0),
  deactivatedCount: integer('deactivated_count').notNull().default(0),
  lastCompanyName: text('last_company_name'),
  errorMessage: text('error_message'),
  cancelRequested: boolean('cancel_requested').notNull().default(false),
  startedAt: timestamp('started_at', { withTimezone: true, mode: 'date' }),
  completedAt: timestamp('completed_at', { withTimezone: true, mode: 'date' }),
  ...timestamps,
});

export const demoGenerationJobs = pgTable('demo_generation_jobs', {
  id: uuid('id').primaryKey().defaultRandom(),
  status: text('status').$type<DemoGenerationJobStatus>().notNull().default('QUEUED'),
  selectionMode: text('selection_mode').$type<DemoSelectionMode>().notNull(),
  companyFilter: jsonb('company_filter')
    .$type<GenerationCompanyFilter>()
    .notNull()
    .default({ sourceActiveOnly: true, excludeBranches: true, onlyWithoutSite: true }),
  maxCompanies: integer('max_companies'),
  provider: text('provider').notNull(),
  theme: text('theme').$type<ThemeSelection>().notNull(),
  classificationMode: text('classification_mode')
    .$type<NicheClassificationMode>()
    .notNull()
    .default('hybrid'),
  regenerateExisting: boolean('regenerate_existing').notNull().default(false),
  requestedCount: integer('requested_count').notNull().default(0),
  processedCount: integer('processed_count').notNull().default(0),
  succeededCount: integer('succeeded_count').notNull().default(0),
  failedCount: integer('failed_count').notNull().default(0),
  skippedCount: integer('skipped_count').notNull().default(0),
  currentCompanyId: uuid('current_company_id').references(() => companies.id, { onDelete: 'set null' }),
  errorMessage: text('error_message'),
  cancelRequested: boolean('cancel_requested').notNull().default(false),
  startedAt: timestamp('started_at', { withTimezone: true, mode: 'date' }),
  completedAt: timestamp('completed_at', { withTimezone: true, mode: 'date' }),
  ...timestamps,
});

export const demoGenerationItems = pgTable('demo_generation_items', {
  id: uuid('id').primaryKey().defaultRandom(),
  jobId: uuid('job_id')
    .notNull()
    .references(() => demoGenerationJobs.id, { onDelete: 'cascade' }),
  companyId: uuid('company_id')
    .notNull()
    .references(() => companies.id, { onDelete: 'cascade' }),
  status: text('status').$type<DemoGenerationItemStatus>().notNull().default('QUEUED'),
  siteId: uuid('site_id').references(() => sites.id, { onDelete: 'set null' }),
  generationId: uuid('generation_id').references(() => generations.id, { onDelete: 'set null' }),
  errorMessage: text('error_message'),
  startedAt: timestamp('started_at', { withTimezone: true, mode: 'date' }),
  completedAt: timestamp('completed_at', { withTimezone: true, mode: 'date' }),
  createdAt: timestamp('created_at', { withTimezone: true, mode: 'date' }).notNull().defaultNow(),
});

export type CompanyRow = typeof companies.$inferSelect;
export type NewCompanyRow = typeof companies.$inferInsert;
export type SiteRow = typeof sites.$inferSelect;
export type NewSiteRow = typeof sites.$inferInsert;
export type GenerationRow = typeof generations.$inferSelect;
export type OpsiSyncJobRow = typeof opsiSyncJobs.$inferSelect;
export type DemoGenerationJobRow = typeof demoGenerationJobs.$inferSelect;
export type DemoGenerationItemRow = typeof demoGenerationItems.$inferSelect;

export const adminUsers = pgTable('admin_users', {
  id: uuid('id').primaryKey().defaultRandom(),
  email: text('email').notNull(),
  fullName: text('full_name').notNull(),
  role: text('role').notNull().default('ADMIN'),
  status: text('status').notNull().default('PENDING'),
  passwordHash: text('password_hash'),
  emailVerifiedAt: timestamp('email_verified_at', { withTimezone: true, mode: 'date' }),
  passwordChangedAt: timestamp('password_changed_at', { withTimezone: true, mode: 'date' }),
  failedLoginCount: integer('failed_login_count').notNull().default(0),
  lockedUntil: timestamp('locked_until', { withTimezone: true, mode: 'date' }),
  lastLoginAt: timestamp('last_login_at', { withTimezone: true, mode: 'date' }),
  invitedBy: uuid('invited_by').references((): AnyPgColumn => adminUsers.id, { onDelete: 'set null' }),
  ...timestamps,
});

export const adminInvitations = pgTable('admin_invitations', {
  id: uuid('id').primaryKey().defaultRandom(),
  userId: uuid('user_id')
    .notNull()
    .references(() => adminUsers.id, { onDelete: 'cascade' }),
  tokenHash: text('token_hash').notNull(),
  expiresAt: timestamp('expires_at', { withTimezone: true, mode: 'date' }).notNull(),
  usedAt: timestamp('used_at', { withTimezone: true, mode: 'date' }),
  invalidatedAt: timestamp('invalidated_at', { withTimezone: true, mode: 'date' }),
  sentAt: timestamp('sent_at', { withTimezone: true, mode: 'date' }),
  sendError: text('send_error'),
  createdBy: uuid('created_by').references(() => adminUsers.id, { onDelete: 'set null' }),
  createdAt: timestamp('created_at', { withTimezone: true, mode: 'date' }).notNull().defaultNow(),
});

export const adminLoginChallenges = pgTable('admin_login_challenges', {
  id: uuid('id').primaryKey().defaultRandom(),
  userId: uuid('user_id')
    .notNull()
    .references(() => adminUsers.id, { onDelete: 'cascade' }),
  challengeTokenHash: text('challenge_token_hash').notNull(),
  otpHash: text('otp_hash').notNull(),
  attempts: integer('attempts').notNull().default(0),
  resendCount: integer('resend_count').notNull().default(0),
  maxAttempts: integer('max_attempts').notNull().default(5),
  expiresAt: timestamp('expires_at', { withTimezone: true, mode: 'date' }).notNull(),
  consumedAt: timestamp('consumed_at', { withTimezone: true, mode: 'date' }),
  invalidatedAt: timestamp('invalidated_at', { withTimezone: true, mode: 'date' }),
  requestedIp: text('requested_ip'),
  userAgent: text('user_agent'),
  sentAt: timestamp('sent_at', { withTimezone: true, mode: 'date' }),
  sendError: text('send_error'),
  createdAt: timestamp('created_at', { withTimezone: true, mode: 'date' }).notNull().defaultNow(),
});

export const adminSessions = pgTable('admin_sessions', {
  id: uuid('id').primaryKey().defaultRandom(),
  userId: uuid('user_id')
    .notNull()
    .references(() => adminUsers.id, { onDelete: 'cascade' }),
  refreshTokenHash: text('refresh_token_hash').notNull(),
  refreshVersion: integer('refresh_version').notNull().default(1),
  refreshRotatedAt: timestamp('refresh_rotated_at', { withTimezone: true, mode: 'date' }),
  expiresAt: timestamp('expires_at', { withTimezone: true, mode: 'date' }).notNull(),
  revokedAt: timestamp('revoked_at', { withTimezone: true, mode: 'date' }),
  revokedReason: text('revoked_reason'),
  lastSeenAt: timestamp('last_seen_at', { withTimezone: true, mode: 'date' }).notNull().defaultNow(),
  ipAddress: text('ip_address'),
  userAgent: text('user_agent'),
  createdAt: timestamp('created_at', { withTimezone: true, mode: 'date' }).notNull().defaultNow(),
});

export const adminAuditEvents = pgTable('admin_audit_events', {
  id: uuid('id').primaryKey().defaultRandom(),
  eventType: text('event_type').notNull(),
  category: text('category').notNull().default('SECURITY'),
  severity: text('severity').notNull().default('INFO'),
  outcome: text('outcome').notNull().default('SUCCESS'),
  source: text('source').notNull().default('SEMANTIC'),
  actorUserId: uuid('actor_user_id').references(() => adminUsers.id, { onDelete: 'set null' }),
  targetUserId: uuid('target_user_id').references(() => adminUsers.id, { onDelete: 'set null' }),
  sessionId: uuid('session_id').references(() => adminSessions.id, { onDelete: 'set null' }),
  ipAddress: text('ip_address'),
  userAgent: text('user_agent'),
  httpMethod: text('http_method'),
  routePattern: text('route_pattern'),
  requestPath: text('request_path'),
  statusCode: integer('status_code'),
  durationMs: integer('duration_ms'),
  requestId: text('request_id'),
  resourceType: text('resource_type'),
  resourceId: text('resource_id'),
  metadata: jsonb('metadata').$type<Record<string, unknown>>().notNull().default({}),
  createdAt: timestamp('created_at', { withTimezone: true, mode: 'date' }).notNull().defaultNow(),
});

export type AdminUserRow = typeof adminUsers.$inferSelect;
export type AdminInvitationRow = typeof adminInvitations.$inferSelect;
export type AdminLoginChallengeRow = typeof adminLoginChallenges.$inferSelect;
export type AdminSessionRow = typeof adminSessions.$inferSelect;
