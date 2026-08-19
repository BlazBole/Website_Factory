-- Website Factory: read-only admin authentication diagnostics.
-- Do not edit password/token hashes manually.

-- Administrator accounts
SELECT
  id,
  email,
  full_name,
  status,
  email_verified_at,
  failed_login_count,
  locked_until,
  last_login_at,
  created_at,
  updated_at
FROM admin_users
ORDER BY created_at;

-- Active, non-expired sessions
SELECT
  s.id,
  u.email,
  s.refresh_version,
  s.expires_at,
  s.last_seen_at,
  s.ip_address,
  s.user_agent,
  s.created_at
FROM admin_sessions s
JOIN admin_users u ON u.id = s.user_id
WHERE s.revoked_at IS NULL
  AND s.expires_at > now()
ORDER BY s.created_at DESC;

-- Pending invitations
SELECT
  i.id,
  u.email,
  i.expires_at,
  i.sent_at,
  i.send_error,
  i.created_at
FROM admin_invitations i
JOIN admin_users u ON u.id = i.user_id
WHERE i.used_at IS NULL
  AND i.invalidated_at IS NULL
ORDER BY i.created_at DESC;

-- Open login challenges. OTP values are never stored in clear text.
SELECT
  c.id,
  u.email,
  c.attempts,
  c.resend_count,
  c.max_attempts,
  c.expires_at,
  c.sent_at,
  c.send_error,
  c.created_at
FROM admin_login_challenges c
JOIN admin_users u ON u.id = c.user_id
WHERE c.consumed_at IS NULL
  AND c.invalidated_at IS NULL
ORDER BY c.created_at DESC;

-- Recent security audit
SELECT
  event_type,
  actor_user_id,
  target_user_id,
  session_id,
  ip_address,
  user_agent,
  metadata,
  created_at
FROM admin_audit_events
ORDER BY created_at DESC
LIMIT 200;
