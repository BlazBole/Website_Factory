import { Buffer } from 'node:buffer';
import { NextResponse, type NextRequest } from 'next/server';
import {
  accessCookieMaxAge,
  accessCookieName,
  baseCookieOptions,
  cookieSecondsUntil,
  refreshCookieMaxAge,
  refreshCookieName,
} from './lib/auth-cookie-config';

const apiUrl = process.env.API_INTERNAL_URL ?? 'http://localhost:4000';

function jwtExpiresSoon(token: string): boolean {
  try {
    const payloadPart = token.split('.')[1];
    if (!payloadPart) return true;
    const payload = JSON.parse(Buffer.from(payloadPart, 'base64url').toString('utf8')) as { exp?: number };
    return typeof payload.exp !== 'number' || payload.exp <= Math.floor(Date.now() / 1000) + 15;
  } catch {
    return true;
  }
}

function withCookie(headerValue: string, name: string, value: string): string {
  const existing = headerValue
    .split(';')
    .map((part) => part.trim())
    .filter(Boolean)
    .filter((part) => !part.startsWith(`${name}=`));
  existing.push(`${name}=${value}`);
  return existing.join('; ');
}

function loginRedirect(request: NextRequest): NextResponse {
  const publicUrl =
  process.env.AUTH_PUBLIC_URL ?? 'http://localhost:3000';

  const url = new URL('/auth/login', publicUrl);  
  url.searchParams.set('next', `${request.nextUrl.pathname}${request.nextUrl.search}`);
  const response = NextResponse.redirect(url, 303);
  response.cookies.delete(accessCookieName);
  response.cookies.delete(refreshCookieName);
  return response;
}

export async function proxy(request: NextRequest) {
  const accessToken = request.cookies.get(accessCookieName)?.value;
  if (accessToken && !jwtExpiresSoon(accessToken)) return NextResponse.next();

  const refreshToken = request.cookies.get(refreshCookieName)?.value;
  if (!refreshToken) return loginRedirect(request);

  try {
    const response = await fetch(`${apiUrl}/api/v1/auth/refresh`, {
      method: 'POST',
      headers: {
        'content-type': 'application/json',
        'user-agent': request.headers.get('user-agent') ?? 'WebsiteFactoryWeb',
        'x-forwarded-for': request.headers.get('x-forwarded-for') ?? request.headers.get('x-real-ip') ?? '',
      },
      body: JSON.stringify({ refreshToken }),
      cache: 'no-store',
    });
    if (!response.ok) return loginRedirect(request);

    const pair = (await response.json()) as {
      accessToken?: string;
      refreshToken?: string;
      accessExpiresAt?: string;
      refreshExpiresAt?: string;
    };
    if (!pair.accessToken || !pair.refreshToken) return loginRedirect(request);

    const requestHeaders = new Headers(request.headers);
    let cookieHeader = requestHeaders.get('cookie') ?? '';
    cookieHeader = withCookie(cookieHeader, accessCookieName, pair.accessToken);
    cookieHeader = withCookie(cookieHeader, refreshCookieName, pair.refreshToken);
    requestHeaders.set('cookie', cookieHeader);

    const nextResponse = NextResponse.next({ request: { headers: requestHeaders } });
    nextResponse.cookies.set(accessCookieName, pair.accessToken, {
      ...baseCookieOptions,
      maxAge: cookieSecondsUntil(pair.accessExpiresAt, accessCookieMaxAge),
    });
    nextResponse.cookies.set(refreshCookieName, pair.refreshToken, {
      ...baseCookieOptions,
      maxAge: cookieSecondsUntil(pair.refreshExpiresAt, refreshCookieMaxAge),
    });
    nextResponse.headers.set('cache-control', 'no-store');
    return nextResponse;
  } catch {
    return loginRedirect(request);
  }
}

export const config = {
  matcher: ['/admin/:path*'],
};
