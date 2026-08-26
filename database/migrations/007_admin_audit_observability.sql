-- Production-grade admin audit observability.
-- Extends the existing append-only audit history with HTTP request context while
-- preserving all authentication events written by migration 005.

ALTER TABLE admin_audit_events
  ADD COLUMN IF NOT EXISTS category text NOT NULL DEFAULT 'SECURITY',
  ADD COLUMN IF NOT EXISTS severity text NOT NULL DEFAULT 'INFO',
  ADD COLUMN IF NOT EXISTS outcome text NOT NULL DEFAULT 'SUCCESS',
  ADD COLUMN IF NOT EXISTS source text NOT NULL DEFAULT 'SEMANTIC',
  ADD COLUMN IF NOT EXISTS http_method text,
  ADD COLUMN IF NOT EXISTS route_pattern text,
  ADD COLUMN IF NOT EXISTS request_path text,
  ADD COLUMN IF NOT EXISTS status_code integer,
  ADD COLUMN IF NOT EXISTS duration_ms integer,
  ADD COLUMN IF NOT EXISTS request_id text,
  ADD COLUMN IF NOT EXISTS resource_type text,
  ADD COLUMN IF NOT EXISTS resource_id text;

-- Existing rows are authentication/security events.
UPDATE admin_audit_events
SET category = 'SECURITY', source = 'SEMANTIC'
WHERE category IS NULL OR source IS NULL;

DO $$
BEGIN
  IF NOT EXISTS (
    SELECT 1 FROM pg_constraint WHERE conname = 'admin_audit_events_category_check'
  ) THEN
    ALTER TABLE admin_audit_events
      ADD CONSTRAINT admin_audit_events_category_check
      CHECK (category IN ('SECURITY', 'APPLICATION', 'ADMIN_ACCESS', 'SYSTEM'));
  END IF;

  IF NOT EXISTS (
    SELECT 1 FROM pg_constraint WHERE conname = 'admin_audit_events_severity_check'
  ) THEN
    ALTER TABLE admin_audit_events
      ADD CONSTRAINT admin_audit_events_severity_check
      CHECK (severity IN ('INFO', 'WARN', 'ERROR', 'CRITICAL'));
  END IF;

  IF NOT EXISTS (
    SELECT 1 FROM pg_constraint WHERE conname = 'admin_audit_events_outcome_check'
  ) THEN
    ALTER TABLE admin_audit_events
      ADD CONSTRAINT admin_audit_events_outcome_check
      CHECK (outcome IN ('SUCCESS', 'DENIED', 'FAILED'));
  END IF;

  IF NOT EXISTS (
    SELECT 1 FROM pg_constraint WHERE conname = 'admin_audit_events_source_check'
  ) THEN
    ALTER TABLE admin_audit_events
      ADD CONSTRAINT admin_audit_events_source_check
      CHECK (source IN ('SEMANTIC', 'HTTP'));
  END IF;

  IF NOT EXISTS (
    SELECT 1 FROM pg_constraint WHERE conname = 'admin_audit_events_status_code_check'
  ) THEN
    ALTER TABLE admin_audit_events
      ADD CONSTRAINT admin_audit_events_status_code_check
      CHECK (status_code IS NULL OR status_code BETWEEN 100 AND 599);
  END IF;

  IF NOT EXISTS (
    SELECT 1 FROM pg_constraint WHERE conname = 'admin_audit_events_duration_ms_check'
  ) THEN
    ALTER TABLE admin_audit_events
      ADD CONSTRAINT admin_audit_events_duration_ms_check
      CHECK (duration_ms IS NULL OR duration_ms >= 0);
  END IF;
END $$;

CREATE INDEX IF NOT EXISTS admin_audit_events_category_created_idx
  ON admin_audit_events (category, created_at DESC);
CREATE INDEX IF NOT EXISTS admin_audit_events_outcome_created_idx
  ON admin_audit_events (outcome, created_at DESC);
CREATE INDEX IF NOT EXISTS admin_audit_events_route_created_idx
  ON admin_audit_events (route_pattern, created_at DESC)
  WHERE route_pattern IS NOT NULL;
CREATE INDEX IF NOT EXISTS admin_audit_events_method_created_idx
  ON admin_audit_events (http_method, created_at DESC)
  WHERE http_method IS NOT NULL;
CREATE INDEX IF NOT EXISTS admin_audit_events_status_created_idx
  ON admin_audit_events (status_code, created_at DESC)
  WHERE status_code IS NOT NULL;
CREATE INDEX IF NOT EXISTS admin_audit_events_request_id_idx
  ON admin_audit_events (request_id)
  WHERE request_id IS NOT NULL;
CREATE INDEX IF NOT EXISTS admin_audit_events_resource_idx
  ON admin_audit_events (resource_type, resource_id, created_at DESC)
  WHERE resource_type IS NOT NULL;
