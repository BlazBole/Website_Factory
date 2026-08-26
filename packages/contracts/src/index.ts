import { z } from 'zod';

export const nicheValues = [
  'accounting',
  'electrician',
  'hairdresser',
  'car_service',
  'construction',
  'plumbing',
  'cleaning',
  'landscaping',
  'carpentry',
  'transport',
  'hospitality',
  'legal',
  'health',
  'consulting',
  'it_services',
  'real_estate',
  'retail',
  'generic',
] as const;

export const themeValues = ['slate', 'warm', 'emerald'] as const;
export const themeSelectionValues = ['auto', ...themeValues] as const;
export const websiteExperienceValues = [
  'expert',
  'appointment',
  'rapid_service',
  'project_showcase',
  'local_business',
] as const;

type NicheValue = (typeof nicheValues)[number];
type ThemeValue = (typeof themeValues)[number];
type ThemeSelectionValue = (typeof themeSelectionValues)[number];
type WebsiteExperienceValue = (typeof websiteExperienceValues)[number];

export const nicheExperienceMap: Record<NicheValue, WebsiteExperienceValue> = {
  accounting: 'expert',
  electrician: 'rapid_service',
  hairdresser: 'appointment',
  car_service: 'rapid_service',
  construction: 'project_showcase',
  plumbing: 'rapid_service',
  cleaning: 'project_showcase',
  landscaping: 'project_showcase',
  carpentry: 'project_showcase',
  transport: 'rapid_service',
  hospitality: 'local_business',
  legal: 'expert',
  health: 'appointment',
  consulting: 'expert',
  it_services: 'expert',
  real_estate: 'project_showcase',
  retail: 'local_business',
  generic: 'expert',
};

export const nicheRecommendedThemeMap: Record<NicheValue, ThemeValue> = {
  accounting: 'slate',
  electrician: 'slate',
  hairdresser: 'warm',
  car_service: 'slate',
  construction: 'warm',
  plumbing: 'slate',
  cleaning: 'emerald',
  landscaping: 'emerald',
  carpentry: 'warm',
  transport: 'slate',
  hospitality: 'warm',
  legal: 'slate',
  health: 'emerald',
  consulting: 'slate',
  it_services: 'slate',
  real_estate: 'warm',
  retail: 'warm',
  generic: 'slate',
};

export function resolveWebsiteExperience(niche: NicheValue): WebsiteExperienceValue {
  return nicheExperienceMap[niche];
}

export function resolveWebsiteTheme(
  niche: NicheValue,
  selection: ThemeSelectionValue = 'auto',
): ThemeValue {
  return selection === 'auto' ? nicheRecommendedThemeMap[niche] : selection;
}
export const companyStatusValues = [
  'NEW',
  'QUALIFIED',
  'CONTENT_READY',
  'READY_FOR_OUTREACH',
  'CONTACTED',
  'WON',
  'LOST',
] as const;
export const siteStatusValues = ['DRAFT', 'GENERATED', 'PUBLISHED', 'ARCHIVED'] as const;
export const generationStatusValues = ['RUNNING', 'SUCCEEDED', 'FAILED'] as const;
export const contentProviderValues = ['mock', 'openai'] as const;
export const nicheClassificationModeValues = ['rules', 'hybrid', 'openai'] as const;
export const nicheClassificationSourceValues = ['manual', 'rules', 'openai', 'fallback'] as const;
export const opsiSyncStatusValues = [
  'QUEUED',
  'DOWNLOADING',
  'IMPORTING',
  'FINALIZING',
  'SUCCEEDED',
  'FAILED',
  'CANCELLED',
] as const;
export const demoSelectionModeValues = ['SELECTED', 'FILTERED', 'ALL'] as const;
export const demoGenerationJobStatusValues = [
  'QUEUED',
  'RUNNING',
  'SUCCEEDED',
  'PARTIAL',
  'FAILED',
  'CANCELLED',
] as const;
export const demoGenerationItemStatusValues = [
  'QUEUED',
  'RUNNING',
  'SUCCEEDED',
  'FAILED',
  'SKIPPED',
  'CANCELLED',
] as const;
export const adminUserStatusValues = ['PENDING', 'ACTIVE', 'DISABLED'] as const;

