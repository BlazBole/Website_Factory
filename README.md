# Website Factory MVP — OPSI Registry Edition

Lokalni Website Factory, ki prenese javni CSV Poslovnega registra Slovenije z OPSI, ga pretočno sinhronizira v PostgreSQL ter omogoča izbor podjetij in vztrajno batch generiranje demo spletnih strani.

Glavni tok:

```text
javni OPSI PRS CSV
        ↓
streaming UTF-16 parser
        ↓
normalizacija + UPSERT po matični številki
        ↓
PostgreSQL register podjetij
        ↓
filtri / označena podjetja / vsa aktivna podjetja
        ↓
pravila ali AI klasifikator niše
        ↓
mock ali OpenAI generator vsebine
        ↓
sites.content JSONB
        ↓
/demo/:slug + prodajni statusi
```

Za prenos registra **ne potrebuješ AJPES REST računa, uporabniškega imena, gesla ali API tokena**. Modul uporablja javno CSV datoteko, objavljeno na portalu OPSI:

```text
https://podatki.gov.si/dataset/9ee1a9aa-c224-4995-b2ad-3760d7af0748/resource/beb70929-3d0d-41c6-9af2-25d525d906d3/download/opsiprs.csv
```

## Funkcionalnosti

- pretočni prenos velikega UTF-16LE CSV-ja brez nalaganja celotne datoteke v pomnilnik,
- UPSERT podjetij po matični številki,
- ponovna sinhronizacija brez podvajanja podjetij,
- ohranitev ročno dodanih kontaktov, opomb, prodajnega statusa in ročno izbrane niše,
- označitev zapisov, ki jih v naslednjem uspešnem snapshotu ni več,
- iskanje po nazivu, kraju in matični številki,
- filtri po viru, statusu, niši, kraju, pravni obliki, aktivnosti in podružnicah,
- izbor podjetij na trenutni strani,
- generiranje trenutnega filtriranega izbora,
- varno generiranje vseh aktivnih OPSI podjetij z izrecno potrditvijo,
- vztrajna PostgreSQL batch opravila z napredkom, preklicem in nadaljevanjem po restartu API-ja,
- lokalna klasifikacija niše brez stroška,
- izbirni OpenAI classifier kot fallback ali kot edini classifier,
- brezplačni deterministični `mock` generator vsebine,
- izbirni OpenAI generator strukturirane vsebine,
- javne `noindex` demo strani,
- ročno urejanje generiranega JSON-a,
- prodajni statusi `NEW`, `QUALIFIED`, `CONTENT_READY`, `READY_FOR_OUTREACH`, `CONTACTED`, `WON`, `LOST`,
- Swagger REST dokumentacija,
- DBeaver/PostgreSQL pregled vseh podatkov in opravil.

## Pomembna omejitev vira

OPSI CSV vsebuje registrska dejstva: matično številko, popolno ime, HSEID, pravnoorganizacijsko obliko, registrski organ in naslov. Ne vsebuje SKD dejavnosti, e-pošte, telefona ali spletne strani.

Zato sistem nišo najprej ocenjuje iz naziva podjetja. Pri nejasnem nazivu uporabi `generic`. Kontaktne podatke lahko pozneje dopolniš ročno; sinhronizacija jih ne prepiše.

---

## 1. Arhitektura

```text
┌────────────────────────────────────────────────────────────────┐
│ Next.js admin                                                  │
│                                                                │
│ /admin/registry          prenos in napredek OPSI synca          │
│ /admin/companies         filtri, izbor, statusi, batch start    │
│ /admin/generation-jobs   napredek generiranja                   │
│ /admin/sites             pregled in urejanje strani             │
│ /demo/:slug              javni noindex preview                  │
└───────────────────────────────┬────────────────────────────────┘
                                │ REST/JSON
                                ▼
┌────────────────────────────────────────────────────────────────┐
│ Fastify API                                                    │
│                                                                │
│ OPSI sync worker                                               │
│ company registry service                                      │
│ niche classifier: rules → optional OpenAI                     │
│ persistent demo generation worker                             │
│ mock/OpenAI content providers                                 │
└───────────────┬───────────────────────────────┬────────────────┘
                │                               │
                ▼                               ▼
┌──────────────────────────────┐    ┌────────────────────────────┐
│ PostgreSQL 18                │    │ Zunanji viri               │
│                              │    │                            │
│ companies                    │    │ javni OPSI PRS CSV         │
│ sites                        │    │ OpenAI API — izbirno       │
│ generations                  │    │                            │
│ opsi_sync_jobs               │    └────────────────────────────┘
│ demo_generation_jobs         │
│ demo_generation_items        │
└──────────────────────────────┘
```

