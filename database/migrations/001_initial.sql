-- Website Factory MVP - initial PostgreSQL schema
-- PostgreSQL 18 compatible; also works on recent PostgreSQL 15+ releases.

CREATE EXTENSION IF NOT EXISTS pgcrypto;

CREATE TABLE IF NOT EXISTS schema_migrations (
  filename text PRIMARY KEY,
  checksum text NOT NULL,
  applied_at timestamptz NOT NULL DEFAULT now()
);

CREATE OR REPLACE FUNCTION set_updated_at()
RETURNS trigger
LANGUAGE plpgsql
AS $$
BEGIN
  NEW.updated_at = now();
  RETURN NEW;
END;
$$;

CREATE TABLE IF NOT EXISTS companies (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  legal_name text NOT NULL,
  display_name text,
  registration_number text,
  tax_number text,
  niche text NOT NULL DEFAULT 'generic'
    CHECK (niche IN ('accounting', 'electrician', 'hairdresser', 'generic')),
  status text NOT NULL DEFAULT 'NEW'
    CHECK (status IN ('NEW', 'QUALIFIED', 'CONTENT_READY', 'READY_FOR_OUTREACH', 'CONTACTED', 'WON', 'LOST')),
  email text,
  phone text,
  website_url text,
  address_line_1 text,
  postal_code text,
  city text,
  country_code char(2) NOT NULL DEFAULT 'SI'
    CHECK (country_code ~ '^[A-Z]{2}$'),
  source text NOT NULL DEFAULT 'manual',
  source_payload jsonb NOT NULL DEFAULT '{}'::jsonb,
  notes text,
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now()
);

CREATE UNIQUE INDEX IF NOT EXISTS companies_registration_number_unique
  ON companies (registration_number)
  WHERE registration_number IS NOT NULL;

CREATE INDEX IF NOT EXISTS companies_status_idx ON companies (status);
CREATE INDEX IF NOT EXISTS companies_niche_idx ON companies (niche);
CREATE INDEX IF NOT EXISTS companies_created_at_idx ON companies (created_at DESC);
CREATE INDEX IF NOT EXISTS companies_search_idx
  ON companies USING gin (
    to_tsvector('simple', coalesce(legal_name, '') || ' ' || coalesce(display_name, '') || ' ' || coalesce(city, ''))
  );

DROP TRIGGER IF EXISTS companies_set_updated_at ON companies;
CREATE TRIGGER companies_set_updated_at
BEFORE UPDATE ON companies
FOR EACH ROW EXECUTE FUNCTION set_updated_at();

CREATE TABLE IF NOT EXISTS sites (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  company_id uuid NOT NULL UNIQUE REFERENCES companies(id) ON DELETE CASCADE,
  slug text NOT NULL UNIQUE,
  theme text NOT NULL DEFAULT 'slate'
    CHECK (theme IN ('slate', 'warm', 'emerald')),
  status text NOT NULL DEFAULT 'DRAFT'
    CHECK (status IN ('DRAFT', 'GENERATED', 'PUBLISHED', 'ARCHIVED')),
  content jsonb,
  provider text
    CHECK (provider IS NULL OR provider IN ('mock', 'openai')),
  model text,
  generated_at timestamptz,
  published_at timestamptz,
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now(),
  CHECK (content IS NULL OR jsonb_typeof(content) = 'object')
);

CREATE INDEX IF NOT EXISTS sites_status_idx ON sites (status);
CREATE INDEX IF NOT EXISTS sites_updated_at_idx ON sites (updated_at DESC);
CREATE INDEX IF NOT EXISTS sites_content_gin_idx ON sites USING gin (content);

DROP TRIGGER IF EXISTS sites_set_updated_at ON sites;
CREATE TRIGGER sites_set_updated_at
BEFORE UPDATE ON sites
FOR EACH ROW EXECUTE FUNCTION set_updated_at();

CREATE TABLE IF NOT EXISTS generations (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  company_id uuid NOT NULL REFERENCES companies(id) ON DELETE CASCADE,
  site_id uuid REFERENCES sites(id) ON DELETE SET NULL,
  provider text NOT NULL CHECK (provider IN ('mock', 'openai')),
  model text NOT NULL,
  prompt_version text NOT NULL DEFAULT 'website-copy-v1',
  status text NOT NULL DEFAULT 'RUNNING'
    CHECK (status IN ('RUNNING', 'SUCCEEDED', 'FAILED')),
  input_tokens integer NOT NULL DEFAULT 0 CHECK (input_tokens >= 0),
  output_tokens integer NOT NULL DEFAULT 0 CHECK (output_tokens >= 0),
  estimated_cost_usd numeric(14, 8) NOT NULL DEFAULT 0 CHECK (estimated_cost_usd >= 0),
  request_payload jsonb NOT NULL DEFAULT '{}'::jsonb,
  response_payload jsonb,
  error_message text,
  created_at timestamptz NOT NULL DEFAULT now(),
  completed_at timestamptz
);

CREATE INDEX IF NOT EXISTS generations_company_id_idx ON generations (company_id, created_at DESC);
CREATE INDEX IF NOT EXISTS generations_site_id_idx ON generations (site_id, created_at DESC);
CREATE INDEX IF NOT EXISTS generations_status_idx ON generations (status, created_at DESC);
CREATE INDEX IF NOT EXISTS generations_created_at_idx ON generations (created_at DESC);
