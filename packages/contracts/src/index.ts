import { z } from 'zod';

export const nicheValues = ['accounting', 'electrician', 'hairdresser', 'generic'] as const;
export const themeValues = ['slate', 'warm', 'emerald'] as const;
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

export const nicheSchema = z.enum(nicheValues);
export const themeSchema = z.enum(themeValues);
export const companyStatusSchema = z.enum(companyStatusValues);
export const siteStatusSchema = z.enum(siteStatusValues);
export const generationStatusSchema = z.enum(generationStatusValues);
export const contentProviderSchema = z.enum(contentProviderValues);

const optionalText = z.string().trim().max(500).optional().nullable();
const optionalUrl = z.string().trim().url().optional().nullable();
const optionalEmail = z.string().trim().email().optional().nullable();

export const companySchema = z.object({
  id: z.string().uuid(),
  legalName: z.string(),
  displayName: z.string().nullable(),
  registrationNumber: z.string().nullable(),
  taxNumber: z.string().nullable(),
  niche: nicheSchema,
  status: companyStatusSchema,
  email: z.string().nullable(),
  phone: z.string().nullable(),
  websiteUrl: z.string().nullable(),
  addressLine1: z.string().nullable(),
  postalCode: z.string().nullable(),
  city: z.string().nullable(),
  countryCode: z.string(),
  source: z.string(),
  notes: z.string().nullable(),
  createdAt: z.string(),
  updatedAt: z.string(),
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
  generatedAt: z.string().nullable(),
  publishedAt: z.string().nullable(),
  createdAt: z.string(),
  updatedAt: z.string(),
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
  createdAt: z.string(),
  completedAt: z.string().nullable(),
});

export const generateSiteInputSchema = z
  .object({
    provider: contentProviderSchema.optional(),
    theme: themeSchema.optional(),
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

export const paginatedCompaniesSchema = z.object({
  items: z.array(companySchema),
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
  companyStatuses: z.array(companyStatusSchema),
  siteStatuses: z.array(siteStatusSchema),
  providers: z.array(contentProviderSchema),
  openAiConfigured: z.boolean(),
});

export type Niche = z.infer<typeof nicheSchema>;
export type Theme = z.infer<typeof themeSchema>;
export type CompanyStatus = z.infer<typeof companyStatusSchema>;
export type SiteStatus = z.infer<typeof siteStatusSchema>;
export type ContentProvider = z.infer<typeof contentProviderSchema>;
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
export type PaginatedCompanies = z.infer<typeof paginatedCompaniesSchema>;
export type SiteListItem = z.infer<typeof siteListItemSchema>;
export type Metadata = z.infer<typeof metadataSchema>;
