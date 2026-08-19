export const authCookieSecure = process.env.AUTH_COOKIE_SECURE === 'true';

export const accessCookieName = authCookieSecure ? '__Host-wf_access' : 'wf_access';
export const refreshCookieName = authCookieSecure ? '__Host-wf_refresh' : 'wf_refresh';
export const challengeCookieName = authCookieSecure ? '__Host-wf_challenge' : 'wf_challenge';
export const invitationCookieName = authCookieSecure ? '__Host-wf_invitation' : 'wf_invitation';

function positiveSeconds(value: string | undefined, fallback: number): number {
  const parsed = Number(value);
  return Number.isSafeInteger(parsed) && parsed > 0 ? parsed : fallback;
}

export const accessCookieMaxAge = positiveSeconds(process.env.AUTH_ACCESS_TTL_SECONDS, 600);
export const refreshCookieMaxAge = positiveSeconds(process.env.AUTH_REFRESH_TTL_SECONDS, 604800);
export const challengeCookieMaxAge = positiveSeconds(process.env.AUTH_OTP_TTL_SECONDS, 600);
export const invitationCookieMaxAge = positiveSeconds(process.env.AUTH_INVITE_TTL_SECONDS, 86400);

export function cookieSecondsUntil(isoDate: string | undefined, fallback: number): number {
  if (!isoDate) return fallback;
  const milliseconds = new Date(isoDate).getTime() - Date.now();
  if (!Number.isFinite(milliseconds)) return fallback;
  return Math.max(1, Math.floor(milliseconds / 1000));
}

export const baseCookieOptions = {
  httpOnly: true,
  secure: authCookieSecure,
  sameSite: 'strict' as const,
  path: '/',
};
