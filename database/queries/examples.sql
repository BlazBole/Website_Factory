-- Useful PostgreSQL queries for development and reporting.

-- 1. Dashboard counters.
SELECT
  (SELECT count(*) FROM companies) AS companies,
  (SELECT count(*) FROM sites WHERE status IN ('GENERATED', 'PUBLISHED')) AS generated_sites,
  (SELECT count(*) FROM sites WHERE status = 'PUBLISHED') AS published_sites,
  (SELECT count(*) FROM generations) AS generations,
  (SELECT count(*) FROM generations WHERE status = 'FAILED') AS failed_generations,
  (SELECT coalesce(sum(estimated_cost_usd), 0) FROM generations WHERE status = 'SUCCEEDED') AS estimated_ai_cost_usd;

-- 2. Companies that still have no generated site.
SELECT c.*
FROM companies c
LEFT JOIN sites s ON s.company_id = c.id
WHERE s.id IS NULL OR s.content IS NULL
ORDER BY c.created_at DESC;

-- 3. AI usage and estimated cost by provider/model.
SELECT
  provider,
  model,
  count(*) AS generation_count,
  sum(input_tokens) AS input_tokens,
  sum(output_tokens) AS output_tokens,
  sum(estimated_cost_usd) AS estimated_cost_usd
FROM generations
WHERE status = 'SUCCEEDED'
GROUP BY provider, model
ORDER BY estimated_cost_usd DESC;

-- 4. Recent failed generations.
SELECT
  g.id,
  c.legal_name,
  g.provider,
  g.model,
  g.error_message,
  g.created_at
FROM generations g
JOIN companies c ON c.id = g.company_id
WHERE g.status = 'FAILED'
ORDER BY g.created_at DESC
LIMIT 50;

-- 5. Publish a site manually.
UPDATE sites
SET status = 'PUBLISHED', published_at = now()
WHERE slug = 'demo-slug';

-- 6. Search companies by name, display name, or city.
SELECT *
FROM companies
WHERE to_tsvector('simple', coalesce(legal_name, '') || ' ' || coalesce(display_name, '') || ' ' || coalesce(city, ''))
      @@ plainto_tsquery('simple', 'iskalni izraz')
ORDER BY created_at DESC;
