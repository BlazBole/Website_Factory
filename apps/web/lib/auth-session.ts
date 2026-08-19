import 'server-only';

import type { AuthTokenPair } from '@website-factory/contracts';
import { cookies } from 'next/headers';
import {
  accessCookieMaxAge,
  accessCookieName,
  baseCookieOptions,
  challengeCookieMaxAge,
  cookieSecondsUntil,
  challengeCookieName,
  invitationCookieMaxAge,
  invitationCookieName,
  refreshCookieMaxAge,
  refreshCookieName,
} from './auth-cookie-config';

export async function setAuthTokenCookies(pair: AuthTokenPair): Promise<void> {
  const store = await cookies();
  store.set(accessCookieName, pair.accessToken, {
    ...baseCookieOptions,
    maxAge: cookieSecondsUntil(pair.accessExpiresAt, accessCookieMaxAge),
  });
  store.set(refreshCookieName, pair.refreshToken, {
    ...baseCookieOptions,
    maxAge: cookieSecondsUntil(pair.refreshExpiresAt, refreshCookieMaxAge),
  });
  store.delete(challengeCookieName);
}

export async function setChallengeCookie(token: string): Promise<void> {
  const store = await cookies();
  store.set(challengeCookieName, token, {
    ...baseCookieOptions,
    maxAge: challengeCookieMaxAge,
  });
}

export async function getChallengeCookie(): Promise<string | undefined> {
  return (await cookies()).get(challengeCookieName)?.value;
}

export async function setInvitationCookie(token: string): Promise<void> {
  const store = await cookies();
  store.set(invitationCookieName, token, {
    ...baseCookieOptions,
    maxAge: invitationCookieMaxAge,
  });
}

export async function getInvitationCookie(): Promise<string | undefined> {
  return (await cookies()).get(invitationCookieName)?.value;
}

export async function clearInvitationCookie(): Promise<void> {
  (await cookies()).delete(invitationCookieName);
}

export async function clearAuthCookies(): Promise<void> {
  const store = await cookies();
  store.delete(accessCookieName);
  store.delete(refreshCookieName);
  store.delete(challengeCookieName);
  store.delete(invitationCookieName);
}

export async function getRefreshCookie(): Promise<string | undefined> {
  return (await cookies()).get(refreshCookieName)?.value;
}
