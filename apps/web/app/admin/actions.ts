'use server';

import {
  bulkCompanyStatusInputSchema,
  createCompanyInputSchema,
  generateSiteInputSchema,
  startDemoGenerationJobInputSchema,
  updateCompanyInputSchema,
  updateSiteInputSchema,
  websiteContentSchema,
} from '@website-factory/contracts';
import { revalidatePath } from 'next/cache';
import { redirect } from 'next/navigation';
import {
  bulkUpdateCompanyStatusRequest,
  cancelDemoGenerationJobRequest,
  cancelRegistrySyncRequest,
  createCompanyRequest,
  deleteCompanyRequest,
  generateSiteEnvelopeRequest,
  publishSiteRequest,
  startDemoGenerationJobRequest,
  startRegistrySyncRequest,
  unpublishSiteRequest,
  updateCompanyRequest,
  updateSiteRequest,
} from '@/lib/api';

function value(formData: FormData, key: string): string {
  return String(formData.get(key) ?? '').trim();
}

function values(formData: FormData, key: string): string[] {
  return formData
    .getAll(key)
    .map((item) => String(item).trim())
    .filter(Boolean);
}

function nullableValue(formData: FormData, key: string): string | null {
  const result = value(formData, key);
  return result.length > 0 ? result : null;
}

function optionalValue(formData: FormData, key: string): string | undefined {
  const result = value(formData, key);
  return result.length > 0 ? result : undefined;
}

function booleanValue(formData: FormData, key: string): boolean {
  const raw = value(formData, key).toLowerCase();
  return raw === 'true' || raw === '1' || raw === 'on' || raw === 'yes';
}

function optionalPositiveInteger(formData: FormData, key: string): number | null {
  const raw = value(formData, key);
  if (!raw) return null;
  const parsed = Number(raw);
  if (!Number.isInteger(parsed) || parsed <= 0) {
    throw new Error(`${key} mora biti pozitivno celo število.`);
  }
  return parsed;
}

export async function createCompanyAction(formData: FormData): Promise<void> {
  const input = createCompanyInputSchema.parse({
    legalName: value(formData, 'legalName'),
    displayName: nullableValue(formData, 'displayName'),
    registrationNumber: nullableValue(formData, 'registrationNumber'),
    taxNumber: nullableValue(formData, 'taxNumber'),
    niche: value(formData, 'niche'),
    status: value(formData, 'status'),
    email: nullableValue(formData, 'email'),
    phone: nullableValue(formData, 'phone'),
    websiteUrl: nullableValue(formData, 'websiteUrl'),
    addressLine1: nullableValue(formData, 'addressLine1'),
    postalCode: nullableValue(formData, 'postalCode'),
    city: nullableValue(formData, 'city'),
    countryCode: value(formData, 'countryCode') || 'SI',
    source: value(formData, 'source') || 'manual',
    notes: nullableValue(formData, 'notes'),
  });

  const company = await createCompanyRequest(input);
  redirect(`/admin/companies/${company.id}`);
}

export async function updateCompanyAction(id: string, formData: FormData): Promise<void> {
  const input = updateCompanyInputSchema.parse({
    legalName: value(formData, 'legalName'),
    displayName: nullableValue(formData, 'displayName'),
    registrationNumber: nullableValue(formData, 'registrationNumber'),
    taxNumber: nullableValue(formData, 'taxNumber'),
    niche: value(formData, 'niche'),
    status: value(formData, 'status'),
    email: nullableValue(formData, 'email'),
    phone: nullableValue(formData, 'phone'),
    websiteUrl: nullableValue(formData, 'websiteUrl'),
    addressLine1: nullableValue(formData, 'addressLine1'),
    postalCode: nullableValue(formData, 'postalCode'),
    city: nullableValue(formData, 'city'),
    countryCode: value(formData, 'countryCode') || 'SI',
    source: value(formData, 'source') || 'manual',
    notes: nullableValue(formData, 'notes'),
  });

  await updateCompanyRequest(id, input);
  revalidatePath('/admin');
  revalidatePath('/admin/companies');
  revalidatePath(`/admin/companies/${id}`);
}

export async function deleteCompanyAction(id: string): Promise<void> {
  await deleteCompanyRequest(id);
  revalidatePath('/admin');
  revalidatePath('/admin/companies');
  revalidatePath('/admin/sites');
  redirect('/admin/companies');
}

export async function generateSiteAction(id: string, formData: FormData): Promise<void> {
  const provider = value(formData, 'provider');
  const theme = value(formData, 'theme');
  const classificationMode = value(formData, 'classificationMode');
  const input = generateSiteInputSchema.parse({
    provider: provider || undefined,
    theme: theme || undefined,
    classificationMode: classificationMode || undefined,
  });

  const result = await generateSiteEnvelopeRequest(id, input);
  revalidatePath('/admin');
  revalidatePath('/admin/companies');
  revalidatePath('/admin/sites');
  revalidatePath(`/admin/companies/${id}`);
  revalidatePath(`/admin/sites/${result.site.id}`);
  revalidatePath(`/demo/${result.site.slug}`);
}