export const nicheSchema = z.enum(nicheValues);
export const themeSchema = z.enum(themeValues);
export const themeSelectionSchema = z.enum(themeSelectionValues);
export const websiteExperienceSchema = z.enum(websiteExperienceValues);
export const companyStatusSchema = z.enum(companyStatusValues);
export const siteStatusSchema = z.enum(siteStatusValues);
export const generationStatusSchema = z.enum(generationStatusValues);
export const contentProviderSchema = z.enum(contentProviderValues);
export const nicheClassificationModeSchema = z.enum(nicheClassificationModeValues);
export const nicheClassificationSourceSchema = z.enum(nicheClassificationSourceValues);
export const opsiSyncStatusSchema = z.enum(opsiSyncStatusValues);
export const demoSelectionModeSchema = z.enum(demoSelectionModeValues);
export const demoGenerationJobStatusSchema = z.enum(demoGenerationJobStatusValues);
export const demoGenerationItemStatusSchema = z.enum(demoGenerationItemStatusValues);
export const adminUserStatusSchema = z.enum(adminUserStatusValues);

const optionalText = z.string().trim().max(500).optional().nullable();
const optionalUrl = z.string().trim().url().optional().nullable();
const optionalEmail = z.string().trim().email().optional().nullable();
const isoDateString = z.string().datetime({ offset: true });

export const companySchema = z.object({
  id: z.string().uuid(),
  legalName: z.string(),
  displayName: z.string().nullable(),
  registrationNumber: z.string().nullable(),
  taxNumber: z.string().nullable(),
  niche: nicheSchema,
  nicheConfidence: z.number().min(0).max(1),
  nicheSource: nicheClassificationSourceSchema,
  nicheReason: z.string().nullable(),
  classifiedAt: isoDateString.nullable(),
  status: companyStatusSchema,
  email: z.string().nullable(),
  phone: z.string().nullable(),
  websiteUrl: z.string().nullable(),
  addressLine1: z.string().nullable(),
  postalCode: z.string().nullable(),
  city: z.string().nullable(),
  countryCode: z.string(),
  source: z.string(),
  sourceId: z.string().nullable(),
  hseid: z.string().nullable(),
  organizationForm: z.string().nullable(),
  registrationAuthority: z.string().nullable(),
  street: z.string().nullable(),
  houseNumber: z.string().nullable(),
  houseNumberAddition: z.string().nullable(),
  settlement: z.string().nullable(),
  postOffice: z.string().nullable(),
  isBranch: z.boolean(),
  sourceActive: z.boolean(),
  sourceLastSeenAt: isoDateString.nullable(),
  sourceRemovedAt: isoDateString.nullable(),
  importedAt: isoDateString.nullable(),
  notes: z.string().nullable(),
  createdAt: isoDateString,
  updatedAt: isoDateString,
});

export const createCompanyInputSchema = z
  .object({
    legalName: z.string().trim().min(2).max(250),
    displayName: z.string().trim().max(250).optional().nullable(),
    registrationNumber: z.string().trim().max(50).optional().nullable(),
    taxNumber: z.string().trim().max(50).optional().nullable(),
    niche: nicheSchema.default('generic'),
    status: companyStatusSchema.default('NEW'),
    email: optionalEmail,
    phone: optionalText,
    websiteUrl: optionalUrl,
    addressLine1: optionalText,
    postalCode: optionalText,
    city: optionalText,
    countryCode: z.string().trim().length(2).default('SI'),
    source: z.string().trim().max(50).default('manual'),
    notes: z.string().trim().max(5000).optional().nullable(),
  })
  .strict();

export const updateCompanyInputSchema = createCompanyInputSchema.partial().strict();

export const serviceItemSchema = z.object({
  title: z.string().trim().min(2).max(90),
  description: z.string().trim().min(10).max(320),
});

export const benefitItemSchema = z.object({
  title: z.string().trim().min(2).max(80),
  description: z.string().trim().min(10).max(240),
});

export const faqItemSchema = z.object({
  question: z.string().trim().min(5).max(180),
  answer: z.string().trim().min(10).max(500),
});

