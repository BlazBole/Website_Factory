import {
  bulkCompanyStatusResponseSchema,
  companySchema,
  companyWithSiteSchema,
  dashboardSchema,
  demoGenerationJobDetailSchema,
  demoGenerationJobListSchema,
  demoGenerationJobSchema,
  generationSchema,
  metadataSchema,
  opsiImportOverviewSchema,
  opsiSyncJobSchema,
  paginatedCompaniesSchema,
  publicSiteSchema,
  siteListItemSchema,
  siteListSchema,
  siteSchema,
  type BulkCompanyStatusInput,
  type Company,
  type CompanyStatus,
  type CompanyWithSite,
  type Dashboard,
  type DemoGenerationJob,
  type DemoGenerationJobDetail,
  type Generation,
  type Metadata,
  type Niche,
  type OpsiImportOverview,
  type OpsiSyncJob,
  type PaginatedCompanies,
  type PublicSite,
  type Site,
  type SiteListItem,
  type StartDemoGenerationJobInput,
} from '@website-factory/contracts';
import { z } from 'zod';

const apiUrl = process.env.API_INTERNAL_URL ?? 'http://localhost:4000';
const adminApiKey = process.env.ADMIN_API_KEY;

export class ApiError extends Error {
  constructor(
    message: string,
    readonly status: number,
    readonly payload?: unknown,
  ) {
    super(message);
  }
}

async function parseResponse<T>(response: Response, schema: z.ZodType<T>): Promise<T> {
  const payload: unknown = await response.json().catch(() => null);
  if (!response.ok) {
    const message =
      payload && typeof payload === 'object' && 'message' in payload
        ? String(payload.message)
        : `API request failed with status ${response.status}`;
    throw new ApiError(message, response.status, payload);
  }
  return schema.parse(payload);
}

export async function adminRequest<T>(
  path: string,
  schema: z.ZodType<T>,
  init: RequestInit = {},
): Promise<T> {
  const headers = new Headers(init.headers);
  headers.set('content-type', 'application/json');
  if (adminApiKey) headers.set('x-admin-api-key', adminApiKey);

  const response = await fetch(`${apiUrl}${path}`, {
    ...init,
    headers,
    cache: 'no-store',
  });
  return parseResponse(response, schema);
}

export async function getDashboardData(): Promise<Dashboard> {
  return adminRequest('/api/v1/admin/dashboard', dashboardSchema);
}

export async function getMetadataData(): Promise<Metadata> {
  return adminRequest('/api/v1/admin/metadata', metadataSchema);
}

