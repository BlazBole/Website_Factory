# REST API primeri

Spodnji primeri predpostavljajo:

```bash
export API=http://localhost:4000
export ADMIN_API_KEY=local-admin-key-change-before-production-12345
```

## Health

```bash
curl "$API/health"
```

## Dashboard

```bash
curl "$API/api/v1/admin/dashboard" \
  -H "x-admin-api-key: $ADMIN_API_KEY"
```

## Filtriranje podjetij

```bash
curl "$API/api/v1/admin/companies?page=1&limit=20&niche=accounting&status=CONTENT_READY&search=Ljubljana" \
  -H "x-admin-api-key: $ADMIN_API_KEY"
```

## Ustvari podjetje

```bash
curl -X POST "$API/api/v1/admin/companies" \
  -H 'content-type: application/json' \
  -H "x-admin-api-key: $ADMIN_API_KEY" \
  -d '{
    "legalName": "Primer storitve, Janez Primer s.p.",
    "displayName": "Primer storitve",
    "registrationNumber": "TEST-0001",
    "niche": "generic",
    "status": "NEW",
    "email": "info@example.si",
    "phone": "+386 40 000 000",
    "addressLine1": "Testna ulica 1",
    "postalCode": "4000",
    "city": "Kranj",
    "countryCode": "SI",
    "source": "manual"
  }'
```

## Preberi podjetje

```bash
curl "$API/api/v1/admin/companies/COMPANY_UUID" \
  -H "x-admin-api-key: $ADMIN_API_KEY"
```

## Posodobi status

```bash
curl -X PATCH "$API/api/v1/admin/companies/COMPANY_UUID" \
  -H 'content-type: application/json' \
  -H "x-admin-api-key: $ADMIN_API_KEY" \
  -d '{ "status": "QUALIFIED" }'
```

## Generiraj brez AI

```bash
curl -X POST "$API/api/v1/admin/companies/COMPANY_UUID/generate" \
  -H 'content-type: application/json' \
  -H "x-admin-api-key: $ADMIN_API_KEY" \
  -d '{ "provider": "mock", "theme": "emerald" }'
```

## Generiraj z OpenAI

API container mora imeti `OPENAI_API_KEY`.

```bash
curl -X POST "$API/api/v1/admin/companies/COMPANY_UUID/generate" \
  -H 'content-type: application/json' \
  -H "x-admin-api-key: $ADMIN_API_KEY" \
  -d '{ "provider": "openai", "theme": "slate" }'
```

## Seznam strani

```bash
curl "$API/api/v1/admin/sites" \
  -H "x-admin-api-key: $ADMIN_API_KEY"
```

## Uredi temo

```bash
curl -X PATCH "$API/api/v1/admin/sites/SITE_UUID" \
  -H 'content-type: application/json' \
  -H "x-admin-api-key: $ADMIN_API_KEY" \
  -d '{ "theme": "warm" }'
```

## Objavi

```bash
curl -X POST "$API/api/v1/admin/sites/SITE_UUID/publish" \
  -H 'content-type: application/json' \
  -H "x-admin-api-key: $ADMIN_API_KEY" \
  -d '{}'
```

## Javni demo JSON

```bash
curl "$API/api/v1/public/sites/studio-bilanca"
```

## Izbris podjetja

```bash
curl -X DELETE "$API/api/v1/admin/companies/COMPANY_UUID" \
  -H "x-admin-api-key: $ADMIN_API_KEY"
```