Podrobnosti so v [docs/ARCHITECTURE.md](docs/ARCHITECTURE.md) in [docs/OPSI_REGISTRY.md](docs/OPSI_REGISTRY.md).

---

## 2. Tehnologije

| Sloj | Tehnologija |
|---|---|
| Monorepo | npm workspaces |
| Frontend | Next.js 16, React 19 |
| Backend | Fastify 5, TypeScript |
| Validacija | Zod 4 |
| ORM | Drizzle ORM |
| Baza | PostgreSQL 18 |
| Register | javni OPSI PRS CSV |
| AI | OpenAI Responses API — izbirno |
| Brezplačni generator | deterministični mock provider |
| Lokalno okolje | Docker Compose |
| API dokumentacija | Swagger/OpenAPI |
| Screenshot in statični izvoz | Playwright + lasten exporter |

Za MVP ni potreben Redis. Sync in batch opravila imajo vztrajno stanje v PostgreSQL-u, worker pa teče v API procesu.

---

## 3. Zagon z Dockerjem

### Predpogoji

- Docker Desktop oziroma Docker Engine,
- Docker Compose,
- prosti porti `3000`, `4000` in `5432` oziroma spremenjeni porti v `.env`.

### Prvi zagon

```powershell
copy .env.example .env
docker compose up -d --build
```

Na macOS/Linux:

```bash
cp .env.example .env
docker compose up -d --build
```

Preveri:

```powershell
docker compose ps
```

Pričakovano:

```text
postgres   Up (healthy)
api        Up (healthy)
web        Up
db-init    Exited (0)
```

`db-init` z `Exited (0)` je normalen: izvedel je migracije in seed ter se zaključil.

### Naslovi

| Funkcija | Naslov |
|---|---|
| Admin | `http://localhost:3000/admin` |
| OPSI register | `http://localhost:3000/admin/registry` |
| Podjetja | `http://localhost:3000/admin/companies` |
| Batch opravila | `http://localhost:3000/admin/generation-jobs` |
| Demo strani | `http://localhost:3000/admin/sites` |
| Swagger | `http://localhost:4000/docs` |
| Health | `http://localhost:4000/health` |

### Ustavitev

```powershell
docker compose down
```

Ne uporabi `docker compose down -v`, razen kadar želiš namenoma izbrisati celotno lokalno bazo.

---

## 4. Prvi dejanski workflow

### Korak 1 — sinhroniziraj register

Odpri:

```text
http://localhost:3000/admin/registry
```

Klikni **Sinhroniziraj OPSI CSV**.

Worker v ozadju:

1. prenese CSV,
2. ga dekodira kot UTF-16LE,
3. preveri glavo,
4. normalizira vrstice,
5. v batchih izvede PostgreSQL UPSERT,
6. lokalno določi začetno nišo,
7. po uspešnem celotnem uvozu označi stare OPSI zapise kot neaktivne.

Stran se med izvajanjem samodejno osvežuje. Prvi uvoz lahko traja nekaj minut, odvisno od računalnika, diska, omrežja in Docker Desktop nastavitev.

### Korak 2 — preglej in filtriraj podjetja

Odpri:

```text
http://localhost:3000/admin/companies?source=opsi_prs
```

Na voljo so filtri za:

- naziv, kraj ali matično številko,
- prodajni status,
- nišo,
- kraj,
- pravnoorganizacijsko obliko,
- aktivnost v zadnjem snapshotu,
- podružnice,
- podjetja brez demo strani.

### Korak 3 — izberi način generiranja

#### A. Označena podjetja

Označi podjetja na trenutni strani in klikni **Generiraj označene**.

#### B. Celoten filtriran rezultat

Nastavi filtre, v razdelku **Ustvari batch opravilo** izberi `Trenutni filtrirani rezultat` in nastavi omejitev, na primer `50`.

#### C. Vsa aktivna OPSI podjetja

Izberi `Vsa aktivna OPSI podjetja`. Če odstraniš številčno omejitev, moraš vpisati:

```text
GENERIRAJ VSE
```

To je namerna varovalka pred nenamernim zagonom več sto tisoč generacij.

### Korak 4 — spremljaj napredek

Odpri:

```text
http://localhost:3000/admin/generation-jobs
```

Opravilo hrani:

