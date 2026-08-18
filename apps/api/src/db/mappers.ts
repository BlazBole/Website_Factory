import {
  companySchema,
  demoGenerationItemSchema,
  demoGenerationJobSchema,
  generationSchema,
  opsiSyncJobSchema,
  siteSchema,
  websiteContentSchema,
  type Company,
  type DemoGenerationItem,
  type DemoGenerationJob,
  type Generation,
  type OpsiSyncJob,
  type Site,
} from '@website-factory/contracts';
import type {
  CompanyRow,
  DemoGenerationItemRow,
  DemoGenerationJobRow,
  GenerationRow,
  OpsiSyncJobRow,
  SiteRow,
} from './schema.js';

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
    nicheConfidence: Number(row.nicheConfidence),
    nicheSource: row.nicheSource,
    nicheReason: row.nicheReason,
    classifiedAt: iso(row.classifiedAt),
    status: row.status,
    email: row.email,
    phone: row.phone,
    websiteUrl: row.websiteUrl,
    addressLine1: row.addressLine1,
    postalCode: row.postalCode,
    city: row.city,
    countryCode: row.countryCode,
    source: row.source,
    sourceId: row.sourceId,
    hseid: row.hseid,
    organizationForm: row.organizationForm,
    registrationAuthority: row.registrationAuthority,
    street: row.street,
    houseNumber: row.houseNumber,
    houseNumberAddition: row.houseNumberAddition,
    settlement: row.settlement,
    postOffice: row.postOffice,
    isBranch: row.isBranch,
    sourceActive: row.sourceActive,
    sourceLastSeenAt: iso(row.sourceLastSeenAt),
    sourceRemovedAt: iso(row.sourceRemovedAt),
    importedAt: iso(row.importedAt),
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

export function mapOpsiSyncJob(row: OpsiSyncJobRow): OpsiSyncJob {
  return opsiSyncJobSchema.parse({
    id: row.id,
    status: row.status,
    sourceUrl: row.sourceUrl,
    sourceEtag: row.sourceEtag,
    sourceLastModified: row.sourceLastModified,
    sourceContentLength: row.sourceContentLength,
    downloadedBytes: row.downloadedBytes,
    processedRows: row.processedRows,
    insertedCount: row.insertedCount,
    updatedCount: row.updatedCount,
    skippedCount: row.skippedCount,
    failedCount: row.failedCount,
    deactivatedCount: row.deactivatedCount,
    lastCompanyName: row.lastCompanyName,
    errorMessage: row.errorMessage,
    cancelRequested: row.cancelRequested,
    startedAt: iso(row.startedAt),
    completedAt: iso(row.completedAt),
    createdAt: row.createdAt.toISOString(),
    updatedAt: row.updatedAt.toISOString(),
  });
}

export function mapDemoGenerationJob(row: DemoGenerationJobRow): DemoGenerationJob {
  return demoGenerationJobSchema.parse({
    id: row.id,
    status: row.status,
    selectionMode: row.selectionMode,
    companyFilter: row.companyFilter,
    maxCompanies: row.maxCompanies,
    provider: row.provider,
    theme: row.theme,
    classificationMode: row.classificationMode,
    regenerateExisting: row.regenerateExisting,
    requestedCount: row.requestedCount,
    processedCount: row.processedCount,
    succeededCount: row.succeededCount,
    failedCount: row.failedCount,
    skippedCount: row.skippedCount,
    currentCompanyId: row.currentCompanyId,
    errorMessage: row.errorMessage,
    cancelRequested: row.cancelRequested,
    startedAt: iso(row.startedAt),
    completedAt: iso(row.completedAt),
    createdAt: row.createdAt.toISOString(),
    updatedAt: row.updatedAt.toISOString(),
  });
}

export function mapDemoGenerationItem(
  row: DemoGenerationItemRow,
  companyName: string,
): DemoGenerationItem {
  return demoGenerationItemSchema.parse({
    id: row.id,
    jobId: row.jobId,
    companyId: row.companyId,
    companyName,
    status: row.status,
    siteId: row.siteId,
    generationId: row.generationId,
    errorMessage: row.errorMessage,
    startedAt: iso(row.startedAt),
    completedAt: iso(row.completedAt),
    createdAt: row.createdAt.toISOString(),
  });
}