export const websiteContentSchema = z.object({
  hero: z.object({
    eyebrow: z.string().trim().min(2).max(80),
    headline: z.string().trim().min(8).max(130),
    subheadline: z.string().trim().min(20).max(320),
    primaryCtaLabel: z.string().trim().min(2).max(50),
  }),
  services: z.array(serviceItemSchema).min(3).max(6),
  benefits: z.array(benefitItemSchema).min(3).max(6),
  about: z.object({
    title: z.string().trim().min(5).max(100),
    paragraphs: z.array(z.string().trim().min(20).max(700)).min(1).max(3),
  }),
  faq: z.array(faqItemSchema).min(3).max(6),
  cta: z.object({
    headline: z.string().trim().min(8).max(120),
    text: z.string().trim().min(15).max(300),
    label: z.string().trim().min(2).max(50),
  }),
  seo: z.object({
    title: z.string().trim().min(8).max(70),
    description: z.string().trim().min(30).max(170),
  }),
});

export const siteSchema = z.object({
  id: z.string().uuid(),
  companyId: z.string().uuid(),
  slug: z.string(),
  theme: themeSchema,
  status: siteStatusSchema,
  content: websiteContentSchema.nullable(),
  provider: contentProviderSchema.nullable(),
  model: z.string().nullable(),
  generatedAt: isoDateString.nullable(),
  publishedAt: isoDateString.nullable(),
  createdAt: isoDateString,
  updatedAt: isoDateString,
});

export const generationSchema = z.object({
  id: z.string().uuid(),
  companyId: z.string().uuid(),
  siteId: z.string().uuid().nullable(),
  provider: contentProviderSchema,
  model: z.string(),
  promptVersion: z.string(),
  status: generationStatusSchema,
  inputTokens: z.number().int().nonnegative(),
  outputTokens: z.number().int().nonnegative(),
  estimatedCostUsd: z.number().nonnegative(),
  errorMessage: z.string().nullable(),
  createdAt: isoDateString,
  completedAt: isoDateString.nullable(),
});

export const generateSiteInputSchema = z
  .object({
    provider: contentProviderSchema.optional(),
    theme: themeSelectionSchema.optional(),
    classificationMode: nicheClassificationModeSchema.optional(),
  })
  .strict();

export const updateSiteInputSchema = z
  .object({
    theme: themeSchema.optional(),
    content: websiteContentSchema.optional(),
  })
  .strict();

export const companyWithSiteSchema = z.object({
  company: companySchema,
  site: siteSchema.nullable(),
  generations: z.array(generationSchema),
});

export const publicSiteSchema = z.object({
  company: companySchema.pick({
    id: true,
    legalName: true,
    displayName: true,
    niche: true,
    email: true,
    phone: true,
    websiteUrl: true,
    addressLine1: true,
    postalCode: true,
    city: true,
    countryCode: true,
  }),
  site: siteSchema,
});

export const dashboardSchema = z.object({
  companies: z.number().int().nonnegative(),
  generatedSites: z.number().int().nonnegative(),
  publishedSites: z.number().int().nonnegative(),
  generations: z.number().int().nonnegative(),
  failedGenerations: z.number().int().nonnegative(),
  estimatedAiCostUsd: z.number().nonnegative(),
  recentCompanies: z.array(companySchema).max(10),
});

export const companyListSiteSchema = siteSchema.pick({
  id: true,
  slug: true,
  status: true,
  provider: true,
  generatedAt: true,
});

export const companyListItemSchema = z.object({
  company: companySchema,
  site: companyListSiteSchema.nullable(),
});

export const paginatedCompaniesSchema = z.object({
  items: z.array(companyListItemSchema),
  page: z.number().int().positive(),
  limit: z.number().int().positive(),
  total: z.number().int().nonnegative(),
  totalPages: z.number().int().nonnegative(),
});

export const siteListItemSchema = z.object({
  site: siteSchema,
  company: companySchema,
});

export const siteListSchema = z.array(siteListItemSchema);

export const metadataSchema = z.object({
  niches: z.array(nicheSchema),
  themes: z.array(themeSchema),
  themeSelections: z.array(themeSelectionSchema),
  websiteExperiences: z.array(websiteExperienceSchema),
  companyStatuses: z.array(companyStatusSchema),
  siteStatuses: z.array(siteStatusSchema),
  providers: z.array(contentProviderSchema),
  classificationModes: z.array(nicheClassificationModeSchema),
  openAiConfigured: z.boolean(),
});

