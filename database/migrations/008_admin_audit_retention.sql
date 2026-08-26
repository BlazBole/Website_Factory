-- Website Factory admin audit policy v2
-- Keep the security trail useful, privacy-aware and bounded.
-- Runtime maintenance continues to delete records older than 365 days once per day.

-- Enforce the 365-day retention immediately on deployment.
DELETE FROM admin_audit_events
WHERE created_at < NOW() - INTERVAL '365 days';

-- Remove noise produced by the previous policy: successful read-only HTTP traffic.
-- Security failures (401/403/429), server errors and all state-changing requests stay.
DELETE FROM admin_audit_events
WHERE source = 'HTTP'
  AND UPPER(COALESCE(http_method, '')) IN ('GET', 'HEAD', 'OPTIONS')
  AND COALESCE(status_code, 200) NOT IN (401, 403, 429)
  AND COALESCE(status_code, 200) < 500;

COMMENT ON TABLE admin_audit_events IS
  'Append-only admin security/audit trail. Relevant auth/admin mutations and security failures only; runtime retention is 365 days.';
