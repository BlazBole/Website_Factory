-- Website Factory registry pipeline v2
-- Imports the public OPSI PRS CSV snapshot and adds durable batch demo generation jobs.

CREATE EXTENSION IF NOT EXISTS pg_trgm;

-- Remove the abandoned candidate-based import flow if an earlier experimental build created it.
DROP TABLE IF EXISTS import_candidates CASCADE;
DROP TABLE IF EXISTS import_jobs CASCADE;

ALTER TABLE companies
  ADD COLUMN IF NOT EXISTS source_id text,
  ADD COLUMN IF NOT EXISTS hseid text,
  ADD COLUMN IF NOT EXISTS organization_form text,
  ADD COLUMN IF NOT EXISTS registration_authority text,
  ADD COLUMN IF NOT EXISTS street text,
  ADD COLUMN IF NOT EXISTS house_number text,
  ADD COLUMN IF NOT EXISTS house_number_addition text,
  ADD COLUMN IF NOT EXISTS settlement text,
  ADD COLUMN IF NOT EXISTS post_office text,
  ADD COLUMN IF NOT EXISTS is_branch boolean NOT NULL DEFAULT false,
  ADD COLUMN IF NOT EXISTS source_active boolean NOT NULL DEFAULT true,
  ADD COLUMN IF NOT EXISTS source_last_seen_at timestamptz,
  ADD COLUMN IF NOT EXISTS source_removed_at timestamptz,
  ADD COLUMN IF NOT EXISTS source_sync_id uuid,
  ADD COLUMN IF NOT EXISTS source_row_hash text,
  ADD COLUMN IF NOT EXISTS niche_confidence numeric(5, 4) NOT NULL DEFAULT 0,
  ADD COLUMN IF NOT EXISTS niche_source text NOT NULL DEFAULT 'manual',
  ADD COLUMN IF NOT EXISTS niche_reason text,
  ADD COLUMN IF NOT EXISTS classified_at timestamptz,
  ADD COLUMN IF NOT EXISTS imported_at timestamptz;

ALTER TABLE companies DROP CONSTRAINT IF EXISTS companies_niche_check;
ALTER TABLE companies ADD CONSTRAINT companies_niche_check
  CHECK (niche IN (
    'accounting', 'electrician', 'hairdresser', 'car_service', 'construction',
    'plumbing', 'cleaning', 'landscaping', 'carpentry', 'transport', 'hospitality',
    'legal', 'health', 'consulting', 'it_services', 'real_estate', 'retail', 'generic'
  ));

ALTER TABLE companies DROP CONSTRAINT IF EXISTS companies_niche_confidence_check;
ALTER TABLE companies ADD CONSTRAINT companies_niche_confidence_check
  CHECK (niche_confidence >= 0 AND niche_confidence <= 1);

ALTER TABLE companies DROP CONSTRAINT IF EXISTS companies_niche_source_check;
ALTER TABLE companies ADD CONSTRAINT companies_niche_source_check
  CHECK (niche_source IN ('manual', 'rules', 'openai', 'fallback'));

-- Normalize records created before this migration. Manual/seed rows remain explicitly manual,
-- while any experimental OPSI rows become eligible for deterministic reclassification on sync.
UPDATE companies
SET niche_confidence = 1,
    niche_source = 'manual',
    niche_reason = COALESCE(niche_reason, 'Niša je bila nastavljena pred OPSI registry migracijo.'),
    classified_at = COALESCE(classified_at, updated_at)
WHERE source <> 'opsi_prs'
  AND niche_source = 'manual'
  AND niche_confidence = 0;

UPDATE companies
SET niche_confidence = CASE WHEN niche = 'generic' THEN 0.25 ELSE GREATEST(niche_confidence, 0.75) END,
    niche_source = CASE WHEN niche = 'generic' THEN 'fallback' ELSE 'rules' END,
    niche_reason = COALESCE(niche_reason, 'Zapis bo ob naslednji OPSI sinhronizaciji ponovno klasificiran.'),
    classified_at = COALESCE(classified_at, updated_at)
