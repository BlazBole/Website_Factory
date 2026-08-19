# REST API primeri

Admin API nima več statičnega API ključa. Uporablja kratek Bearer access JWT, ki nastane šele po geslu in obvezni e-poštni 2FA kodi. V običajnem brskalniškem toku Next.js BFF token shrani v `HttpOnly` piškotek; spodnji `curl` primer je namenjen samo lokalnemu razvoju in Swagger/API diagnostiki.

```bash
export API=http://localhost:4000
```

## 1. Pridobi challenge po e-pošti in geslu

```bash
LOGIN=$(curl -sS -X POST "$API/api/v1/auth/login" \
  -H 'content-type: application/json' \
  -d '{"email":"admin@example.com","password":"TVOJE_DOLGO_GESLO"}')

echo "$LOGIN"
export CHALLENGE_TOKEN=$(echo "$LOGIN" | jq -r '.challengeToken')
```

Pri `MAIL_MODE=console` preberi kodo z:

```bash
docker compose logs api --tail 100
```

## 2. Potrdi 2FA in pridobi access JWT

```bash
TOKENS=$(curl -sS -X POST "$API/api/v1/auth/verify-2fa" \
  -H 'content-type: application/json' \
  -d "{\"challengeToken\":\"$CHALLENGE_TOKEN\",\"code\":\"12345678\"}")

export ACCESS_TOKEN=$(echo "$TOKENS" | jq -r '.accessToken')
export REFRESH_TOKEN=$(echo "$TOKENS" | jq -r '.refreshToken')
```

Tokenov ne zapisuj v Git, loge ali trajne shell skripte. Access JWT je kratkoživ.

## 3. Obnova access JWT-ja

```bash
TOKENS=$(curl -sS -X POST "$API/api/v1/auth/refresh" \
  -H 'content-type: application/json' \
  -d "{\"refreshToken\":\"$REFRESH_TOKEN\"}")

export ACCESS_TOKEN=$(echo "$TOKENS" | jq -r '.accessToken')
export REFRESH_TOKEN=$(echo "$TOKENS" | jq -r '.refreshToken')
```

Refresh token se ob uspešni obnovi rotira; vedno shrani najnovejšo vrednost.

Na Windows PowerShell lahko vrednosti vpišeš neposredno ali uporabiš `$env:API` in `$env:ACCESS_TOKEN`.

## Health

```bash
curl "$API/health"
```

## OPSI pregled

```bash
curl "$API/api/v1/admin/registry/overview" \
  -H "Authorization: Bearer $ACCESS_TOKEN"
```

## Zaženi CSV sync

```bash
curl -X POST "$API/api/v1/admin/registry/sync" \
  -H 'content-type: application/json' \
  -H "Authorization: Bearer $ACCESS_TOKEN" \
  -d '{"force":false}'
```

## Napredek synca

```bash
curl "$API/api/v1/admin/registry/sync-jobs/JOB_UUID" \
  -H "Authorization: Bearer $ACCESS_TOKEN"
```

## Preklic synca

```bash
curl -X POST "$API/api/v1/admin/registry/sync-jobs/JOB_UUID/cancel" \
  -H 'content-type: application/json' \
  -H "Authorization: Bearer $ACCESS_TOKEN" \
  -d '{}'
```

## Filtriranje registra

```bash
curl "$API/api/v1/admin/companies?page=1&limit=50&source=opsi_prs&sourceActive=true&isBranch=false&onlyWithoutSite=true&city=Kranj" \
  -H "Authorization: Bearer $ACCESS_TOKEN"
```

## Nastavi status označenih podjetij

```bash
curl -X PATCH "$API/api/v1/admin/companies/bulk-status" \
  -H 'content-type: application/json' \
  -H "Authorization: Bearer $ACCESS_TOKEN" \
  -d '{
    "companyIds":["COMPANY_UUID_1","COMPANY_UUID_2"],
    "status":"QUALIFIED"
  }'
```

## Generiraj eno podjetje brez AI

```bash
curl -X POST "$API/api/v1/admin/companies/COMPANY_UUID/generate" \
  -H 'content-type: application/json' \
  -H "Authorization: Bearer $ACCESS_TOKEN" \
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
  -H "Authorization: Bearer $ACCESS_TOKEN" \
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
  -H "Authorization: Bearer $ACCESS_TOKEN" \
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
  -H "Authorization: Bearer $ACCESS_TOKEN" \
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
  -H "Authorization: Bearer $ACCESS_TOKEN"
```

```bash
curl "$API/api/v1/admin/generation-jobs/JOB_UUID" \
  -H "Authorization: Bearer $ACCESS_TOKEN"
```

## Preklic batcha

```bash
curl -X POST "$API/api/v1/admin/generation-jobs/JOB_UUID/cancel" \
  -H 'content-type: application/json' \
  -H "Authorization: Bearer $ACCESS_TOKEN" \
  -d '{}'
```


## Trenutni administrator

```bash
curl "$API/api/v1/auth/me" \
  -H "Authorization: Bearer $ACCESS_TOKEN"
```

## Seje trenutnega administratorja

```bash
curl "$API/api/v1/auth/sessions" \
  -H "Authorization: Bearer $ACCESS_TOKEN"
```

## Povabi drugega administratorja

Javne registracije ni. To pot lahko uporabi samo že prijavljen administrator.

```bash
curl -X POST "$API/api/v1/admin/users" \
  -H 'content-type: application/json' \
  -H "Authorization: Bearer $ACCESS_TOKEN" \
  -d '{
    "email":"drugi@example.com",
    "fullName":"Drugi administrator"
  }'
```

## Odjava

```bash
curl -X POST "$API/api/v1/auth/logout" \
  -H 'content-type: application/json' \
  -H "Authorization: Bearer $ACCESS_TOKEN" \
  -d "{\"refreshToken\":\"$REFRESH_TOKEN\"}"
```

## Javni demo JSON

```bash
curl "$API/api/v1/public/sites/DEMO_SLUG"
```