export type CompanyListFilters = {
  page?: number;
  limit?: number;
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

export async function getCompaniesData(query: CompanyListFilters): Promise<PaginatedCompanies> {
  const params = new URLSearchParams();
  if (query.page) params.set('page', String(query.page));
  if (query.limit) params.set('limit', String(query.limit));
  if (query.search) params.set('search', query.search);
  if (query.status) params.set('status', query.status);
  if (query.niche) params.set('niche', query.niche);
  if (query.source) params.set('source', query.source);
  if (query.city) params.set('city', query.city);
  if (query.organizationForm) params.set('organizationForm', query.organizationForm);
  if (query.sourceActive !== undefined) params.set('sourceActive', String(query.sourceActive));
  if (query.isBranch !== undefined) params.set('isBranch', String(query.isBranch));
  if (query.onlyWithoutSite !== undefined) params.set('onlyWithoutSite', String(query.onlyWithoutSite));
  return adminRequest(`/api/v1/admin/companies?${params.toString()}`, paginatedCompaniesSchema);
}

export async function getCompanyData(id: string): Promise<CompanyWithSite> {
  return adminRequest(`/api/v1/admin/companies/${id}`, companyWithSiteSchema);
}

export async function getSitesData(): Promise<SiteListItem[]> {
  return adminRequest('/api/v1/admin/sites', siteListSchema);
}

export async function getSiteData(id: string): Promise<SiteListItem> {
  return adminRequest(`/api/v1/admin/sites/${id}`, siteListItemSchema);
}

export async function createCompanyRequest(body: unknown): Promise<Company> {
  return adminRequest('/api/v1/admin/companies', companySchema, {
    method: 'POST',
    body: JSON.stringify(body),
  });
}

export async function updateCompanyRequest(id: string, body: unknown): Promise<Company> {
  return adminRequest(`/api/v1/admin/companies/${id}`, companySchema, {
    method: 'PATCH',
    body: JSON.stringify(body),
  });
}

export async function bulkUpdateCompanyStatusRequest(body: BulkCompanyStatusInput): Promise<number> {
  const result = await adminRequest('/api/v1/admin/companies/bulk-status', bulkCompanyStatusResponseSchema, {
    method: 'PATCH',
    body: JSON.stringify(body),
  });
  return result.updated;
}

export async function deleteCompanyRequest(id: string): Promise<void> {
  const response = await fetch(`${apiUrl}/api/v1/admin/companies/${id}`, {
    method: 'DELETE',
    headers: adminApiKey ? { 'x-admin-api-key': adminApiKey } : {},
    cache: 'no-store',
  });
  if (!response.ok) throw new ApiError('Company could not be deleted.', response.status);
}

const generateEnvelopeSchema = z.object({ site: siteSchema, generation: generationSchema });

export async function generateSiteEnvelopeRequest(
  id: string,
  body: unknown,
): Promise<{ site: Site; generation: Generation }> {
  return adminRequest(`/api/v1/admin/companies/${id}/generate`, generateEnvelopeSchema, {
    method: 'POST',
    body: JSON.stringify(body),
  });
}

export async function updateSiteRequest(id: string, body: unknown): Promise<Site> {
  return adminRequest(`/api/v1/admin/sites/${id}`, siteSchema, {
    method: 'PATCH',
    body: JSON.stringify(body),
  });
}

export async function publishSiteRequest(id: string): Promise<Site> {
  return adminRequest(`/api/v1/admin/sites/${id}/publish`, siteSchema, {
    method: 'POST',
    body: '{}',
  });
}

export async function unpublishSiteRequest(id: string): Promise<Site> {
  return adminRequest(`/api/v1/admin/sites/${id}/unpublish`, siteSchema, {
    method: 'POST',
    body: '{}',
  });
}

export async function getRegistryOverviewData(): Promise<OpsiImportOverview> {
  return adminRequest('/api/v1/admin/registry/overview', opsiImportOverviewSchema);
}

export async function startRegistrySyncRequest(): Promise<OpsiSyncJob> {
  return adminRequest('/api/v1/admin/registry/sync', opsiSyncJobSchema, {
    method: 'POST',
    body: JSON.stringify({ force: false }),
  });
}

export async function cancelRegistrySyncRequest(id: string): Promise<OpsiSyncJob> {
  return adminRequest(`/api/v1/admin/registry/sync-jobs/${id}/cancel`, opsiSyncJobSchema, {
    method: 'POST',
    body: '{}',
  });
}

export async function getDemoGenerationJobsData(): Promise<DemoGenerationJob[]> {
  return adminRequest('/api/v1/admin/generation-jobs', demoGenerationJobListSchema);
}

export async function getDemoGenerationJobData(id: string): Promise<DemoGenerationJobDetail> {
  return adminRequest(`/api/v1/admin/generation-jobs/${id}`, demoGenerationJobDetailSchema);
}

export async function startDemoGenerationJobRequest(
  body: StartDemoGenerationJobInput,
): Promise<DemoGenerationJob> {
  return adminRequest('/api/v1/admin/generation-jobs', demoGenerationJobSchema, {
    method: 'POST',
    body: JSON.stringify(body),
  });
}

export async function cancelDemoGenerationJobRequest(id: string): Promise<DemoGenerationJob> {
  return adminRequest(`/api/v1/admin/generation-jobs/${id}/cancel`, demoGenerationJobSchema, {
    method: 'POST',
    body: '{}',
  });
}

export async function getPublicSiteData(slug: string): Promise<PublicSite | null> {
  const response = await fetch(`${apiUrl}/api/v1/public/sites/${encodeURIComponent(slug)}`, {
    cache: 'no-store',
  });
  if (response.status === 404) return null;
  return parseResponse(response, publicSiteSchema);
}
