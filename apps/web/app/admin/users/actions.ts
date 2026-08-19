'use server';

import {
  ApiError,
  deletePendingAdminRequest,
  inviteAdminRequest,
  resendAdminInvitationRequest,
  revokeAdminSessionsRequest,
  updateAdminStatusRequest,
} from '@/lib/api';
import { revalidatePath } from 'next/cache';
import { redirect } from 'next/navigation';

function destination(kind: 'success' | 'error', message: string, debugUrl?: string | null): string {
  const params = new URLSearchParams({ [kind]: message });
  if (debugUrl) params.set('debugUrl', debugUrl);
  return `/admin/users?${params.toString()}`;
}

export async function inviteAdminAction(formData: FormData): Promise<never> {
  try {
    const result = await inviteAdminRequest({
      email: String(formData.get('email') ?? ''),
      fullName: String(formData.get('fullName') ?? ''),
    });
    revalidatePath('/admin/users');
    redirect(
      destination(
        'success',
        result.deliveryMode === 'smtp'
          ? 'Povabilo je bilo poslano po e-pošti.'
          : 'Povabilo je bilo ustvarjeno v lokalnem console načinu.',
        result.debugActivationUrl,
      ),
    );
  } catch (error) {
    if (error instanceof ApiError) redirect(destination('error', error.message));
    throw error;
  }
}

export async function resendInvitationAction(formData: FormData): Promise<never> {
  const id = String(formData.get('userId') ?? '');
  try {
    const result = await resendAdminInvitationRequest(id);
    revalidatePath('/admin/users');
    redirect(destination('success', 'Novo povabilo je bilo ustvarjeno.', result.debugActivationUrl));
  } catch (error) {
    if (error instanceof ApiError) redirect(destination('error', error.message));
    throw error;
  }
}

export async function updateAdminStatusAction(formData: FormData): Promise<never> {
  const id = String(formData.get('userId') ?? '');
  const status = String(formData.get('status') ?? '');
  if (status !== 'ACTIVE' && status !== 'DISABLED') redirect(destination('error', 'Neveljaven status.'));
  try {
    await updateAdminStatusRequest(id, status);
    revalidatePath('/admin/users');
    redirect(destination('success', status === 'ACTIVE' ? 'Račun je omogočen.' : 'Račun je onemogočen.'));
  } catch (error) {
    if (error instanceof ApiError) redirect(destination('error', error.message));
    throw error;
  }
}

export async function revokeAdminSessionsAction(formData: FormData): Promise<never> {
  try {
    await revokeAdminSessionsRequest(String(formData.get('userId') ?? ''));
    revalidatePath('/admin/users');
    redirect(destination('success', 'Aktivne seje administratorja so bile preklicane.'));
  } catch (error) {
    if (error instanceof ApiError) redirect(destination('error', error.message));
    throw error;
  }
}

export async function deletePendingAdminAction(formData: FormData): Promise<never> {
  try {
    await deletePendingAdminRequest(String(formData.get('userId') ?? ''));
    revalidatePath('/admin/users');
    redirect(destination('success', 'Čakajoči račun je bil odstranjen.'));
  } catch (error) {
    if (error instanceof ApiError) redirect(destination('error', error.message));
    throw error;
  }
}