export const opsiSyncJobSchema = z.object({
  id: z.string().uuid(),
  status: opsiSyncStatusSchema,
  sourceUrl: z.string().url(),
  sourceEtag: z.string().nullable(),
  sourceLastModified: z.string().nullable(),
  sourceContentLength: z.number().int().nonnegative().nullable(),
  downloadedBytes: z.number().int().nonnegative(),
  processedRows: z.number().int().nonnegative(),
  insertedCount: z.number().int().nonnegative(),
  updatedCount: z.number().int().nonnegative(),
  skippedCount: z.number().int().nonnegative(),
  failedCount: z.number().int().nonnegative(),
  deactivatedCount: z.number().int().nonnegative(),
  lastCompanyName: z.string().nullable(),
  errorMessage: z.string().nullable(),
  cancelRequested: z.boolean(),
  startedAt: isoDateString.nullable(),
  completedAt: isoDateString.nullable(),
  createdAt: isoDateString,
  updatedAt: isoDateString,
});

export const startOpsiSyncInputSchema = z.object({ force: z.boolean().default(false) }).strict();

export const opsiImportOverviewSchema = z.object({
  source: z.object({
    code: z.literal('opsi_prs'),
    label: z.string(),
    datasetUrl: z.string().url(),
    note: z.string(),
  }),
  latestSyncJob: opsiSyncJobSchema.nullable(),
  importedCompanyCount: z.number().int().nonnegative(),
  activeCompanyCount: z.number().int().nonnegative(),
  inactiveCompanyCount: z.number().int().nonnegative(),
  companiesWithoutDemoCount: z.number().int().nonnegative(),
});

export const generationCompanyFilterSchema = z
  .object({
    source: z.string().trim().max(50).optional(),
    search: z.string().trim().max(200).optional(),
    status: companyStatusSchema.optional(),
    niche: nicheSchema.optional(),
    city: z.string().trim().max(120).optional(),
    organizationForm: z.string().trim().max(250).optional(),
    sourceActiveOnly: z.boolean().default(true),
    excludeBranches: z.boolean().default(true),
    onlyWithoutSite: z.boolean().default(true),
  })
  .strict();

export const startDemoGenerationJobInputSchema = z
  .object({
    selectionMode: demoSelectionModeSchema,
    companyIds: z.array(z.string().uuid()).max(5000).default([]),
    filter: generationCompanyFilterSchema.default({
      sourceActiveOnly: true,
      excludeBranches: true,
      onlyWithoutSite: true,
    }),
    maxCompanies: z.number().int().min(1).max(300000).nullable().optional(),
    provider: contentProviderSchema.optional(),
    theme: themeSelectionSchema.default('auto'),
    classificationMode: nicheClassificationModeSchema.default('hybrid'),
    regenerateExisting: z.boolean().default(false),
    confirmation: z.string().trim().max(50).optional(),
  })
  .strict()
  .superRefine((value, context) => {
    if (value.selectionMode === 'SELECTED' && value.companyIds.length === 0) {
      context.addIssue({
        code: 'custom',
        path: ['companyIds'],
        message: 'Izberi vsaj eno podjetje.',
      });
    }
    if (value.selectionMode !== 'SELECTED' && value.companyIds.length > 0) {
      context.addIssue({
        code: 'custom',
        path: ['companyIds'],
        message: 'companyIds so dovoljeni samo pri načinu SELECTED.',
      });
    }
    if (
      (value.selectionMode === 'ALL' || value.selectionMode === 'FILTERED') &&
      value.maxCompanies == null &&
      value.confirmation !== 'GENERIRAJ VSE'
    ) {
      context.addIssue({
        code: 'custom',
        path: ['confirmation'],
        message: 'Za neomejeno opravilo vpiši GENERIRAJ VSE.',
      });
    }
  });

