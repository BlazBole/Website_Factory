import 'server-only';

import {
  adminInvitationPreviewSchema,
  adminInvitationResultSchema,
  adminAuditOptionsSchema,
  adminSessionListSchema,
  adminUserListSchema,
  adminUserSchema,
  paginatedAdminAuditSchema,
  authLoginResponseSchema,
  authMeSchema,
  authMessageSchema,
  authTokenPairSchema,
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
  type AdminInvitationPreview,
  type AdminInvitationResult,
  type AdminAuditOptions,
  type AdminSession,
  type AdminUser,
  type AuditCategory,
  type AuditOutcome,
  type AuditSource,
  type AuthLoginResponse,
  type AuthTokenPair,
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
  type PaginatedAdminAudit,
  type PaginatedCompanies,
  type PublicSite,
  type Site,
  type SiteListItem,
  type StartDemoGenerationJobInput,
} from '@website-factory/contracts';
import { cookies, headers as nextHeaders } from 'next/headers';
import { z } from 'zod';
import { accessCookieName } from './auth-cookie-config';

export const apiUrl = process.env.API_INTERNAL_URL ?? 'http://localhost:4000';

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


async function addRequestContext(target: Headers): Promise<void> {
  const requestHeaders = await nextHeaders();
  const userAgent = requestHeaders.get('user-agent');
  const forwardedFor = requestHeaders.get('x-forwarded-for');
  const realIp = requestHeaders.get('x-real-ip');
  if (userAgent) target.set('user-agent', userAgent);
  if (forwardedFor) target.set('x-forwarded-for', forwardedFor);
  else if (realIp) target.set('x-forwarded-for', realIp);
}

export async function publicApiRequest<T>(
  path: string,
  schema: z.ZodType<T>,
  init: RequestInit = {},
): Promise<T> {
  const headers = new Headers(init.headers);
  headers.set('content-type', 'application/json');
  await addRequestContext(headers);

  const response = await fetch(`${apiUrl}${path}`, { ...init, headers, cache: 'no-store' });
  return parseResponse(response, schema);
}

export async function authenticatedRequest<T>(
  path: string,
  schema: z.ZodType<T>,
  init: RequestInit = {},
): Promise<T> {
  const cookieStore = await cookies();
  const accessToken = cookieStore.get(accessCookieName)?.value;
  if (!accessToken) throw new ApiError('Prijava je obvezna.', 401);

  const headers = new Headers(init.headers);
  headers.set('content-type', 'application/json');
  headers.set('authorization', `Bearer ${accessToken}`);
  await addRequestContext(headers);
  const response = await fetch(`${apiUrl}${path}`, { ...init, headers, cache: 'no-store' });
  return parseResponse(response, schema);
}

export const adminRequest = authenticatedRequest;

export async function beginLoginRequest(body: unknown): Promise<AuthLoginResponse> {
  return publicApiRequest('/api/v1/auth/login', authLoginResponseSchema, {
    method: 'POST',
    body: JSON.stringify(body),
  });
}

export async function verifyTwoFactorRequest(body: unknown): Promise<AuthTokenPair> {
  return publicApiRequest('/api/v1/auth/verify-2fa', authTokenPairSchema, {
    method: 'POST',
    body: JSON.stringify(body),
  });
}

export async function resendTwoFactorRequest(body: unknown): Promise<AuthLoginResponse> {
  return publicApiRequest('/api/v1/auth/resend-2fa', authLoginResponseSchema, {
    method: 'POST',
    body: JSON.stringify(body),
  });
}

export async function inspectInvitationRequest(token: string): Promise<AdminInvitationPreview> {
  return publicApiRequest('/api/v1/auth/invitation/inspect', adminInvitationPreviewSchema, {
    method: 'POST',
    body: JSON.stringify({ token }),
  });
}

export async function activateInvitationRequest(body: unknown): Promise<void> {
  await publicApiRequest('/api/v1/auth/activate', authMessageSchema, {
    method: 'POST',
    body: JSON.stringify(body),
  });
}

export async function getCurrentAdminData(): Promise<AdminUser> {
  const result = await authenticatedRequest('/api/v1/auth/me', authMeSchema);
  return result.user;
}

