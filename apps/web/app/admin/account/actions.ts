'use server';

import { ApiError, changePasswordRequest, revokeOwnSessionRequest } from '@/lib/api';
import { revalidatePath } from 'next/cache';
import { redirect } from 'next/navigation';

function accountUrl(kind: 'success' | 'error', message: string): string {
  return `/admin/account?${new URLSearchParams({ [kind]: message }).toString()}`;
}

export async function changePasswordAction(formData: FormData): Promise<never> {
  const currentPassword = String(formData.get('currentPassword') ?? '');
  const newPassword = String(formData.get('newPassword') ?? '');
  const confirmation = String(formData.get('newPasswordConfirmation') ?? '');
  if (newPassword !== confirmation) redirect(accountUrl('error', 'Novi gesli se ne ujemata.'));
  try {
    await changePasswordRequest({ currentPassword, newPassword });
    revalidatePath('/admin/account');
    redirect(accountUrl('success', 'Geslo je bilo spremenjeno. Druge seje so preklicane.'));
  } catch (error) {
    if (error instanceof ApiError) redirect(accountUrl('error', error.message));
    throw error;
  }
}

export async function revokeOwnSessionAction(formData: FormData): Promise<never> {
  try {
    await revokeOwnSessionRequest(String(formData.get('sessionId') ?? ''));
    revalidatePath('/admin/account');
    redirect(accountUrl('success', 'Seja je bila preklicana.'));
  } catch (error) {
    if (error instanceof ApiError) redirect(accountUrl('error', error.message));
    throw error;
  }
}
