# Website Factory MVP — OPSI Registry Edition

Lokalni Website Factory, ki prenese javni CSV Poslovnega registra Slovenije z OPSI, ga pretočno sinhronizira v PostgreSQL ter omogoča izbor podjetij in vztrajno batch generiranje demo spletnih strani. Administracija je zaprta: prijava zahteva e-pošto, geslo in obvezno enkratno kodo iz e-pošte; javne ostanejo samo demo strani.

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
- DBeaver/PostgreSQL pregled vseh podatkov in opravil,
- brez javne registracije in povabilni sistem za administratorje,
- obvezni e-poštni 2FA po preverjenem geslu,
- kratkoživi access JWT, rotacijski refresh tokeni in server-side seje v PostgreSQL,
- HttpOnly/SameSite piškotki, rate limiting, začasni zaklep in varnostni audit.


## Pomembna omejitev vira

OPSI CSV vsebuje registrska dejstva: matično številko, popolno ime, HSEID, pravnoorganizacijsko obliko, registrski organ in naslov. Ne vsebuje SKD dejavnosti, e-pošte, telefona ali spletne strani.

Zato sistem nišo najprej ocenjuje iz naziva podjetja. Pri nejasnem nazivu uporabi `generic`. Kontaktne podatke lahko pozneje dopolniš ročno; sinhronizacija jih ne prepiše.

---

## 1. Arhitektura

```text
┌────────────────────────────────────────────────────────────────┐
│ Next.js admin                                                  │
│                                                                │
│ /auth/login              geslo + obvezni e-poštni 2FA          │
│ /admin/users              povabila in upravljanje adminov       │
│ /admin/registry           prenos in napredek OPSI synca         │
│ /admin/companies          filtri, izbor, statusi, batch start   │
│ /admin/generation-jobs    napredek generiranja                  │
│ /admin/sites              pregled in urejanje strani            │
│ /demo/:slug               javni noindex preview                 │
└───────────────────────────────┬────────────────────────────────┘
                                │ REST/JSON
                                ▼
┌────────────────────────────────────────────────────────────────┐
│ Fastify API                                                    │
│                                                                │
│ password + email OTP auth, JWT/session validation             │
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
│ admin_users / sessions        │
│ invitations / challenges      │
│ admin_audit_events            │
└──────────────────────────────┘
```

Podrobnosti so v [docs/ARCHITECTURE.md](docs/ARCHITECTURE.md), [docs/OPSI_REGISTRY.md](docs/OPSI_REGISTRY.md) in [docs/ADMIN_AUTH.md](docs/ADMIN_AUTH.md).

---

## 2. Tehnologije

| Sloj | Tehnologija |
|---|---|
| Monorepo | npm workspaces |
| Frontend | Next.js 16, React 19 |
| Backend | Fastify 5, TypeScript |
| Validacija | Zod 4 |
| Avtentikacija | scrypt, e-poštni OTP, JOSE/JWT, server-side PostgreSQL seje |
| E-pošta | Nodemailer prek SMTP oziroma console način za lokalni razvoj |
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
```

V `.env` zamenjaj tri `AUTH_*_SECRET` vrednosti. Naključno vrednost ustvariš z:

```powershell
node -e "console.log(require('node:crypto').randomBytes(48).toString('base64url'))"
```

Ukaz poženi trikrat in nato zaženi:

```powershell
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
| Prijava | `http://localhost:3000/auth/login` |
| Admin | `http://localhost:3000/admin` |
| Administratorji | `http://localhost:3000/admin/users` |
| Moj račun in seje | `http://localhost:3000/admin/account` |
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

## 4. Prvi administrator in prijava

Javne registracije ni. Prvega administratorja ustvariš po končanem Docker buildu:

```powershell
docker compose exec api node apps/api/dist/bootstrap-admin.js --email "tvoj@email.si" --name "Tvoje ime"
```

Pri lokalnem `MAIL_MODE=console` se aktivacijska povezava izpiše neposredno v izhod bootstrap ukaza. Odpri to povezavo, nastavi geslo in se prijavi na `/auth/login`. Po pravilnem geslu je 2FA vedno obvezen. Lokalno kodo prebereš z:

```powershell
docker compose logs -f api
```

Po prijavi lahko na `/admin/users` povabiš drugega administratorja. Povabilo je enkratno, ima rok in novi uporabnik si geslo nastavi sam. Vsak administrator lahko na `/admin/account` spremeni geslo in prekliče druge svoje seje.

