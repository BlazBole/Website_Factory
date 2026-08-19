-- Website Factory admin authentication
-- Closed admin accounts, invitation-only activation, email OTP MFA,
-- short-lived JWT access tokens, rotating refresh tokens, and audit history.

CREATE TABLE IF NOT EXISTS admin_users (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  email text NOT NULL,
  full_name text NOT NULL,
  role text NOT NULL DEFAULT 'ADMIN' CHECK (role = 'ADMIN'),
  status text NOT NULL DEFAULT 'PENDING'
    CHECK (status IN ('PENDING', 'ACTIVE', 'DISABLED')),
  password_hash text,
  email_verified_at timestamptz,
  password_changed_at timestamptz,
  failed_login_count integer NOT NULL DEFAULT 0 CHECK (failed_login_count >= 0),
  locked_until timestamptz,
  last_login_at timestamptz,
  invited_by uuid REFERENCES admin_users(id) ON DELETE SET NULL,
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now(),
  CHECK (email = lower(trim(email))),
  CHECK (char_length(email) BETWEEN 3 AND 320),
  CHECK (char_length(full_name) BETWEEN 2 AND 160),
  CHECK (
    (status = 'PENDING' AND password_hash IS NULL)
    OR (status IN ('ACTIVE', 'DISABLED') AND password_hash IS NOT NULL)
  )
);

CREATE UNIQUE INDEX IF NOT EXISTS admin_users_email_unique
  ON admin_users (lower(email));
CREATE INDEX IF NOT EXISTS admin_users_status_idx
  ON admin_users (status, created_at DESC);

DROP TRIGGER IF EXISTS admin_users_set_updated_at ON admin_users;
CREATE TRIGGER admin_users_set_updated_at
BEFORE UPDATE ON admin_users
FOR EACH ROW EXECUTE FUNCTION set_updated_at();

CREATE TABLE IF NOT EXISTS admin_invitations (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id uuid NOT NULL REFERENCES admin_users(id) ON DELETE CASCADE,
  token_hash text NOT NULL,
  expires_at timestamptz NOT NULL,
  used_at timestamptz,
  invalidated_at timestamptz,
  sent_at timestamptz,
  send_error text,
  created_by uuid REFERENCES admin_users(id) ON DELETE SET NULL,
  created_at timestamptz NOT NULL DEFAULT now(),
  CHECK (expires_at > created_at)
);

CREATE UNIQUE INDEX IF NOT EXISTS admin_invitations_token_hash_unique
  ON admin_invitations (token_hash);
CREATE INDEX IF NOT EXISTS admin_invitations_user_idx
  ON admin_invitations (user_id, created_at DESC);
DROP INDEX IF EXISTS admin_invitations_active_idx;
CREATE UNIQUE INDEX admin_invitations_active_idx
  ON admin_invitations (user_id)
  WHERE used_at IS NULL AND invalidated_at IS NULL;

CREATE TABLE IF NOT EXISTS admin_login_challenges (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id uuid NOT NULL REFERENCES admin_users(id) ON DELETE CASCADE,
  challenge_token_hash text NOT NULL,
  otp_hash text NOT NULL,
  attempts integer NOT NULL DEFAULT 0 CHECK (attempts >= 0),
  resend_count integer NOT NULL DEFAULT 0 CHECK (resend_count BETWEEN 0 AND 20),
  max_attempts integer NOT NULL DEFAULT 5 CHECK (max_attempts BETWEEN 1 AND 20),
  expires_at timestamptz NOT NULL,
  consumed_at timestamptz,
  invalidated_at timestamptz,
  requested_ip text,
  user_agent text,
  sent_at timestamptz,
  send_error text,
  created_at timestamptz NOT NULL DEFAULT now(),
  CHECK (expires_at > created_at)
);

CREATE UNIQUE INDEX IF NOT EXISTS admin_login_challenges_token_hash_unique
  ON admin_login_challenges (challenge_token_hash);
CREATE INDEX IF NOT EXISTS admin_login_challenges_user_idx
  ON admin_login_challenges (user_id, created_at DESC);
DROP INDEX IF EXISTS admin_login_challenges_active_idx;
CREATE UNIQUE INDEX admin_login_challenges_active_idx
  ON admin_login_challenges (user_id)
  WHERE consumed_at IS NULL AND invalidated_at IS NULL;

CREATE TABLE IF NOT EXISTS admin_sessions (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id uuid NOT NULL REFERENCES admin_users(id) ON DELETE CASCADE,
  refresh_token_hash text NOT NULL,
  refresh_version integer NOT NULL DEFAULT 1 CHECK (refresh_version > 0),
  refresh_rotated_at timestamptz,
  expires_at timestamptz NOT NULL,
  revoked_at timestamptz,
  revoked_reason text,
  last_seen_at timestamptz NOT NULL DEFAULT now(),
  ip_address text,
  user_agent text,
  created_at timestamptz NOT NULL DEFAULT now(),
  CHECK (expires_at > created_at)
);

CREATE UNIQUE INDEX IF NOT EXISTS admin_sessions_refresh_token_hash_unique
  ON admin_sessions (refresh_token_hash);
CREATE INDEX IF NOT EXISTS admin_sessions_user_idx
  ON admin_sessions (user_id, created_at DESC);
CREATE INDEX IF NOT EXISTS admin_sessions_active_idx
  ON admin_sessions (user_id, expires_at)
  WHERE revoked_at IS NULL;

CREATE TABLE IF NOT EXISTS admin_audit_events (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  event_type text NOT NULL,
  actor_user_id uuid REFERENCES admin_users(id) ON DELETE SET NULL,
  target_user_id uuid REFERENCES admin_users(id) ON DELETE SET NULL,
  session_id uuid REFERENCES admin_sessions(id) ON DELETE SET NULL,
  ip_address text,
  user_agent text,
  metadata jsonb NOT NULL DEFAULT '{}'::jsonb,
  created_at timestamptz NOT NULL DEFAULT now(),
  CHECK (jsonb_typeof(metadata) = 'object')
);

CREATE INDEX IF NOT EXISTS admin_audit_events_created_at_idx
  ON admin_audit_events (created_at DESC);
CREATE INDEX IF NOT EXISTS admin_audit_events_actor_idx
  ON admin_audit_events (actor_user_id, created_at DESC);
CREATE INDEX IF NOT EXISTS admin_audit_events_target_idx
  ON admin_audit_events (target_user_id, created_at DESC);
