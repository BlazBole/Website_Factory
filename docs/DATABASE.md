# PostgreSQL vodič

## Migracije

Migrator bere `database/migrations/*.sql` po abecednem vrstnem redu, izračuna SHA-256 in zapis shrani v `schema_migrations`.

Pravila:

- izvedene migracije ne spreminjaj,
- dodaj novo oštevilčeno migracijo,
- pred `docker compose down -v` naredi backup,
- `004_opsi_registry_v2.sql` je namenoma številčena 004 zaradi združljivosti z morebitnimi prejšnjimi lokalnimi eksperimenti.

## Tabele

```text
companies
sites
generations
opsi_sync_jobs
demo_generation_jobs
demo_generation_items
admin_users
admin_invitations
admin_login_challenges
admin_sessions
admin_audit_events
schema_migrations
```


## Administratorji in seje

```sql
SELECT
  id,
  email,
  full_name,
  status,
  email_verified_at,
  locked_until,
  last_login_at,
  created_at
FROM admin_users
ORDER BY created_at;
```

Aktivne seje:

```sql
SELECT
  s.id,
  u.email,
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
```

Zadnji varnostni dogodki:

```sql
SELECT
  event_type,
  actor_user_id,
  target_user_id,
  session_id,
  ip_address,
  metadata,
  created_at
FROM admin_audit_events
ORDER BY created_at DESC
LIMIT 100;
```

Gesel, OTP kod ali čistih refresh tokenov v teh tabelah ni. Ne spreminjaj `password_hash`, `token_hash`, `otp_hash` ali `refresh_token_hash` ročno. Za prvega admina uporabi bootstrap CLI, za naslednje pa `/admin/users`.

## OPSI podjetja

```sql
SELECT
  registration_number,
  legal_name,
  hseid,
  organization_form,
  registration_authority,
  address_line_1,
  postal_code,
  city,
  is_branch,
  source_active,
  niche,
  niche_source,
  status
FROM companies
WHERE source = 'opsi_prs'
ORDER BY legal_name
LIMIT 100;
```

## Števci registra

```sql
SELECT
  count(*) AS all_opsi,
  count(*) FILTER (WHERE source_active) AS active,
  count(*) FILTER (WHERE NOT source_active) AS inactive,
  count(*) FILTER (WHERE is_branch) AS branches
FROM companies
WHERE source = 'opsi_prs';
```

## Zadnja sinhronizacija

```sql
SELECT
  status,
  processed_rows,
  inserted_count,
  updated_count,
  skipped_count,
  failed_count,
  deactivated_count,
  downloaded_bytes,
  started_at,
  completed_at,
  error_message
FROM opsi_sync_jobs
ORDER BY created_at DESC
LIMIT 10;
```

## Podjetja brez demo strani

```sql
SELECT c.id, c.legal_name, c.city, c.niche, c.status
FROM companies c
LEFT JOIN sites s ON s.company_id = c.id
WHERE c.source = 'opsi_prs'
  AND c.source_active = true
  AND c.is_branch = false
  AND s.id IS NULL
ORDER BY c.legal_name;
```

## Batch opravila

```sql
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
  created_at,
  completed_at
FROM demo_generation_jobs
ORDER BY created_at DESC;
```

## Napake v batchu

```sql
SELECT
  i.status,
  c.legal_name,
  i.error_message,
  i.completed_at
FROM demo_generation_items i
JOIN companies c ON c.id = i.company_id
WHERE i.job_id = 'JOB_UUID'
  AND i.status IN ('FAILED', 'SKIPPED')
ORDER BY i.created_at;
```

## Generirani demo prikaz

```sql
SELECT
  c.legal_name,
  c.niche,
  c.status AS company_status,
  s.slug,
  s.status AS site_status,
  s.provider,
  s.model,
  s.generated_at
FROM companies c
JOIN sites s ON s.company_id = c.id
ORDER BY s.generated_at DESC;
```

## AI poraba

```sql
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
```

## Backup

```bash
docker compose exec -T postgres pg_dump \
  -U website_factory \
  -d website_factory \
  --format=custom > website_factory.dump
```

Obnova:

```bash
cat website_factory.dump | docker compose exec -T postgres pg_restore \
  -U website_factory \
  -d website_factory \
  --clean --if-exists
```