export async function getAdminSessionsData(): Promise<AdminSession[]> {
  return authenticatedRequest('/api/v1/auth/sessions', adminSessionListSchema);
}

export async function revokeOwnSessionRequest(id: string): Promise<void> {
  await authenticatedRequest(`/api/v1/auth/sessions/${id}`, authMessageSchema, { method: 'DELETE' });
}

export async function changePasswordRequest(body: unknown): Promise<void> {
  await authenticatedRequest('/api/v1/auth/change-password', authMessageSchema, {
    method: 'POST',
    body: JSON.stringify(body),
  });
}

export async function logoutCurrentSessionRequest(refreshToken?: string): Promise<void> {
  const accessToken = (await cookies()).get(accessCookieName)?.value;
  await publicApiRequest('/api/v1/auth/logout', authMessageSchema, {
    method: 'POST',
    headers: accessToken ? { authorization: `Bearer ${accessToken}` } : {},
    body: JSON.stringify({ ...(refreshToken ? { refreshToken } : {}) }),
  });
}


export type AdminAuditFilters = {
  page?: number;
  limit?: number;
  fromDate?: string;
  toDate?: string;
  actorUserId?: string;
  category?: AuditCategory;
  outcome?: AuditOutcome;
  source?: AuditSource;
  eventType?: string;
  endpoint?: string;
  method?: string;
  statusCode?: number;
  search?: string;
};

export async function getAdminAuditData(query: AdminAuditFilters): Promise<PaginatedAdminAudit> {
  const params = new URLSearchParams();
  if (query.page) params.set('page', String(query.page));
  if (query.limit) params.set('limit', String(query.limit));
  if (query.fromDate) params.set('fromDate', query.fromDate);
  if (query.toDate) params.set('toDate', query.toDate);
  if (query.actorUserId) params.set('actorUserId', query.actorUserId);
  if (query.category) params.set('category', query.category);
  if (query.outcome) params.set('outcome', query.outcome);
  if (query.source) params.set('source', query.source);
  if (query.eventType) params.set('eventType', query.eventType);
  if (query.endpoint) params.set('endpoint', query.endpoint);
  if (query.method) params.set('method', query.method);
  if (query.statusCode) params.set('statusCode', String(query.statusCode));
  if (query.search) params.set('search', query.search);
  const suffix = params.toString();
  return authenticatedRequest(
    `/api/v1/admin/audit${suffix ? `?${suffix}` : ''}`,
    paginatedAdminAuditSchema,
  );
}

export async function getAdminAuditOptionsData(): Promise<AdminAuditOptions> {
  return authenticatedRequest('/api/v1/admin/audit/options', adminAuditOptionsSchema);
}

export async function getAdminUsersData(): Promise<AdminUser[]> {
  return authenticatedRequest('/api/v1/admin/users', adminUserListSchema);
}

export async function inviteAdminRequest(body: unknown): Promise<AdminInvitationResult> {
  return authenticatedRequest('/api/v1/admin/users', adminInvitationResultSchema, {
    method: 'POST',
    body: JSON.stringify(body),
  });
}

export async function resendAdminInvitationRequest(id: string): Promise<AdminInvitationResult> {
  return authenticatedRequest(
    `/api/v1/admin/users/${id}/resend-invitation`,
    adminInvitationResultSchema,
    { method: 'POST', body: '{}' },
  );
}

export async function updateAdminStatusRequest(id: string, status: 'ACTIVE' | 'DISABLED'): Promise<AdminUser> {
  return authenticatedRequest(`/api/v1/admin/users/${id}/status`, adminUserSchema, {
    method: 'PATCH',
    body: JSON.stringify({ status }),
  });
}

export async function revokeAdminSessionsRequest(id: string): Promise<void> {
  await authenticatedRequest(`/api/v1/admin/users/${id}/revoke-sessions`, authMessageSchema, {
    method: 'POST',
    body: '{}',
  });
}

export async function deletePendingAdminRequest(id: string): Promise<void> {
  await authenticatedRequest(`/api/v1/admin/users/${id}`, authMessageSchema, { method: 'DELETE' });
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
  await adminRequest(`/api/v1/admin/companies/${id}`, z.object({ success: z.boolean() }), {
    method: 'DELETE',
  });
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