export const demoGenerationJobSchema = z.object({
  id: z.string().uuid(),
  status: demoGenerationJobStatusSchema,
  selectionMode: demoSelectionModeSchema,
  companyFilter: generationCompanyFilterSchema,
  maxCompanies: z.number().int().positive().nullable(),
  provider: contentProviderSchema,
  theme: themeSelectionSchema,
  classificationMode: nicheClassificationModeSchema,
  regenerateExisting: z.boolean(),
  requestedCount: z.number().int().nonnegative(),
  processedCount: z.number().int().nonnegative(),
  succeededCount: z.number().int().nonnegative(),
  failedCount: z.number().int().nonnegative(),
  skippedCount: z.number().int().nonnegative(),
  currentCompanyId: z.string().uuid().nullable(),
  errorMessage: z.string().nullable(),
  cancelRequested: z.boolean(),
  startedAt: isoDateString.nullable(),
  completedAt: isoDateString.nullable(),
  createdAt: isoDateString,
  updatedAt: isoDateString,
});

export const demoGenerationItemSchema = z.object({
  id: z.string().uuid(),
  jobId: z.string().uuid(),
  companyId: z.string().uuid(),
  companyName: z.string(),
  status: demoGenerationItemStatusSchema,
  siteId: z.string().uuid().nullable(),
  generationId: z.string().uuid().nullable(),
  errorMessage: z.string().nullable(),
  startedAt: isoDateString.nullable(),
  completedAt: isoDateString.nullable(),
  createdAt: isoDateString,
});

export const demoGenerationJobDetailSchema = z.object({
  job: demoGenerationJobSchema,
  recentItems: z.array(demoGenerationItemSchema).max(100),
});

export const demoGenerationJobListSchema = z.array(demoGenerationJobSchema);

export const bulkCompanyStatusInputSchema = z
  .object({
    companyIds: z.array(z.string().uuid()).min(1).max(5000),
    status: companyStatusSchema,
  })
  .strict();

export const bulkCompanyStatusResponseSchema = z.object({ updated: z.number().int().nonnegative() });


const authEmailSchema = z.string().trim().toLowerCase().email().max(320);
export const adminPasswordSchema = z
  .string()
  .min(14, 'Geslo mora vsebovati najmanj 14 znakov.')
  .max(128, 'Geslo je predolgo.');

export const adminUserSchema = z.object({
  id: z.string().uuid(),
  email: z.string().email(),
  fullName: z.string(),
  role: z.literal('ADMIN'),
  status: adminUserStatusSchema,
  emailVerifiedAt: isoDateString.nullable(),
  passwordChangedAt: isoDateString.nullable(),
  lockedUntil: isoDateString.nullable(),
  lastLoginAt: isoDateString.nullable(),
  invitedBy: z.string().uuid().nullable(),
  createdAt: isoDateString,
  updatedAt: isoDateString,
});

export const authLoginInputSchema = z
  .object({
    email: authEmailSchema,
    password: z.string().min(1).max(128),
  })
  .strict();

export const authLoginResponseSchema = z.object({
  challengeToken: z.string().min(20),
  expiresAt: isoDateString,
});

export const authVerifyTwoFactorInputSchema = z
  .object({
    challengeToken: z.string().min(20).max(500),
    code: z.string().regex(/^\d{8}$/, 'Vnesi 8-mestno kodo.'),
  })
  .strict();

export const authResendTwoFactorInputSchema = z
  .object({ challengeToken: z.string().min(20).max(500) })
  .strict();

export const authRefreshInputSchema = z
  .object({ refreshToken: z.string().min(20).max(1000) })
  .strict();

export const authLogoutInputSchema = z
  .object({ refreshToken: z.string().min(20).max(1000).optional() })
  .strict();

export const authTokenPairSchema = z.object({
  accessToken: z.string().min(20),
  refreshToken: z.string().min(20),
  accessExpiresAt: isoDateString,
  refreshExpiresAt: isoDateString,
  user: adminUserSchema,
});

export const authMeSchema = z.object({ user: adminUserSchema });
export const authMessageSchema = z.object({ success: z.boolean(), message: z.string() });

export const inspectAdminInvitationInputSchema = z
  .object({ token: z.string().min(20).max(500) })
  .strict();

export const adminInvitationPreviewSchema = z.object({
  email: z.string().email(),
  fullName: z.string(),
  expiresAt: isoDateString,
});

export const activateAdminInputSchema = z
  .object({
    token: z.string().min(20).max(500),
    password: adminPasswordSchema,
  })
  .strict();

export const inviteAdminInputSchema = z
  .object({
    email: authEmailSchema,
    fullName: z.string().trim().min(2).max(160),
  })
  .strict();