Access JWT in refresh token sta v brskalnikovih `HttpOnly` piškotkih, ki jih bere in posreduje samo strežniški Next.js BFF; brskalniški JavaScript ju ne more prebrati. Vsaka admin API zahteva poleg podpisa JWT preveri še aktivno server-side sejo v PostgreSQL-u.

Podrobna lokalna in produkcijska nastavitev SMTP/HTTPS je v [docs/ADMIN_AUTH.md](docs/ADMIN_AUTH.md).

---

## 5. Prvi dejanski workflow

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

## 6. Klasifikacija niš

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

## 7. Vsebina: brezplačna predloga ali OpenAI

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

## 8. Konfiguracija registra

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

## 9. PostgreSQL model

### Admin avtentikacija

```text
admin_users
admin_invitations
admin_login_challenges
admin_sessions
admin_audit_events
```

V bazi so samo hashi gesel, enkratnih skrivnosti in refresh tokenov. Access JWT se ne shranjuje. Revizijski dogodki beležijo pomembne varnostne spremembe.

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
database/migrations/005_admin_auth.sql
```

Številka `004` je namerna: izogne se konfliktu z morebitnimi eksperimentalnimi migracijami, ki so bile lokalno izvedene pred to različico.

---

## 10. DBeaver povezava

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

## 11. REST API

Glavne poti:

| Metoda | Pot | Namen |
|---|---|---|
| `POST` | `/api/v1/auth/login` | preveri geslo in pošlje obvezno 2FA kodo |
| `POST` | `/api/v1/auth/verify-2fa` | potrdi kodo in ustvari server-side sejo |
| `POST` | `/api/v1/auth/refresh` | rotira refresh token in izda nov access JWT |
| `POST` | `/api/v1/auth/logout` | prekliče trenutno sejo |
| `GET` | `/api/v1/auth/me` | trenutni administrator |
| `GET` | `/api/v1/auth/sessions` | uporabnikove seje |
| `GET/POST` | `/api/v1/admin/users` | pregled in povabilo administratorjev |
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

## 12. Razvojni ukazi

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

## 13. Statični izvoz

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

## 14. Struktura projekta

```text
website-factory-mvp/
├── apps/
│   ├── api/
│   │   ├── src/auth/
│   │   ├── src/routes/auth.ts
│   │   ├── src/routes/admin-users.ts
│   │   ├── src/routes/registry.ts
│   │   ├── src/routes/demo-jobs.ts
│   │   ├── src/services/registry/
│   │   ├── src/services/demo-generation-job-service.ts
│   │   └── ...
│   └── web/
│       ├── app/auth/
│       ├── app/admin/users/
│       ├── app/admin/account/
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

## 15. Preverjanje po nadgradnji

```powershell
npm run typecheck
npm run test
docker compose up -d --build
docker compose ps
```

Nato:

1. ustvari prvega administratorja z `bootstrap-admin.js`,
2. aktiviraj račun in preveri obvezni e-poštni 2FA,
3. v inkognito oknu preveri, da `/admin` preusmeri na `/auth/login`,
4. odpri `/admin/registry`,
5. zaženi sync,
6. preveri zapise v DBeaverju,
7. na `/admin/companies` filtriraj `source=opsi_prs`,
8. za test izberi 3–5 podjetij,
9. uporabi `rules + mock`,
10. preveri job in demo strani,
11. šele nato vključi OpenAI.

Podrobna namestitev drop-in nadgradnje je v `DROP_IN_INSTALL.md` znotraj ZIP-a.

## Production static export

Reviewed demo sites can be exported from **Admin > Demo strani > site detail** as a standalone HTML/CSS/JS ZIP for the customer's own hosting. The production export reuses the same content, theme and visual template as the demo and does not require Node.js at runtime. See [`docs/STATIC_EXPORT.md`](docs/STATIC_EXPORT.md).

---

## 16. Premium niche templates and automatic routing

Website Factory now derives a conversion-focused experience from each classified niche. Accounting and professional services receive a consultation-led page, hair and health businesses receive a booking experience, urgent trades receive a call-first page, project businesses receive a showcase/estimate page, and hospitality/retail receive a visit-oriented page.

Generation forms support `Samodejno glede na nišo`, which resolves to one of three concrete visual themes: executive cobalt, warm editorial, or serene emerald. Demo, static export, and WordPress theme export share the same visual system and content model.

Architecture and extension rules are documented in [`docs/TEMPLATE_EXPERIENCES.md`](docs/TEMPLATE_EXPERIENCES.md).