WHERE source = 'opsi_prs'
  AND niche_source = 'manual';

CREATE UNIQUE INDEX IF NOT EXISTS companies_source_id_unique
  ON companies (source, source_id)
  WHERE source_id IS NOT NULL;
CREATE INDEX IF NOT EXISTS companies_source_active_idx
  ON companies (source, source_active, created_at DESC);
CREATE INDEX IF NOT EXISTS companies_source_sync_id_idx
  ON companies (source_sync_id)
  WHERE source_sync_id IS NOT NULL;
CREATE INDEX IF NOT EXISTS companies_organization_form_idx ON companies (organization_form);
CREATE INDEX IF NOT EXISTS companies_city_idx ON companies (city);
CREATE INDEX IF NOT EXISTS companies_is_branch_idx ON companies (is_branch);
CREATE INDEX IF NOT EXISTS companies_legal_name_trgm_idx
  ON companies USING gin (legal_name gin_trgm_ops);
CREATE INDEX IF NOT EXISTS companies_display_name_trgm_idx
  ON companies USING gin (display_name gin_trgm_ops);
CREATE INDEX IF NOT EXISTS companies_city_trgm_idx
  ON companies USING gin (city gin_trgm_ops);

CREATE TABLE IF NOT EXISTS opsi_sync_jobs (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  status text NOT NULL DEFAULT 'QUEUED'
    CHECK (status IN ('QUEUED', 'DOWNLOADING', 'IMPORTING', 'FINALIZING', 'SUCCEEDED', 'FAILED', 'CANCELLED')),
  source_url text NOT NULL,
  source_etag text,
  source_last_modified text,
  source_content_length bigint,
  downloaded_bytes bigint NOT NULL DEFAULT 0 CHECK (downloaded_bytes >= 0),
  processed_rows integer NOT NULL DEFAULT 0 CHECK (processed_rows >= 0),
  inserted_count integer NOT NULL DEFAULT 0 CHECK (inserted_count >= 0),
  updated_count integer NOT NULL DEFAULT 0 CHECK (updated_count >= 0),
  skipped_count integer NOT NULL DEFAULT 0 CHECK (skipped_count >= 0),
  failed_count integer NOT NULL DEFAULT 0 CHECK (failed_count >= 0),
  deactivated_count integer NOT NULL DEFAULT 0 CHECK (deactivated_count >= 0),
  last_company_name text,
  error_message text,
  cancel_requested boolean NOT NULL DEFAULT false,
  started_at timestamptz,
  completed_at timestamptz,
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now()
);

CREATE INDEX IF NOT EXISTS opsi_sync_jobs_created_at_idx ON opsi_sync_jobs (created_at DESC);
CREATE INDEX IF NOT EXISTS opsi_sync_jobs_status_idx ON opsi_sync_jobs (status, created_at DESC);
CREATE UNIQUE INDEX IF NOT EXISTS opsi_sync_jobs_one_active_idx
  ON opsi_sync_jobs ((1))
  WHERE status IN ('QUEUED', 'DOWNLOADING', 'IMPORTING', 'FINALIZING');

DROP TRIGGER IF EXISTS opsi_sync_jobs_set_updated_at ON opsi_sync_jobs;
CREATE TRIGGER opsi_sync_jobs_set_updated_at
BEFORE UPDATE ON opsi_sync_jobs
FOR EACH ROW EXECUTE FUNCTION set_updated_at();

-- A previously interrupted experimental worker cannot still be running after deployment.
UPDATE opsi_sync_jobs
SET status = 'FAILED',
    error_message = COALESCE(error_message, 'Opravilo je bilo zaključeno med nadgradnjo OPSI registry modula.'),
    completed_at = COALESCE(completed_at, now()),
    updated_at = now()
WHERE status IN ('QUEUED', 'DOWNLOADING', 'IMPORTING', 'FINALIZING');

