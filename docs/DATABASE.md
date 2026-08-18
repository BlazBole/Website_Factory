# PostgreSQL vodič

## Migracije

Migrator pregleda `database/migrations/*.sql` po abecednem vrstnem redu. Za vsako datoteko izračuna SHA-256 in jo zabeleži v `schema_migrations`.

Pravila:

- izvedene migracije ne spreminjaj,
- vsaka nova sprememba dobi novo številko,
- migracija naj bo transakcijska,
- za velike indekse v produkciji načrtuj ločen postopek z `CONCURRENTLY`.

Primer nove migracije:

```sql
-- database/migrations/002_add_lead_score.sql
ALTER TABLE companies
ADD COLUMN lead_score integer
CHECK (lead_score BETWEEN 0 AND 100);

CREATE INDEX companies_lead_score_idx
ON companies (lead_score DESC)
WHERE lead_score IS NOT NULL;
```

## Pregled tabel

```sql
\dt
\d companies
\d sites
\d generations
```

## Celoten pregled podjetja

```sql
SELECT
  c.id,
  c.legal_name,
  c.niche,
  c.status AS company_status,
  s.slug,
  s.status AS site_status,
  s.provider,
  s.model,
  s.generated_at
FROM companies c
LEFT JOIN sites s ON s.company_id = c.id
ORDER BY c.created_at DESC;
```

## Zadnja uspešna generacija na podjetje

```sql
SELECT DISTINCT ON (g.company_id)
  g.company_id,
  c.legal_name,
  g.provider,
  g.model,
  g.input_tokens,
  g.output_tokens,
  g.estimated_cost_usd,
  g.completed_at
FROM generations g
JOIN companies c ON c.id = g.company_id
WHERE g.status = 'SUCCEEDED'
ORDER BY g.company_id, g.completed_at DESC;
```

## Dnevna poraba

```sql
SELECT
  date_trunc('day', created_at) AS day,
  count(*) FILTER (WHERE status = 'SUCCEEDED') AS succeeded,
  count(*) FILTER (WHERE status = 'FAILED') AS failed,
  sum(input_tokens) AS input_tokens,
  sum(output_tokens) AS output_tokens,
  sum(estimated_cost_usd) AS estimated_cost_usd
FROM generations
GROUP BY 1
ORDER BY 1 DESC;
```

## JSONB pregled naslovov

```sql
SELECT
  slug,
  content #>> '{hero,headline}' AS headline,
  content #>> '{seo,title}' AS seo_title
FROM sites
WHERE content IS NOT NULL
ORDER BY updated_at DESC;
```

## JSONB iskanje storitve

```sql
SELECT slug, content
FROM sites
WHERE content @? '$.services[*] ? (@.title like_regex "plač" flag "i")';
```

## Varnostna kopija lokalne baze

```bash
docker compose exec -T postgres pg_dump \
  -U website_factory \
  -d website_factory \
  --format=custom > website_factory.dump
```

Obnova v prazno bazo:

```bash
cat website_factory.dump | docker compose exec -T postgres pg_restore \
  -U website_factory \
  -d website_factory \
  --clean --if-exists
```
