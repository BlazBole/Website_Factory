'use server';

import {
  createCompanyInputSchema,
  generateSiteInputSchema,
  updateCompanyInputSchema,
  updateSiteInputSchema,
  websiteContentSchema,
} from '@website-factory/contracts';
import { revalidatePath } from 'next/cache';
import { redirect } from 'next/navigation';
import {
  createCompanyRequest,
  deleteCompanyRequest,
  generateSiteEnvelopeRequest,
  publishSiteRequest,
  unpublishSiteRequest,
  updateCompanyRequest,
  updateSiteRequest,
} from '@/lib/api';

function value(formData: FormData, key: string): string {
  return String(formData.get(key) ?? '').trim();
}

function nullableValue(formData: FormData, key: string): string | null {
  const result = value(formData, key);
  return result.length > 0 ? result : null;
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
  const input = generateSiteInputSchema.parse({
    provider: provider || undefined,
    theme: theme || undefined,
  });

  const result = await generateSiteEnvelopeRequest(id, input);
  revalidatePath('/admin');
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
  revalidatePath('/admin/sites');
  revalidatePath(`/admin/sites/${id}`);
  revalidatePath(`/demo/${slug}`);
}

export async function unpublishSiteAction(id: string, slug: string): Promise<void> {
  await unpublishSiteRequest(id);
  revalidatePath('/admin');
  revalidatePath('/admin/sites');
  revalidatePath(`/admin/sites/${id}`);
  revalidatePath(`/demo/${slug}`);
}