export async function updateSiteAction(id: string, slug: string, formData: FormData): Promise<void> {
  const contentJson = value(formData, 'contentJson');
  const parsedContent: unknown = JSON.parse(contentJson);
  const content = websiteContentSchema.parse(parsedContent);
  const input = updateSiteInputSchema.parse({
    theme: value(formData, 'theme'),
    content,
  });

  await updateSiteRequest(id, input);
  revalidatePath('/admin/sites');
  revalidatePath(`/admin/sites/${id}`);
  revalidatePath(`/demo/${slug}`);
}

export async function publishSiteAction(id: string, slug: string): Promise<void> {
  await publishSiteRequest(id);
  revalidatePath('/admin');
  revalidatePath('/admin/companies');
  revalidatePath('/admin/sites');
  revalidatePath(`/admin/sites/${id}`);
  revalidatePath(`/demo/${slug}`);
}

export async function unpublishSiteAction(id: string, slug: string): Promise<void> {
  await unpublishSiteRequest(id);
  revalidatePath('/admin');
  revalidatePath('/admin/companies');
  revalidatePath('/admin/sites');
  revalidatePath(`/admin/sites/${id}`);
  revalidatePath(`/demo/${slug}`);
}

export async function startRegistrySyncAction(): Promise<void> {
  await startRegistrySyncRequest();
  revalidatePath('/admin/registry');
  revalidatePath('/admin/companies');
  redirect('/admin/registry');
}

export async function cancelRegistrySyncAction(id: string): Promise<void> {
  await cancelRegistrySyncRequest(id);
  revalidatePath('/admin/registry');
}

export async function bulkCompanyStatusAction(formData: FormData): Promise<void> {
  const input = bulkCompanyStatusInputSchema.parse({
    companyIds: values(formData, 'companyId'),
    status: value(formData, 'bulkStatus'),
  });
  await bulkUpdateCompanyStatusRequest(input);
  revalidatePath('/admin');
  revalidatePath('/admin/companies');
}

export async function startSelectedDemoJobAction(formData: FormData): Promise<void> {
  const input = startDemoGenerationJobInputSchema.parse({
    selectionMode: 'SELECTED',
    companyIds: values(formData, 'companyId'),
    filter: {
      sourceActiveOnly: false,
      excludeBranches: false,
      onlyWithoutSite: !booleanValue(formData, 'regenerateExisting'),
    },
    provider: optionalValue(formData, 'provider'),
    theme: value(formData, 'theme') || 'slate',
    classificationMode: value(formData, 'classificationMode') || 'hybrid',
    regenerateExisting: booleanValue(formData, 'regenerateExisting'),
  });

  const job = await startDemoGenerationJobRequest(input);
  revalidatePath('/admin/companies');
  revalidatePath('/admin/generation-jobs');
  redirect(`/admin/generation-jobs/${job.id}`);
}

export async function startFilteredDemoJobAction(formData: FormData): Promise<void> {
  const selectionMode = value(formData, 'selectionMode') || 'FILTERED';
  const filter = {
    ...(selectionMode === 'ALL'
      ? { source: 'opsi_prs' }
      : {
          ...(optionalValue(formData, 'filterSource')
            ? { source: optionalValue(formData, 'filterSource') }
            : {}),
          ...(optionalValue(formData, 'filterSearch')
            ? { search: optionalValue(formData, 'filterSearch') }
            : {}),
          ...(optionalValue(formData, 'filterStatus')
            ? { status: optionalValue(formData, 'filterStatus') }
            : {}),
          ...(optionalValue(formData, 'filterNiche')
            ? { niche: optionalValue(formData, 'filterNiche') }
            : {}),
          ...(optionalValue(formData, 'filterCity')
            ? { city: optionalValue(formData, 'filterCity') }
            : {}),
          ...(optionalValue(formData, 'filterOrganizationForm')
            ? { organizationForm: optionalValue(formData, 'filterOrganizationForm') }
            : {}),
        }),
    sourceActiveOnly: booleanValue(formData, 'sourceActiveOnly'),
    excludeBranches: booleanValue(formData, 'excludeBranches'),
    onlyWithoutSite: booleanValue(formData, 'onlyWithoutSite'),
  };

  const input = startDemoGenerationJobInputSchema.parse({
    selectionMode,
    companyIds: [],
    filter,
    maxCompanies: optionalPositiveInteger(formData, 'maxCompanies'),
    provider: optionalValue(formData, 'provider'),
    theme: value(formData, 'theme') || 'slate',
    classificationMode: value(formData, 'classificationMode') || 'hybrid',
    regenerateExisting: booleanValue(formData, 'regenerateExisting'),
    confirmation: optionalValue(formData, 'confirmation'),
  });

  const job = await startDemoGenerationJobRequest(input);
  revalidatePath('/admin/companies');
  revalidatePath('/admin/generation-jobs');
  redirect(`/admin/generation-jobs/${job.id}`);
}

export async function cancelDemoGenerationJobAction(id: string): Promise<void> {
  await cancelDemoGenerationJobRequest(id);
  revalidatePath('/admin/companies');
  revalidatePath('/admin/sites');
  revalidatePath('/admin/generation-jobs');
  revalidatePath(`/admin/generation-jobs/${id}`);
}