export const adminInvitationResultSchema = z.object({
  user: adminUserSchema,
  expiresAt: isoDateString,
  deliveryMode: z.enum(['smtp', 'console']),
  debugActivationUrl: z.string().url().nullable(),
});

export const adminUserListSchema = z.array(adminUserSchema);

export const updateAdminUserStatusInputSchema = z
  .object({ status: z.enum(['ACTIVE', 'DISABLED']) })
  .strict();

export const adminSessionSchema = z.object({
  id: z.string().uuid(),
  userId: z.string().uuid(),
  current: z.boolean(),
  expired: z.boolean(),
  expiresAt: isoDateString,
  revokedAt: isoDateString.nullable(),
  revokedReason: z.string().nullable(),
  lastSeenAt: isoDateString,
  ipAddress: z.string().nullable(),
  userAgent: z.string().nullable(),
  createdAt: isoDateString,
});

export const adminSessionListSchema = z.array(adminSessionSchema);

export const auditCategoryValues = ['SECURITY', 'APPLICATION', 'ADMIN_ACCESS', 'SYSTEM'] as const;
export const auditSeverityValues = ['INFO', 'WARN', 'ERROR', 'CRITICAL'] as const;
export const auditOutcomeValues = ['SUCCESS', 'DENIED', 'FAILED'] as const;
export const auditSourceValues = ['SEMANTIC', 'HTTP'] as const;

export const auditCategorySchema = z.enum(auditCategoryValues);
export const auditSeveritySchema = z.enum(auditSeverityValues);
export const auditOutcomeSchema = z.enum(auditOutcomeValues);
export const auditSourceSchema = z.enum(auditSourceValues);

export const adminAuditActorSchema = z.object({
  id: z.string().uuid(),
  email: z.string().email(),
  fullName: z.string(),
});

export const adminAuditEventSchema = z.object({
  id: z.string().uuid(),
  eventType: z.string(),
  category: auditCategorySchema,
  severity: auditSeveritySchema,
  outcome: auditOutcomeSchema,
  source: auditSourceSchema,
  actor: adminAuditActorSchema.nullable(),
  target: adminAuditActorSchema.nullable(),
  sessionId: z.string().uuid().nullable(),
  ipAddress: z.string().nullable(),
  userAgent: z.string().nullable(),
  httpMethod: z.string().nullable(),
  routePattern: z.string().nullable(),
  requestPath: z.string().nullable(),
  statusCode: z.number().int().min(100).max(599).nullable(),
  durationMs: z.number().int().nonnegative().nullable(),
  requestId: z.string().nullable(),
  resourceType: z.string().nullable(),
  resourceId: z.string().nullable(),
  metadata: z.record(z.string(), z.unknown()),
  createdAt: isoDateString,
});

export const adminAuditSummarySchema = z.object({
  total: z.number().int().nonnegative(),
  successes: z.number().int().nonnegative(),
  denied: z.number().int().nonnegative(),
  failed: z.number().int().nonnegative(),
  securityEvents: z.number().int().nonnegative(),
  httpRequests: z.number().int().nonnegative(),
  uniqueActors: z.number().int().nonnegative(),
});

export const paginatedAdminAuditSchema = z.object({
  items: z.array(adminAuditEventSchema),
  page: z.number().int().positive(),
  limit: z.number().int().positive(),
  total: z.number().int().nonnegative(),
  totalPages: z.number().int().nonnegative(),
  summary: adminAuditSummarySchema,
});

export const adminAuditOptionsSchema = z.object({
  users: z.array(adminAuditActorSchema),
  eventTypes: z.array(z.string()),
  endpoints: z.array(z.string()),
  methods: z.array(z.string()),
});

export const changeAdminPasswordInputSchema = z
  .object({
    currentPassword: z.string().min(1).max(128),
    newPassword: adminPasswordSchema,
  })
  .strict();

