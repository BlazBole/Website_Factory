import type {
  PublicSite,
  Site,
  SiteListItem,
  UpdateSiteInput,
} from '@website-factory/contracts';
import { and, desc, eq, inArray, isNotNull, ne } from 'drizzle-orm';
import { db } from '../db/client.js';
import { mapCompany, mapSite } from '../db/mappers.js';
import { companies, sites, type NewSiteRow } from '../db/schema.js';

export async function listSites(): Promise<SiteListItem[]> {
  const rows = await db
    .select({ site: sites, company: companies })
    .from(sites)
    .innerJoin(companies, eq(sites.companyId, companies.id))
    .orderBy(desc(sites.updatedAt));

  return rows.map((row) => ({
    site: mapSite(row.site),
    company: mapCompany(row.company),
  }));
}

export async function getSite(id: string): Promise<SiteListItem | null> {
  const rows = await db
    .select({ site: sites, company: companies })
    .from(sites)
    .innerJoin(companies, eq(sites.companyId, companies.id))
    .where(eq(sites.id, id))
    .limit(1);

  const row = rows[0];
  return row
    ? {
        site: mapSite(row.site),
        company: mapCompany(row.company),
      }
    : null;
}

export async function updateSite(id: string, input: UpdateSiteInput): Promise<Site | null> {
  const values: Partial<NewSiteRow> = {};

  if (input.theme !== undefined) values.theme = input.theme;
  if (input.content !== undefined) {
    values.content = input.content;
    values.generatedAt = new Date();
    values.status = 'GENERATED';
    values.publishedAt = null;
  }

  if (Object.keys(values).length === 0) {
    const current = await db.select().from(sites).where(eq(sites.id, id)).limit(1);
    return current[0] ? mapSite(current[0]) : null;
  }

  const rows = await db.update(sites).set(values).where(eq(sites.id, id)).returning();
  return rows[0] ? mapSite(rows[0]) : null;
}

export async function publishSite(id: string): Promise<Site | null> {
  const rows = await db
    .update(sites)
    .set({ status: 'PUBLISHED', publishedAt: new Date() })
    .where(
      and(
        eq(sites.id, id),
        inArray(sites.status, ['GENERATED', 'PUBLISHED']),
        isNotNull(sites.content),
      ),
    )
    .returning();

  return rows[0] ? mapSite(rows[0]) : null;
}

export async function unpublishSite(id: string): Promise<Site | null> {
  const rows = await db
    .update(sites)
    .set({ status: 'GENERATED', publishedAt: null })
    .where(and(eq(sites.id, id), eq(sites.status, 'PUBLISHED')))
    .returning();

  return rows[0] ? mapSite(rows[0]) : null;
}

export async function getPublicSite(slug: string): Promise<PublicSite | null> {
  const rows = await db
    .select({ site: sites, company: companies })
    .from(sites)
    .innerJoin(companies, eq(sites.companyId, companies.id))
    .where(
      and(
        eq(sites.slug, slug),
        ne(sites.status, 'ARCHIVED'),
        inArray(sites.status, ['GENERATED', 'PUBLISHED']),
      ),
    )
    .limit(1);

  const row = rows[0];
  if (!row || !row.site.content) return null;

  const company = mapCompany(row.company);
  return {
    company: {
      id: company.id,
      legalName: company.legalName,
      displayName: company.displayName,
      niche: company.niche,
      email: company.email,
      phone: company.phone,
      websiteUrl: company.websiteUrl,
      addressLine1: company.addressLine1,
      postalCode: company.postalCode,
      city: company.city,
      countryCode: company.countryCode,
    },
    site: mapSite(row.site),
  };
}
