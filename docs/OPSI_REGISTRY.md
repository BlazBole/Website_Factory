# OPSI PRS registry in batch generation pipeline

## Namen

Ta modul zamenja plačljiv oziroma avtoriziran register adapter z neposrednim branjem javnega OPSI CSV-ja. Uvoz je ločen od generiranja: najprej lokalno sinhroniziraš register, nato po filtrih ali ročnem izboru ustvarjaš demo strani.

## Vir

Privzeti vir:

```text
https://podatki.gov.si/dataset/9ee1a9aa-c224-4995-b2ad-3760d7af0748/resource/beb70929-3d0d-41c6-9af2-25d525d906d3/download/opsiprs.csv
```

Trenutna datoteka je UTF-16LE CSV z dvanajstimi stolpci:

```text
Mat. št
Popolno ime
HSEID
Pravnoorganizacijska oblika
Registrski organ
Ulica
Hišna št
Hišna št dodatek
Naselje
Poštna št
Pošta
Država
```

Parser glave ne veže na položaj stolpca, ampak na normalizirano ime. Če manjka obvezni stolpec, se sync prekine brez deaktiviranja starih zapisov.

## Tok sinhronizacije

```text
POST /registry/sync
  -> opsi_sync_jobs/QUEUED
  -> background worker
  -> fetch CSV stream
  -> TextDecoder UTF-16LE
  -> StreamingCsvParser
  -> mapOpsiHeaders
  -> normalizeOpsiRow
  -> classifyNicheByRules
  -> batch UPSERT companies
  -> safety row-count check
  -> deactivate rows not seen in successful snapshot
  -> SUCCEEDED
```

### Idempotenca

Primarni poslovni ključ je `registration_number`. SQL uporablja:

```sql
ON CONFLICT (registration_number)
WHERE registration_number IS NOT NULL
DO UPDATE
```

Ponovni sync zato ne ustvari dvojnikov.

### Merge pravila

Snapshot osveži:

- pravno ime,
- prikazno ime,
- HSEID,
- pravnoorganizacijsko obliko,
- registrski organ,
- registrski naslov,
- branch flag,
- raw source payload,
- zadnji sync in row hash.

Snapshot ne prepiše:

- davčne številke,
- e-pošte,
- telefona,
- obstoječe spletne strani,
- opomb,
- prodajnega statusa,
- ročno izbrane niše,
- AI klasifikacije.

Lokalna `rules` ali `fallback` klasifikacija se pri novem snapshotu lahko osveži, saj se je naziv lahko spremenil.

### Varnost pred napačnim snapshotom

Deaktivacija starih podjetij se izvede samo po uspešnem celotnem prenosu in če je število obdelanih vrstic vsaj `OPSI_MIN_EXPECTED_ROWS`.

Delno prenesen, preklican ali pokvarjen uvoz lahko posodobi že obdelane vrstice, vendar ne označi preostalega registra kot neaktivnega.

### Pomnilnik

Celotna datoteka se ne shranjuje v RAM. Node `fetch` stream se dekodira in obdeluje po chunkih. V bazo se piše v batchih, privzeto po 500 podjetij.

## Klasifikacija

CSV nima SKD dejavnosti. Classifier uporablja:

```text
legal_name + display_name + organization_form
```

### Rules

Deterministična pravila so v:

```text
apps/api/src/services/registry/niche-classifier.ts
```

Dodajanje nove niše zahteva:

1. vrednost v `nicheValues`,
2. SQL `CHECK` v novi migraciji,
3. label v `apps/web/lib/labels.ts`,
4. rule pattern,
5. preset v `mock-provider.ts`,
6. po potrebi posebno frontend sekcijo.

### Hybrid

Če rules vrnejo `generic` in je nastavljen `OPENAI_API_KEY`, se pokliče OpenAI structured classifier. Rezultat pod `AI_NICHE_MIN_CONFIDENCE` ostane `generic`.

### OpenAI

Način `openai` vedno pokliče model. Uporabi ga selektivno, ker register vsebuje veliko podjetij.

## Batch generiranje

Zagon ustvari:

```text
demo_generation_jobs
demo_generation_items
```

Izbor je materializiran ob začetku. To zagotovi:

- stabilen obseg,
- audit posameznih podjetij,
- nadaljevanje po restartu,
- varen preklic,
- možnost pregledati napako vsakega elementa.

### Načini izbora

- `SELECTED`: UUID-ji označenih podjetij,
- `FILTERED`: trenutni filter registra,
- `ALL`: vsa podjetja iz `opsi_prs`, ob upoštevanju varnostnih checkboxov.

### Privzete varovalke

- samo aktivni source zapisi,
- brez podružnic,
- samo podjetja brez strani,
- omejitev 50 v UI,
- besedilo `GENERIRAJ VSE` za neomejen job,
- samo eno aktivno batch opravilo.

### Restart

Ob zagonu API-ja:

```text
RUNNING item -> QUEUED
QUEUED/RUNNING job -> ponovno prevzet
```

Worker nadaljuje do zaključka. `finishJob` ponovno izračuna števce iz materializiranih elementov, zato crash med zapisom progressa ne pokvari končne statistike.

## API datoteke

```text
apps/api/src/routes/registry.ts
apps/api/src/routes/demo-jobs.ts
apps/api/src/services/registry/csv-parser.ts
apps/api/src/services/registry/opsi-normalizer.ts
apps/api/src/services/registry/opsi-sync-service.ts
apps/api/src/services/registry/niche-classifier.ts
apps/api/src/services/demo-generation-job-service.ts
```

## Admin datoteke

```text
apps/web/app/admin/registry/page.tsx
apps/web/app/admin/companies/page.tsx
apps/web/app/admin/generation-jobs/page.tsx
apps/web/app/admin/generation-jobs/[id]/page.tsx
```

## Diagnostika

```powershell
docker compose logs -f api
```

```sql
SELECT * FROM opsi_sync_jobs ORDER BY created_at DESC;
SELECT * FROM demo_generation_jobs ORDER BY created_at DESC;
SELECT * FROM demo_generation_items WHERE job_id = 'UUID' ORDER BY created_at;
```

Če sync pade:

1. odpri zadnji `error_message`,
2. preveri dostop do `OPSI_PRS_CSV_URL` iz API containerja,
3. preveri `OPSI_IMPORT_TIMEOUT_MS`,
4. preveri, ali se je spremenila CSV glava,
5. ne briši podatkov; preprosto ponovno zaženi sync po popravku.