export type Niche = z.infer<typeof nicheSchema>;
export type Theme = z.infer<typeof themeSchema>;
export type ThemeSelection = z.infer<typeof themeSelectionSchema>;
export type WebsiteExperience = z.infer<typeof websiteExperienceSchema>;
export type CompanyStatus = z.infer<typeof companyStatusSchema>;
export type SiteStatus = z.infer<typeof siteStatusSchema>;
export type ContentProvider = z.infer<typeof contentProviderSchema>;
export type NicheClassificationMode = z.infer<typeof nicheClassificationModeSchema>;
export type NicheClassificationSource = z.infer<typeof nicheClassificationSourceSchema>;
export type OpsiSyncStatus = z.infer<typeof opsiSyncStatusSchema>;
export type DemoSelectionMode = z.infer<typeof demoSelectionModeSchema>;
export type DemoGenerationJobStatus = z.infer<typeof demoGenerationJobStatusSchema>;
export type DemoGenerationItemStatus = z.infer<typeof demoGenerationItemStatusSchema>;
export type Company = z.infer<typeof companySchema>;
export type CreateCompanyInput = z.infer<typeof createCompanyInputSchema>;
export type UpdateCompanyInput = z.infer<typeof updateCompanyInputSchema>;
export type WebsiteContent = z.infer<typeof websiteContentSchema>;
export type Site = z.infer<typeof siteSchema>;
export type Generation = z.infer<typeof generationSchema>;
export type GenerateSiteInput = z.infer<typeof generateSiteInputSchema>;
export type UpdateSiteInput = z.infer<typeof updateSiteInputSchema>;
export type CompanyWithSite = z.infer<typeof companyWithSiteSchema>;
export type PublicSite = z.infer<typeof publicSiteSchema>;
export type Dashboard = z.infer<typeof dashboardSchema>;
export type CompanyListItem = z.infer<typeof companyListItemSchema>;
export type PaginatedCompanies = z.infer<typeof paginatedCompaniesSchema>;
export type SiteListItem = z.infer<typeof siteListItemSchema>;
export type Metadata = z.infer<typeof metadataSchema>;
export type OpsiSyncJob = z.infer<typeof opsiSyncJobSchema>;
export type StartOpsiSyncInput = z.infer<typeof startOpsiSyncInputSchema>;
export type OpsiImportOverview = z.infer<typeof opsiImportOverviewSchema>;
export type GenerationCompanyFilter = z.infer<typeof generationCompanyFilterSchema>;
export type StartDemoGenerationJobInput = z.infer<typeof startDemoGenerationJobInputSchema>;
export type DemoGenerationJob = z.infer<typeof demoGenerationJobSchema>;
export type DemoGenerationItem = z.infer<typeof demoGenerationItemSchema>;
export type DemoGenerationJobDetail = z.infer<typeof demoGenerationJobDetailSchema>;
export type BulkCompanyStatusInput = z.infer<typeof bulkCompanyStatusInputSchema>;

export type AdminUserStatus = z.infer<typeof adminUserStatusSchema>;
export type AdminUser = z.infer<typeof adminUserSchema>;
export type AuthLoginInput = z.infer<typeof authLoginInputSchema>;
export type AuthLoginResponse = z.infer<typeof authLoginResponseSchema>;
export type AuthVerifyTwoFactorInput = z.infer<typeof authVerifyTwoFactorInputSchema>;
export type AuthResendTwoFactorInput = z.infer<typeof authResendTwoFactorInputSchema>;
export type AuthRefreshInput = z.infer<typeof authRefreshInputSchema>;
export type AuthTokenPair = z.infer<typeof authTokenPairSchema>;
export type AdminInvitationPreview = z.infer<typeof adminInvitationPreviewSchema>;
export type InviteAdminInput = z.infer<typeof inviteAdminInputSchema>;
export type AdminInvitationResult = z.infer<typeof adminInvitationResultSchema>;
export type AdminSession = z.infer<typeof adminSessionSchema>;
export type AuditCategory = z.infer<typeof auditCategorySchema>;
export type AuditSeverity = z.infer<typeof auditSeveritySchema>;
export type AuditOutcome = z.infer<typeof auditOutcomeSchema>;
export type AuditSource = z.infer<typeof auditSourceSchema>;
export type AdminAuditEvent = z.infer<typeof adminAuditEventSchema>;
export type AdminAuditSummary = z.infer<typeof adminAuditSummarySchema>;
export type PaginatedAdminAudit = z.infer<typeof paginatedAdminAuditSchema>;
export type AdminAuditOptions = z.infer<typeof adminAuditOptionsSchema>;
