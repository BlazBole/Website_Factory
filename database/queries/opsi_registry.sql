-- OPSI PRS registry and Website Factory batch queries

-- 1. Overview
SELECT
  count(*) FILTER (WHERE source = 'opsi_prs') AS imported,
  count(*) FILTER (WHERE source = 'opsi_prs' AND source_active) AS active,
  count(*) FILTER (WHERE source = 'opsi_prs' AND NOT source_active) AS inactive,
  count(*) FILTER (WHERE source = 'opsi_prs' AND is_branch) AS branches
FROM companies;

-- 2. Latest synchronization jobs
SELECT
  status,
  processed_rows,
  inserted_count,
  updated_count,
  skipped_count,
  failed_count,
  deactivated_count,
  pg_size_pretty(downloaded_bytes) AS downloaded,
  started_at,
  completed_at,
  error_message
FROM opsi_sync_jobs
ORDER BY created_at DESC
LIMIT 20;

-- 3. Active companies without a demo
SELECT
  c.id,
  c.registration_number,
  c.legal_name,
  c.organization_form,
  c.city,
  c.niche,
  c.niche_source,
  c.status
FROM companies c
LEFT JOIN sites s ON s.company_id = c.id
WHERE c.source = 'opsi_prs'
  AND c.source_active
  AND NOT c.is_branch
  AND s.id IS NULL
ORDER BY c.legal_name
LIMIT 500;

-- 4. Classification distribution
SELECT niche, niche_source, count(*)
FROM companies
WHERE source = 'opsi_prs' AND source_active
GROUP BY niche, niche_source
ORDER BY count(*) DESC;

-- 5. Demo job history
SELECT
  id,
  status,
  selection_mode,
  requested_count,
  processed_count,
  succeeded_count,
  failed_count,
  skipped_count,
  provider,
  classification_mode,
  theme,
  created_at,
  completed_at
FROM demo_generation_jobs
ORDER BY created_at DESC;

-- 6. Failed items for a job
SELECT
  i.status,
  c.legal_name,
  c.registration_number,
  i.error_message,
  i.completed_at
FROM demo_generation_items i
JOIN companies c ON c.id = i.company_id
WHERE i.job_id = '00000000-0000-0000-0000-000000000000'
  AND i.status IN ('FAILED', 'SKIPPED')
ORDER BY i.created_at;

-- 7. Sites grouped by workflow status
SELECT c.status, s.status AS site_status, count(*)
FROM companies c
JOIN sites s ON s.company_id = c.id
GROUP BY c.status, s.status
ORDER BY c.status, s.status;

-- 8. AI usage
SELECT
  provider,
  model,
  count(*) AS generations,
  sum(input_tokens) AS input_tokens,
  sum(output_tokens) AS output_tokens,
  sum(estimated_cost_usd) AS estimated_cost_usd
FROM generations
GROUP BY provider, model
ORDER BY estimated_cost_usd DESC;
