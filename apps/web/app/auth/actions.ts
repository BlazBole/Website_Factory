'use server';

import {
  activateInvitationRequest,
  ApiError,
  beginLoginRequest,
  logoutCurrentSessionRequest,
  resendTwoFactorRequest,
  verifyTwoFactorRequest,
} from '@/lib/api';
import {
  clearAuthCookies,
  clearInvitationCookie,
  getChallengeCookie,
  getInvitationCookie,
  getRefreshCookie,
  setAuthTokenCookies,
  setChallengeCookie,
} from '@/lib/auth-session';
import { redirect } from 'next/navigation';

function safeNext(value: FormDataEntryValue | null): string {
  const raw = typeof value === 'string' ? value : '';
  return raw.startsWith('/admin') && !raw.startsWith('//') ? raw : '/admin';
}

function errorUrl(path: string, message: string, next?: string): string {
  const url = new URL(path, 'http://website-factory.local');
  url.searchParams.set('error', message);
  if (next) url.searchParams.set('next', next);
  return `${url.pathname}${url.search}`;
}

export async function loginAction(formData: FormData): Promise<never> {
  const email = String(formData.get('email') ?? '');
  const password = String(formData.get('password') ?? '');
  const next = safeNext(formData.get('next'));
  try {
    const result = await beginLoginRequest({ email, password });
    await setChallengeCookie(result.challengeToken);
  } catch (error) {
    const message = error instanceof ApiError ? error.message : 'Prijava ni uspela.';
    redirect(errorUrl('/auth/login', message, next));
  }
  redirect(`/auth/verify?next=${encodeURIComponent(next)}`);
}

export async function verifyTwoFactorAction(formData: FormData): Promise<never> {
  const challengeToken = await getChallengeCookie();
  const code = String(formData.get('code') ?? '').replace(/\s+/g, '');
  const next = safeNext(formData.get('next'));
  if (!challengeToken) redirect(errorUrl('/auth/login', 'Prijavna seja je potekla.', next));

  try {
    const pair = await verifyTwoFactorRequest({ challengeToken, code });
    await setAuthTokenCookies(pair);
  } catch (error) {
    const message = error instanceof ApiError ? error.message : 'Kode ni bilo mogoče potrditi.';
    redirect(errorUrl('/auth/verify', message, next));
  }
  redirect(next);
}

export async function resendTwoFactorAction(formData: FormData): Promise<never> {
  const challengeToken = await getChallengeCookie();
  const next = safeNext(formData.get('next'));
  if (!challengeToken) redirect(errorUrl('/auth/login', 'Prijavna seja je potekla.', next));
  try {
    const result = await resendTwoFactorRequest({ challengeToken });
    await setChallengeCookie(result.challengeToken);
  } catch (error) {
    const message = error instanceof ApiError ? error.message : 'Kode ni bilo mogoče ponovno poslati.';
    redirect(errorUrl('/auth/verify', message, next));
  }
  redirect(`/auth/verify?sent=1&next=${encodeURIComponent(next)}`);
}

export async function activateAdminAction(formData: FormData): Promise<never> {
  const token = await getInvitationCookie();
  const password = String(formData.get('password') ?? '');
  const confirmation = String(formData.get('passwordConfirmation') ?? '');
  if (!token) redirect(errorUrl('/auth/activate', 'Povabilna seja je potekla.'));
  if (password !== confirmation) {
    redirect(errorUrl('/auth/activate', 'Gesli se ne ujemata.'));
  }
  try {
    await activateInvitationRequest({ token, password });
    await clearInvitationCookie();
  } catch (error) {
    const message = error instanceof ApiError ? error.message : 'Računa ni bilo mogoče aktivirati.';
    redirect(errorUrl('/auth/activate', message));
  }
  redirect('/auth/login?activated=1');
}

export async function logoutAction(): Promise<never> {
  const refreshToken = await getRefreshCookie();
  try {
    await logoutCurrentSessionRequest(refreshToken);
  } catch {
    // Local cookie clearing is authoritative for this browser even if the API is unavailable.
  }
  await clearAuthCookies();
  redirect('/auth/login?loggedOut=1');
}
