import { inspectInvitationRequest } from '@/lib/api';
import {
  invitationCookieMaxAge,
  invitationCookieName,
  baseCookieOptions,
} from '@/lib/auth-cookie-config';
import { NextResponse, type NextRequest } from 'next/server';

export const dynamic = 'force-dynamic';

export async function GET(request: NextRequest): Promise<NextResponse> {
  const token = request.nextUrl.searchParams.get('token') ?? '';
  const publicUrl =
    process.env.AUTH_PUBLIC_URL ?? 'http://localhost:3000';

  const redirectUrl = new URL('/auth/activate', publicUrl);

  if (!token || token.length > 500) {
    redirectUrl.searchParams.set('error', 'Povabilo ni veljavno.');
    const response = NextResponse.redirect(redirectUrl, 303);
    response.cookies.delete(invitationCookieName);
    response.headers.set('cache-control', 'no-store');
    return response;
  }

  try {
    await inspectInvitationRequest(token);
  } catch {
    redirectUrl.searchParams.set('error', 'Povabilo ni veljavno ali je poteklo.');
    const response = NextResponse.redirect(redirectUrl, 303);
    response.cookies.delete(invitationCookieName);
    response.headers.set('cache-control', 'no-store');
    return response;
  }

  const response = NextResponse.redirect(redirectUrl, 303);
  response.cookies.set(invitationCookieName, token, {
    ...baseCookieOptions,
    maxAge: invitationCookieMaxAge,
  });
  response.headers.set('cache-control', 'no-store');
  return response;
}
