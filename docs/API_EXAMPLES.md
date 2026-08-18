# REST API primeri

```bash
export API=http://localhost:4000
export ADMIN_API_KEY=local-admin-key-change-before-production-12345
```

Na Windows PowerShell lahko vrednosti vpišeš neposredno v ukaz ali uporabiš `$env:API` in `$env:ADMIN_API_KEY`.

## Health

```bash
curl "$API/health"
```

## OPSI pregled

```bash
curl "$API/api/v1/admin/registry/overview" \
  -H "x-admin-api-key: $ADMIN_API_KEY"
```

## Zaženi CSV sync

```bash
curl -X POST "$API/api/v1/admin/registry/sync" \
  -H 'content-type: application/json' \
  -H "x-admin-api-key: $ADMIN_API_KEY" \
  -d '{"force":false}'
```

## Napredek synca

```bash
curl "$API/api/v1/admin/registry/sync-jobs/JOB_UUID" \
  -H "x-admin-api-key: $ADMIN_API_KEY"
```

## Preklic synca

```bash
curl -X POST "$API/api/v1/admin/registry/sync-jobs/JOB_UUID/cancel" \
  -H 'content-type: application/json' \
  -H "x-admin-api-key: $ADMIN_API_KEY" \
  -d '{}'
```

## Filtriranje registra

```bash
curl "$API/api/v1/admin/companies?page=1&limit=50&source=opsi_prs&sourceActive=true&isBranch=false&onlyWithoutSite=true&city=Kranj" \
  -H "x-admin-api-key: $ADMIN_API_KEY"
```

## Nastavi status označenih podjetij

```bash
curl -X PATCH "$API/api/v1/admin/companies/bulk-status" \
  -H 'content-type: application/json' \
  -H "x-admin-api-key: $ADMIN_API_KEY" \
  -d '{
    "companyIds":["COMPANY_UUID_1","COMPANY_UUID_2"],
    "status":"QUALIFIED"
  }'
```

## Generiraj eno podjetje brez AI

```bash
curl -X POST "$API/api/v1/admin/companies/COMPANY_UUID/generate" \
  -H 'content-type: application/json' \
  -H "x-admin-api-key: $ADMIN_API_KEY" \
  -d '{
    "provider":"mock",
    "classificationMode":"rules",
    "theme":"slate"
  }'
```

## Batch za označena podjetja

```bash
curl -X POST "$API/api/v1/admin/generation-jobs" \
  -H 'content-type: application/json' \
  -H "x-admin-api-key: $ADMIN_API_KEY" \
  -d '{
    "selectionMode":"SELECTED",
    "companyIds":["COMPANY_UUID_1","COMPANY_UUID_2"],
    "filter":{
      "sourceActiveOnly":false,
      "excludeBranches":false,
      "onlyWithoutSite":true
    },
    "provider":"mock",
    "theme":"slate",
    "classificationMode":"rules",
    "regenerateExisting":false
  }'
```

## Batch za filtriran rezultat

```bash
curl -X POST "$API/api/v1/admin/generation-jobs" \
  -H 'content-type: application/json' \
  -H "x-admin-api-key: $ADMIN_API_KEY" \
  -d '{
    "selectionMode":"FILTERED",
    "companyIds":[],
    "filter":{
      "source":"opsi_prs",
      "search":"računovod",
      "sourceActiveOnly":true,
      "excludeBranches":true,
      "onlyWithoutSite":true
    },
    "maxCompanies":25,
    "provider":"mock",
    "theme":"slate",
    "classificationMode":"hybrid",
    "regenerateExisting":false
  }'
```

## Batch za vsa aktivna OPSI podjetja

Neomejen izbor zahteva izrecno potrditev:

```bash
curl -X POST "$API/api/v1/admin/generation-jobs" \
  -H 'content-type: application/json' \
  -H "x-admin-api-key: $ADMIN_API_KEY" \
  -d '{
    "selectionMode":"ALL",
    "companyIds":[],
    "filter":{
      "source":"opsi_prs",
      "sourceActiveOnly":true,
      "excludeBranches":true,
      "onlyWithoutSite":true
    },
    "maxCompanies":null,
    "provider":"mock",
    "theme":"slate",
    "classificationMode":"rules",
    "regenerateExisting":false,
    "confirmation":"GENERIRAJ VSE"
  }'
```

## Seznam in napredek batchov

```bash
curl "$API/api/v1/admin/generation-jobs" \
  -H "x-admin-api-key: $ADMIN_API_KEY"
```

```bash
curl "$API/api/v1/admin/generation-jobs/JOB_UUID" \
  -H "x-admin-api-key: $ADMIN_API_KEY"
```

## Preklic batcha

```bash
curl -X POST "$API/api/v1/admin/generation-jobs/JOB_UUID/cancel" \
  -H 'content-type: application/json' \
  -H "x-admin-api-key: $ADMIN_API_KEY" \
  -d '{}'
```

## Javni demo JSON

```bash
curl "$API/api/v1/public/sites/DEMO_SLUG"
```