- materializiran seznam podjetij,
- trenutno podjetje,
- uspešne, neuspešne in preskočene elemente,
- konfiguracijo providerja, teme in classifierja,
- možnost preklica.

Če se API container med batchom ponovno zažene, se nezaključeno aktivno opravilo nadaljuje.

### Korak 5 — upravljaj stran in prodajni status

Demo se prikaže:

- v seznamu **Podjetja**,
- na podrobnostih posameznega podjetja,
- v zavihku **Demo strani**,
- na javnem naslovu `/demo/:slug`.

Po uspešni generaciji se status podjetja nastavi na `CONTENT_READY`, razen če je podjetje že `CONTACTED`, `WON` ali `LOST`.

---

## 5. Klasifikacija niš

Podprte začetne niše:

```text
accounting, electrician, hairdresser, car_service, construction,
plumbing, cleaning, landscaping, carpentry, transport, hospitality,
legal, health, consulting, it_services, real_estate, retail, generic
```

Načini:

| Način | Delovanje | AI strošek |
|---|---|---:|
| `rules` | samo lokalni regex/keyword classifier | 0 |
| `hybrid` | najprej pravila; OpenAI samo pri `generic`, če je ključ nastavljen | običajno majhen |
| `openai` | vedno uporabi AI classifier | za vsako podjetje |

Ročno izbrana niša se pri prihodnjih OPSI syncih ohrani. Pri generiranju jo hibridni način prav tako ohrani; `openai` jo lahko namenoma ponovno klasificira.

Ker register ne vsebuje SKD dejavnosti, klasifikacija iz naziva ni vedno zanesljiva. Pri nejasnem nazivu je pravilen rezultat `generic`, ne izmišljena specializirana niša.

---

## 6. Vsebina: brezplačna predloga ali OpenAI

Privzeto:

```dotenv
CONTENT_PROVIDER=mock
OPENAI_API_KEY=
```

`mock` provider:

- nima API stroška,
- generira strukturiran in veljaven JSON,
- je primeren za testiranje velikih batchov,
- uporablja konservativna besedila in demo opozorilo.

Za OpenAI:

```dotenv
OPENAI_API_KEY=sk-...
OPENAI_MODEL=gpt-5.6-luna
CONTENT_PROVIDER=mock
```

Nato ponovno zgradi API in web:

```powershell
docker compose up -d --build --force-recreate api web
```

Provider vsebine in classifier sta neodvisna. Primeri:

```text
rules classifier + mock content        0 AI klicev
hybrid classifier + mock content       AI samo pri nejasnih nazivih
rules classifier + OpenAI content      1 AI klic na demo
openai classifier + OpenAI content     2 AI klica na demo
```

Pri testiranju OpenAI vedno začni z majhnim batchom, npr. 5 ali 10 podjetij.

---

## 7. Konfiguracija registra

```dotenv
OPSI_PRS_CSV_URL=https://podatki.gov.si/dataset/9ee1a9aa-c224-4995-b2ad-3760d7af0748/resource/beb70929-3d0d-41c6-9af2-25d525d906d3/download/opsiprs.csv
OPSI_IMPORT_BATCH_SIZE=500
OPSI_IMPORT_TIMEOUT_MS=7200000
OPSI_IMPORT_USER_AGENT=WebsiteFactoryMVP/0.2
OPSI_MIN_EXPECTED_ROWS=100000
AI_NICHE_MIN_CONFIDENCE=0.72
```

`OPSI_MIN_EXPECTED_ROWS` je varnostna meja. Če bi vir nenadoma vrnil napačno ali skoraj prazno datoteko, sync pade pred korakom, ki označuje stare zapise kot neaktivne.

---

## 8. PostgreSQL model

### `companies`

Poleg prvotnih polj vsebuje:

```text
source_id
hseid
organization_form
registration_authority
street
house_number
house_number_addition
settlement
post_office
is_branch
source_active
source_last_seen_at
source_removed_at
source_sync_id
source_row_hash
imported_at
niche_confidence
niche_source
niche_reason
classified_at
```

OPSI upravlja registrsko identiteto in naslov. Ročna polja, kot so kontakt, spletna stran, niša, opombe in prodajni status, ostanejo ohranjena.

### `opsi_sync_jobs`

Vztrajna revizijska sled vsake sinhronizacije:

```text
status, URL, ETag, Last-Modified, velikost,
preneseni bajti, obdelane vrstice,
insert/update/skip/fail/deactivate števci,
napaka, začetek, konec, preklic
```

### `demo_generation_jobs`

Konfiguracija in napredek batch generiranja.

### `demo_generation_items`

