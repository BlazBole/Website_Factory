import {
  companyStatusValues,
  contentProviderValues,
  nicheClassificationModeValues,
  nicheValues,
  siteStatusValues,
  themeSelectionValues,
  themeValues,
  websiteExperienceValues,
  type BulkCompanyStatusInput,
  type Company,
  type CompanyListItem,
  type CompanyStatus,
  type CompanyWithSite,
  type CreateCompanyInput,
  type Metadata,
  type Niche,
  type PaginatedCompanies,
  type UpdateCompanyInput,
} from '@website-factory/contracts';
import {
  and,
  count,
  desc,
  eq,
  ilike,
  inArray,
  isNull,
  or,
  type SQL,
} from 'drizzle-orm';
import { config } from '../config.js';
import { db } from '../db/client.js';
import { mapCompany, mapGeneration, mapSite } from '../db/mappers.js';
import { companies, generations, sites, type NewCompanyRow } from '../db/schema.js';
import { nullIfEmpty } from '../lib/nullable.js';

export type CompanyListQuery = {
  page: number;
  limit: number;
  search?: string;
  status?: CompanyStatus;
  niche?: Niche;
  source?: string;
  city?: string;
  organizationForm?: string;
  sourceActive?: boolean;
  isBranch?: boolean;
  onlyWithoutSite?: boolean;
};

function companyConditions(query: CompanyListQuery): SQL[] {
  const conditions: SQL[] = [];
  if (query.search) {
    const pattern = `%${query.search.trim()}%`;
    const condition = or(
      ilike(companies.legalName, pattern),
      ilike(companies.displayName, pattern),
      ilike(companies.city, pattern),
      ilike(companies.registrationNumber, pattern),
    );
    if (condition) conditions.push(condition);
  }
  if (query.status) conditions.push(eq(companies.status, query.status));
  if (query.niche) conditions.push(eq(companies.niche, query.niche));
  if (query.source) conditions.push(eq(companies.source, query.source));
  if (query.city) conditions.push(ilike(companies.city, `%${query.city}%`));
  if (query.organizationForm) {
    conditions.push(ilike(companies.organizationForm, `%${query.organizationForm}%`));
  }
  if (query.sourceActive !== undefined) conditions.push(eq(companies.sourceActive, query.sourceActive));
  if (query.isBranch !== undefined) conditions.push(eq(companies.isBranch, query.isBranch));
  if (query.onlyWithoutSite) conditions.push(isNull(sites.id));
  return conditions;
}

export async function listCompanies(query: CompanyListQuery): Promise<PaginatedCompanies> {
  const conditions = companyConditions(query);
  const where = conditions.length > 0 ? and(...conditions) : undefined;
  const offset = (query.page - 1) * query.limit;

  const [rows, totalRows] = await Promise.all([
    db
      .select({ company: companies, site: sites })
      .from(companies)
      .leftJoin(sites, eq(sites.companyId, companies.id))
      .where(where)
      .orderBy(desc(companies.createdAt))
      .limit(query.limit)
      .offset(offset),
    db
      .select({ value: count() })
      .from(companies)
      .leftJoin(sites, eq(sites.companyId, companies.id))
      .where(where),
  ]);

  const items: CompanyListItem[] = rows.map((row) => ({
    company: mapCompany(row.company),
    site: row.site
      ? {
          id: row.site.id,
          slug: row.site.slug,
          status: row.site.status as 'DRAFT' | 'GENERATED' | 'PUBLISHED' | 'ARCHIVED',
          provider: row.site.provider as 'mock' | 'openai' | null,
          generatedAt: row.site.generatedAt?.toISOString() ?? null,
        }
      : null,
  }));

  const total = totalRows[0]?.value ?? 0;
  return {
    items,
    page: query.page,
    limit: query.limit,
    total,
    totalPages: total === 0 ? 0 : Math.ceil(total / query.limit),
  };
}

export async function getCompany(id: string): Promise<CompanyWithSite | null> {
  const companyRows = await db.select().from(companies).where(eq(companies.id, id)).limit(1);
  const companyRow = companyRows[0];
  if (!companyRow) return null;

  const [siteRows, generationRows] = await Promise.all([
    db.select().from(sites).where(eq(sites.companyId, id)).limit(1),
    db
      .select()
      .from(generations)
      .where(eq(generations.companyId, id))
      .orderBy(desc(generations.createdAt))
      .limit(25),
  ]);

  return {
    company: mapCompany(companyRow),
    site: siteRows[0] ? mapSite(siteRows[0]) : null,
    generations: generationRows.map(mapGeneration),
  };
}

