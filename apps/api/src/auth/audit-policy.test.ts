import { describe, expect, it } from 'vitest';
import { httpAuditEventType, shouldAuditHttpRequest } from './audit-policy.js';

describe('admin HTTP audit policy', () => {
  it('does not log successful read-only admin requests', () => {
    expect(shouldAuditHttpRequest('/api/v1/admin/companies', 'GET', 200)).toBe(false);
    expect(shouldAuditHttpRequest('/api/v1/admin/audit', 'GET', 200)).toBe(false);
    expect(shouldAuditHttpRequest('/api/v1/admin/companies', 'HEAD', 200)).toBe(false);
  });

  it('logs admin mutations', () => {
    expect(shouldAuditHttpRequest('/api/v1/admin/companies/123', 'PATCH', 200)).toBe(true);
    expect(shouldAuditHttpRequest('/api/v1/admin/generation-jobs', 'POST', 201)).toBe(true);
    expect(shouldAuditHttpRequest('/api/v1/admin/users/123', 'DELETE', 204)).toBe(true);
  });

  it('logs auth state-changing requests', () => {
    expect(shouldAuditHttpRequest('/api/v1/auth/login', 'POST', 200)).toBe(true);
    expect(shouldAuditHttpRequest('/api/v1/auth/logout', 'POST', 204)).toBe(true);
  });

  it('logs denied, rate-limited and server-error read requests', () => {
    expect(shouldAuditHttpRequest('/api/v1/admin/companies', 'GET', 401)).toBe(true);
    expect(shouldAuditHttpRequest('/api/v1/admin/companies', 'GET', 403)).toBe(true);
    expect(shouldAuditHttpRequest('/api/v1/admin/companies', 'GET', 429)).toBe(true);
    expect(shouldAuditHttpRequest('/api/v1/admin/companies', 'GET', 500)).toBe(true);
  });

  it('never logs unrelated public API traffic', () => {
    expect(shouldAuditHttpRequest('/api/v1/public/sites/demo', 'POST', 500)).toBe(false);
    expect(shouldAuditHttpRequest('/health', 'GET', 500)).toBe(false);
  });

  it('assigns meaningful HTTP event types', () => {
    expect(httpAuditEventType('/api/v1/auth/login', 'POST', 200)).toBe('HTTP_AUTH_ACTION');
    expect(httpAuditEventType('/api/v1/admin/companies/123', 'PATCH', 200)).toBe('HTTP_ADMIN_MUTATION');
    expect(httpAuditEventType('/api/v1/admin/companies', 'GET', 401)).toBe('HTTP_SECURITY_DENIED');
    expect(httpAuditEventType('/api/v1/admin/companies', 'GET', 500)).toBe('HTTP_SERVER_ERROR');
  });
});