Materializiran seznam podjetij za posamezen job. Zaradi tega sprememba filtrov po zagonu ne spremeni že začetega opravila.

### `sites` in `generations`

Ostaneta osrednji tabeli za demo vsebino, status strani, token usage in revizijsko sled.

Migracije:

```text
database/migrations/001_initial.sql
database/migrations/004_opsi_registry_v2.sql
```

Številka `004` je namerna: izogne se konfliktu z morebitnimi eksperimentalnimi migracijami, ki so bile lokalno izvedene pred to različico.

---

## 9. DBeaver povezava

```text
Host: localhost
Port: 5432
Database: website_factory
Username: website_factory
Password: website_factory
```

Uporabne poizvedbe:

```sql
SELECT
  legal_name,
  registration_number,
  organization_form,
  city,
  niche,
  niche_source,
  status,
  source_active
FROM companies
WHERE source = 'opsi_prs'
ORDER BY created_at DESC
LIMIT 100;
```

```sql
SELECT *
FROM opsi_sync_jobs
ORDER BY created_at DESC;
```

```sql
SELECT
  j.status,
  j.requested_count,
  j.processed_count,
  j.succeeded_count,
  j.failed_count,
  j.skipped_count,
  j.created_at
FROM demo_generation_jobs j
ORDER BY j.created_at DESC;
```

Več primerov je v [database/queries/opsi_registry.sql](database/queries/opsi_registry.sql).

---

## 10. REST API

Glavne nove poti:

| Metoda | Pot | Namen |
|---|---|---|
| `GET` | `/api/v1/admin/registry/overview` | stanje registra in zadnji sync |
| `POST` | `/api/v1/admin/registry/sync` | zagon OPSI CSV synca |
| `GET` | `/api/v1/admin/registry/sync-jobs/:id` | napredek synca |
| `POST` | `/api/v1/admin/registry/sync-jobs/:id/cancel` | preklic synca |
| `PATCH` | `/api/v1/admin/companies/bulk-status` | status označenih podjetij |
| `GET` | `/api/v1/admin/generation-jobs` | zgodovina batchov |
| `POST` | `/api/v1/admin/generation-jobs` | zagon batcha |
| `GET` | `/api/v1/admin/generation-jobs/:id` | napredek in elementi |
| `POST` | `/api/v1/admin/generation-jobs/:id/cancel` | preklic batcha |

Swagger:

```text
http://localhost:4000/docs
```

Primeri so v [docs/API_EXAMPLES.md](docs/API_EXAMPLES.md).

---

## 11. Razvojni ukazi

```bash
npm run typecheck
npm run test
npm run build
npm run check
npm run smoke
npm run dev
npm run export:static -- studio-bilanca
```

Pri običajnem Docker delu:

```powershell
docker compose up -d
docker compose logs -f api
docker compose down
```

Po spremembi backend/frontend kode:

```powershell
docker compose up -d --build
```

---

## 12. Statični izvoz

```bash
npm run export:static -- SLUG
```

Rezultat:

```text
exports/SLUG/
├── index.html
├── styles.css
├── script.js
└── site.json
```

Demo izvoz ostane označen in `noindex`. Za potrjeno, v adminu objavljeno stran:

```bash
npm run export:static -- SLUG --approved
```

---

## 13. Struktura projekta

```text
website-factory-mvp/
├── apps/
│   ├── api/
│   │   ├── src/routes/registry.ts
│   │   ├── src/routes/demo-jobs.ts
│   │   ├── src/services/registry/
│   │   ├── src/services/demo-generation-job-service.ts
│   │   └── ...
│   └── web/
│       ├── app/admin/registry/
│       ├── app/admin/companies/
│       ├── app/admin/generation-jobs/
│       ├── app/admin/sites/
│       └── app/demo/[slug]/
├── packages/contracts/
├── database/migrations/
├── database/queries/
├── docs/
├── compose.yaml
└── .env.example
```

---

## 14. Preverjanje po nadgradnji

```powershell
npm run typecheck
npm run test
docker compose up -d --build
docker compose ps
```

Nato:

1. odpri `/admin/registry`,
2. zaženi sync,
3. preveri zapise v DBeaverju,
4. na `/admin/companies` filtriraj `source=opsi_prs`,
5. za test izberi 3–5 podjetij,
6. uporabi `rules + mock`,
7. preveri job in demo strani,
8. šele nato vključi OpenAI.

Podrobna namestitev drop-in nadgradnje je v `DROP_IN_INSTALL.md` znotraj ZIP-a.
