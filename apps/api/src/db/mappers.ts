import {
  companySchema,
  generationSchema,
  siteSchema,
  websiteContentSchema,
  type Company,
  type Generation,
  type Site,
} from '@website-factory/contracts';
import type { CompanyRow, GenerationRow, SiteRow } from './schema.js';

function iso(value: Date | null): string | null {
  return value ? value.toISOString() : null;
}

export function mapCompany(row: CompanyRow): Company {
  return companySchema.parse({
    id: row.id,
    legalName: row.legalName,
    displayName: row.displayName,
    registrationNumber: row.registrationNumber,
    taxNumber: row.taxNumber,
    niche: row.niche,
    status: row.status,
    email: row.email,
    phone: row.phone,
    websiteUrl: row.websiteUrl,
    addressLine1: row.addressLine1,
    postalCode: row.postalCode,
    city: row.city,
    countryCode: row.countryCode,
    source: row.source,
    notes: row.notes,
    createdAt: row.createdAt.toISOString(),
    updatedAt: row.updatedAt.toISOString(),
  });
}

export function mapSite(row: SiteRow): Site {
  return siteSchema.parse({
    id: row.id,
    companyId: row.companyId,
    slug: row.slug,
    theme: row.theme,
    status: row.status,
    content: row.content ? websiteContentSchema.parse(row.content) : null,
    provider: row.provider,
    model: row.model,
    generatedAt: iso(row.generatedAt),
    publishedAt: iso(row.publishedAt),
    createdAt: row.createdAt.toISOString(),
    updatedAt: row.updatedAt.toISOString(),
  });
}

export function mapGeneration(row: GenerationRow): Generation {
  return generationSchema.parse({
    id: row.id,
    companyId: row.companyId,
    siteId: row.siteId,
    provider: row.provider,
    model: row.model,
    promptVersion: row.promptVersion,
    status: row.status,
    inputTokens: row.inputTokens,
    outputTokens: row.outputTokens,
    estimatedCostUsd: Number(row.estimatedCostUsd),
    errorMessage: row.errorMessage,
    createdAt: row.createdAt.toISOString(),
    completedAt: iso(row.completedAt),
  });
}