-- Batch job tables are operational history only. Recreate them to guarantee compatibility
-- with an earlier experimental drop-in that used a different job schema.
DROP TABLE IF EXISTS demo_generation_items CASCADE;
DROP TABLE IF EXISTS demo_generation_jobs CASCADE;

CREATE TABLE demo_generation_jobs (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  status text NOT NULL DEFAULT 'QUEUED'
    CHECK (status IN ('QUEUED', 'RUNNING', 'SUCCEEDED', 'PARTIAL', 'FAILED', 'CANCELLED')),
  selection_mode text NOT NULL CHECK (selection_mode IN ('SELECTED', 'FILTERED', 'ALL')),
  company_filter jsonb NOT NULL DEFAULT '{}'::jsonb,
  max_companies integer CHECK (max_companies IS NULL OR max_companies > 0),
  provider text NOT NULL CHECK (provider IN ('mock', 'openai')),
  theme text NOT NULL CHECK (theme IN ('slate', 'warm', 'emerald')),
  classification_mode text NOT NULL DEFAULT 'hybrid'
    CHECK (classification_mode IN ('rules', 'hybrid', 'openai')),
  regenerate_existing boolean NOT NULL DEFAULT false,
  requested_count integer NOT NULL DEFAULT 0 CHECK (requested_count >= 0),
  processed_count integer NOT NULL DEFAULT 0 CHECK (processed_count >= 0),
  succeeded_count integer NOT NULL DEFAULT 0 CHECK (succeeded_count >= 0),
  failed_count integer NOT NULL DEFAULT 0 CHECK (failed_count >= 0),
  skipped_count integer NOT NULL DEFAULT 0 CHECK (skipped_count >= 0),
  current_company_id uuid REFERENCES companies(id) ON DELETE SET NULL,
  error_message text,
  cancel_requested boolean NOT NULL DEFAULT false,
  started_at timestamptz,
  completed_at timestamptz,
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now(),
  CHECK (jsonb_typeof(company_filter) = 'object')
);

CREATE INDEX IF NOT EXISTS demo_generation_jobs_created_at_idx
  ON demo_generation_jobs (created_at DESC);
CREATE INDEX IF NOT EXISTS demo_generation_jobs_status_idx
  ON demo_generation_jobs (status, created_at DESC);
CREATE UNIQUE INDEX IF NOT EXISTS demo_generation_jobs_one_active_idx
  ON demo_generation_jobs ((1))
  WHERE status IN ('QUEUED', 'RUNNING');

DROP TRIGGER IF EXISTS demo_generation_jobs_set_updated_at ON demo_generation_jobs;
CREATE TRIGGER demo_generation_jobs_set_updated_at
BEFORE UPDATE ON demo_generation_jobs
FOR EACH ROW EXECUTE FUNCTION set_updated_at();

CREATE TABLE demo_generation_items (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  job_id uuid NOT NULL REFERENCES demo_generation_jobs(id) ON DELETE CASCADE,
  company_id uuid NOT NULL REFERENCES companies(id) ON DELETE CASCADE,
  status text NOT NULL DEFAULT 'QUEUED'
    CHECK (status IN ('QUEUED', 'RUNNING', 'SUCCEEDED', 'FAILED', 'SKIPPED', 'CANCELLED')),
  site_id uuid REFERENCES sites(id) ON DELETE SET NULL,
  generation_id uuid REFERENCES generations(id) ON DELETE SET NULL,
  error_message text,
  started_at timestamptz,
  completed_at timestamptz,
  created_at timestamptz NOT NULL DEFAULT now(),
  UNIQUE (job_id, company_id)
);

CREATE INDEX IF NOT EXISTS demo_generation_items_job_status_idx
  ON demo_generation_items (job_id, status, created_at);
CREATE INDEX IF NOT EXISTS demo_generation_items_company_idx
  ON demo_generation_items (company_id, created_at DESC);
