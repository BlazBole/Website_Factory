export type AuditCategory = 'SECURITY' | 'APPLICATION' | 'ADMIN_ACCESS' | 'SYSTEM';
export type AuditSeverity = 'INFO' | 'WARN' | 'ERROR' | 'CRITICAL';
export type AuditOutcome = 'SUCCESS' | 'DENIED' | 'FAILED';

const READ_ONLY_METHODS = new Set(['GET', 'HEAD', 'OPTIONS']);

export function isSecurityRelevantStatus(statusCode: number): boolean {
  return statusCode === 401 || statusCode === 403 || statusCode === 429 || statusCode >= 500;
}

/**
 * HTTP audit policy:
 * - never logs public/health/docs traffic,
 * - skips successful read-only admin/auth requests,
 * - logs all auth state-changing requests,
 * - logs all admin mutations,
 * - logs denied/rate-limited/server-error reads because they are security/operationally relevant.
 */
export function shouldAuditHttpRequest(path: string, method: string, statusCode: number): boolean {
  const normalizedMethod = method.toUpperCase();
  const isAdmin = path.startsWith('/api/v1/admin');
  const isAuth = path.startsWith('/api/v1/auth');

  if (!isAdmin && !isAuth) return false;
  if (isSecurityRelevantStatus(statusCode)) return true;

  return !READ_ONLY_METHODS.has(normalizedMethod);
}

export function httpAuditEventType(path: string, method: string, statusCode: number): string {
  if (statusCode === 401 || statusCode === 403 || statusCode === 429) {
    return 'HTTP_SECURITY_DENIED';
  }
  if (statusCode >= 500) return 'HTTP_SERVER_ERROR';
  if (path.startsWith('/api/v1/auth')) return 'HTTP_AUTH_ACTION';
  if (!READ_ONLY_METHODS.has(method.toUpperCase())) return 'HTTP_ADMIN_MUTATION';
  return 'HTTP_SECURITY_EVENT';
}

export function httpAuditCategory(path: string, statusCode: number): AuditCategory {
  if (statusCode >= 500) return 'SYSTEM';
  if (statusCode === 401 || statusCode === 403 || statusCode === 429) return 'SECURITY';
  if (path.startsWith('/api/v1/auth')) return 'SECURITY';
  if (path.startsWith('/api/v1/admin/users')) return 'SECURITY';
  return 'APPLICATION';
}

export function httpAuditOutcome(statusCode: number): AuditOutcome {
  if (statusCode === 401 || statusCode === 403 || statusCode === 429) return 'DENIED';
  if (statusCode >= 400) return 'FAILED';
  return 'SUCCESS';
}

export function httpAuditSeverity(statusCode: number): AuditSeverity {
  if (statusCode >= 500) return 'ERROR';
  if (statusCode >= 400) return 'WARN';
  return 'INFO';
}