export async function createCompany(input: CreateCompanyInput): Promise<Company> {
  const now = new Date();
  const values: NewCompanyRow = {
    legalName: input.legalName.trim(),
    displayName: nullIfEmpty(input.displayName),
    registrationNumber: nullIfEmpty(input.registrationNumber),
    taxNumber: nullIfEmpty(input.taxNumber),
    niche: input.niche,
    nicheConfidence: '1',
    nicheSource: 'manual',
    nicheReason: 'Niša je bila izbrana pri ročnem vnosu.',
    classifiedAt: now,
    status: input.status,
    email: nullIfEmpty(input.email),
    phone: nullIfEmpty(input.phone),
    websiteUrl: nullIfEmpty(input.websiteUrl),
    addressLine1: nullIfEmpty(input.addressLine1),
    postalCode: nullIfEmpty(input.postalCode),
    city: nullIfEmpty(input.city),
    countryCode: input.countryCode.toUpperCase(),
    source: input.source,
    sourceId: nullIfEmpty(input.registrationNumber),
    sourcePayload: {},
    sourceActive: true,
    notes: nullIfEmpty(input.notes),
  };

  const rows = await db.insert(companies).values(values).returning();
  const row = rows[0];
  if (!row) throw new Error('Company insert did not return a row.');
  return mapCompany(row);
}

export async function updateCompany(id: string, input: UpdateCompanyInput): Promise<Company | null> {
  const currentRows = await db.select().from(companies).where(eq(companies.id, id)).limit(1);
  const current = currentRows[0];
  if (!current) return null;

  const values: Partial<NewCompanyRow> = {};
  const registryManaged = current.source === 'opsi_prs';

  // Identity and address fields from OPSI remain source-managed. Manual enrichment and sales
  // fields stay editable and survive future registry synchronizations.
  if (!registryManaged && input.legalName !== undefined) values.legalName = input.legalName.trim();
  if (!registryManaged && input.displayName !== undefined) values.displayName = nullIfEmpty(input.displayName);
  if (!registryManaged && input.registrationNumber !== undefined) {
    values.registrationNumber = nullIfEmpty(input.registrationNumber);
    values.sourceId = nullIfEmpty(input.registrationNumber);
  }
  if (input.taxNumber !== undefined) values.taxNumber = nullIfEmpty(input.taxNumber);
  if (input.niche !== undefined) {
    values.niche = input.niche;
    values.nicheConfidence = '1';
    values.nicheSource = 'manual';
    values.nicheReason = 'Niša je bila ročno nastavljena v administraciji.';
    values.classifiedAt = new Date();
  }
  if (input.status !== undefined) values.status = input.status;
  if (input.email !== undefined) values.email = nullIfEmpty(input.email);
  if (input.phone !== undefined) values.phone = nullIfEmpty(input.phone);
  if (input.websiteUrl !== undefined) values.websiteUrl = nullIfEmpty(input.websiteUrl);
  if (!registryManaged && input.addressLine1 !== undefined) values.addressLine1 = nullIfEmpty(input.addressLine1);
  if (!registryManaged && input.postalCode !== undefined) values.postalCode = nullIfEmpty(input.postalCode);
  if (!registryManaged && input.city !== undefined) values.city = nullIfEmpty(input.city);
  if (!registryManaged && input.countryCode !== undefined) values.countryCode = input.countryCode.toUpperCase();
  if (!registryManaged && input.source !== undefined) values.source = input.source;
  if (input.notes !== undefined) values.notes = nullIfEmpty(input.notes);

  if (Object.keys(values).length === 0) return mapCompany(current);

  const rows = await db.update(companies).set(values).where(eq(companies.id, id)).returning();
  return rows[0] ? mapCompany(rows[0]) : null;
}

export async function bulkUpdateCompanyStatus(input: BulkCompanyStatusInput): Promise<number> {
  const rows = await db
    .update(companies)
    .set({ status: input.status })
    .where(inArray(companies.id, input.companyIds))
    .returning({ id: companies.id });
  return rows.length;
}

export async function deleteCompany(id: string): Promise<boolean> {
  const rows = await db.delete(companies).where(eq(companies.id, id)).returning({ id: companies.id });
  return rows.length > 0;
}

export function getMetadata(): Metadata {
  return {
    niches: [...nicheValues],
    themes: [...themeValues],
    themeSelections: [...themeSelectionValues],
    websiteExperiences: [...websiteExperienceValues],
    companyStatuses: [...companyStatusValues],
    siteStatuses: [...siteStatusValues],
    providers: config.OPENAI_API_KEY ? [...contentProviderValues] : ['mock'],
    classificationModes: config.OPENAI_API_KEY
      ? [...nicheClassificationModeValues]
      : ['rules', 'hybrid'],
    openAiConfigured: Boolean(config.OPENAI_API_KEY),
  };
}
