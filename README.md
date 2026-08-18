# Website Factory MVP

Lokalni, razširljiv MVP za pripravo personaliziranih demo spletnih strani za mala podjetja.

Sistem omogoča:

- vnos in urejanje podjetij v adminu,
- filtriranje leadov po niši in statusu,
- generiranje strukturirane spletne vsebine,
- brezplačno generiranje z determinističnimi predlogami (`mock`),
- izbirno generiranje z OpenAI Responses API,
- merjenje vhodnih/izhodnih tokenov in ocenjenega stroška,
- javni demo na naslovu `/demo/:slug`,
- urejanje in validiranje generiranega JSON-a,
- objavo oziroma umik demo strani,
- Swagger/OpenAPI dokumentacijo REST API-ja,
- PostgreSQL migracije, seed podatke, teste in smoke test.

> **Pomembno:** to je lokalni MVP. Demo strani so označene kot neuradni koncept in imajo `noindex`. Pred uporabo v produkciji dodaj pravo prijavo v admin, omejevanje zahtevkov, varno upravljanje skrivnosti, varnostne kopije in pravni pregled kontaktiranja podjetij.

---

## 1. Arhitektura

```text
┌──────────────────────────────────────────────────────────────┐
│                         Brskalnik                            │
│                                                              │
│  /admin                 /demo/:slug                          │
│  upravljanje            javni noindex preview                │
└───────────────┬───────────────────────┬──────────────────────┘
                │                       │
                ▼                       ▼
┌──────────────────────────────────────────────────────────────┐
│                   Next.js 16 App Router                      │
│                                                              │
│  Server Components  ·  Server Actions  ·  admin UI           │
│  Skrivni ADMIN_API_KEY ostane na strežniku                   │
└──────────────────────────────┬───────────────────────────────┘
                               │ REST/JSON
                               ▼
┌──────────────────────────────────────────────────────────────┐
│                       Fastify REST API                       │
│                                                              │
│  companies · sites · generations · dashboard · OpenAPI       │
│  Zod validacija · Drizzle ORM · API-key zaščita admin poti    │
└───────────────┬─────────────────────────────┬────────────────┘
                │                             │
                ▼                             ▼
┌────────────────────────────┐   ┌─────────────────────────────┐
│       PostgreSQL 18        │   │     Content provider        │
│                            │   │                             │
│ companies                  │   │ mock: 0 EUR                 │
│ sites (JSONB content)      │   │ openai: izbirni API         │
│ generations + token usage  │   │                             │
└────────────────────────────┘   └─────────────────────────────┘
```

Podrobnejše odločitve in pot nadgradnje so v [docs/ARCHITECTURE.md](docs/ARCHITECTURE.md).

---

## 2. Izbrane tehnologije

| Sloj | Tehnologija | Namen |
|---|---|---|
| Monorepo | npm workspaces | En repozitorij za API, web in skupne pogodbe |
| Frontend | Next.js 16, React 19 | Admin, server actions in javni demo prikaz |
| Backend | Fastify 5 | Hiter, tipiziran REST API |
| Validacija | Zod 4 | Enake pogodbe v API-ju, UI-ju in AI odgovoru |
| ORM | Drizzle ORM | Tipizirane PostgreSQL poizvedbe brez težkega abstrakcijskega sloja |
| Baza | PostgreSQL 18 | Relacijski podatki, JSONB za strukturirano spletno vsebino |
| AI | Mock ali OpenAI Responses API | Mock za brezplačni razvoj, OpenAI po potrebi |
| Dokumentacija API | Swagger UI / OpenAPI | Interaktivno testiranje endpointov |
| Lokalno okolje | Docker Compose | Baza, migracije, seed, API in web z enim ukazom |
| Screenshot | Playwright | Zajem celotne demo strani za prodajni preview |

Za MVP namenoma ni Redis-a, queue workerja, Kubernetes-a ali mikroservisov. Generiranje je sinhrono in običajno kratko. Ko obseg to zahteva, se ista metoda lahko prestavi v worker brez spremembe podatkovnega modela.

---

## 3. Najhitrejši zagon: vse v Dockerju

### Predpogoji

- Docker Engine oziroma Docker Desktop z ukazom `docker compose`
- prosti porti `3000`, `4000` in `5432`

### Koraki

```bash
cp .env.example .env
docker compose up --build
```

Ob prvem zagonu Compose:

1. zažene PostgreSQL,
2. počaka na uspešen health check,
3. izvede SQL migracije,
4. idempotentno doda tri testna podjetja,
5. z brezplačnim mock generatorjem pripravi tri demo strani,
6. zažene REST API,
7. zažene Next.js admin in javne preview strani.

### Naslovi

| Storitev | Naslov |
|---|---|
| Admin | `http://localhost:3000/admin` |
| Podjetja | `http://localhost:3000/admin/companies` |
| Demo strani | `http://localhost:3000/admin/sites` |
| Primer demo strani | `http://localhost:3000/demo/studio-bilanca` |
| REST API | `http://localhost:4000` |
| Swagger UI | `http://localhost:4000/docs` |
| Health check | `http://localhost:4000/health` |

Seed ustvari tudi:

- `/demo/elektro-kovac`
- `/demo/frizerski-studio-maja`

### Preverjanje sistema

V drugem terminalu:

```bash
npm run smoke
```

Smoke test preveri bazo prek API-ja, admin, javni endpoint in demo stran.

### Ustavitev in ponovni zagon

```bash
docker compose down
docker compose up
```

Podatki ostanejo v Docker volume-u.

### Popoln reset baze

```bash
docker compose down -v --remove-orphans
docker compose up --build
```

Ukaz `-v` trajno odstrani lokalni PostgreSQL volume.

---

## 4. Lokalni razvoj: PostgreSQL v Dockerju, API in web na računalniku

Ta način omogoča hot reload za backend in frontend.

### Predpogoji

- Node.js 24+
- npm 10+
- Docker samo za PostgreSQL

### Koraki

```bash
cp .env.example .env
npm install

docker compose up -d postgres
npm run db:migrate
npm run db:seed
npm run dev
```

`npm run dev` hkrati zažene:

- Fastify API na `http://localhost:4000`,
- Next.js na `http://localhost:3000`.

Root skripta prebere `.env` in spremenljivke posreduje obema procesoma. Privzeti `DATABASE_URL` ustreza podatkom iz `.env.example`:

```text
postgresql://website_factory:website_factory@localhost:5432/website_factory
```

Če spremeniš uporabnika, geslo, port ali ime baze, dodaj v `.env` tudi izrecni `DATABASE_URL`:

```dotenv
DATABASE_URL=postgresql://user:password@localhost:5432/database
```

---

## 5. Uporaba brez AI stroška

Privzeta nastavitev je:

```dotenv
CONTENT_PROVIDER=mock
OPENAI_API_KEY=
```

Mock provider:

- ne kliče zunanjega API-ja,
- porabi `0` tokenov,
- je determinističen,
- pripravi vsebino za računovodstvo, elektro storitve, frizerstvo in splošne storitve,
- omogoča razvoj celotnega procesa brez stroška.

V adminu:

1. odpri **Podjetja**,
2. dodaj podjetje,
3. izberi nišo in temo,
4. klikni **Generiraj demo**,
5. odpri javni preview,
6. po potrebi uredi strukturirani JSON,
7. po ročnem pregledu označi stran kot objavljeno.

---

## 6. Izbirni OpenAI način

V `.env` nastavi:

```dotenv
OPENAI_API_KEY=sk-...
OPENAI_MODEL=gpt-5.6-luna
CONTENT_PROVIDER=mock
```

Nato ponovno ustvari storitve:

```bash
docker compose up -d --build --force-recreate db-init api web
```

Ko je ključ na voljo, se v adminu poleg mock ponudnika prikaže tudi **OpenAI**. Ponudnika izbiraš za vsako generacijo posebej. `CONTENT_PROVIDER` je samo privzeta vrednost za API klice, ki ponudnika ne določijo.

Sistem od modela zahteva strogo strukturiran odgovor in ga validira z isto `websiteContentSchema`, ki jo uporablja frontend. Prompt prepoveduje izmišljanje:

- let izkušenj,
- števila strank ali zaposlenih,
- certifikatov in licenc,
- cen,
- odpiralnega časa,
- referenc, nagrad in ocen,
- obljub ali garancij.

Vsaka generacija se zapiše v tabelo `generations` z:

- modelom in ponudnikom,
- statusom,
- številom vhodnih in izhodnih tokenov,
- oceno stroška,
- različico prompta,
- napako, če je bila generacija neuspešna.

Cene niso zakodirane v aplikaciji. Nastavljive so v `.env`:

```dotenv
OPENAI_INPUT_USD_PER_MILLION=0.20
OPENAI_OUTPUT_USD_PER_MILLION=1.20
```

Tako lahko oceno stroška popraviš brez spremembe kode, če se cenik spremeni.

---

## 7. Glavni ukazi

```bash
npm run dev          # API + web s hot reloadom
npm run build        # produkcijski build obeh aplikacij
npm run check        # typecheck + testi + build
npm run typecheck    # TypeScript pregled vseh workspaces
npm run test         # Vitest testi
npm run db:migrate   # izvedi manjkajoče SQL migracije
npm run db:seed      # idempotentni testni podatki
npm run smoke        # preveri zagnani API, admin in demo
npm run screenshot -- http://localhost:3000/demo/studio-bilanca screenshots/demo.png
npm run export:static -- studio-bilanca
```

Enakovredni Make cilji:

```bash
make up
make down
make reset
make logs
make test
make typecheck
make smoke
```

Za prvi Playwright screenshot je lahko potrebna namestitev brskalnika:

```bash
npx playwright install chromium
```

### Statični HTML/CSS/JS izvoz

Ko API deluje, lahko katerikoli demo pretvoriš v samostojen statični paket:

```bash
npm run export:static -- studio-bilanca
```

Rezultat:

```text
exports/studio-bilanca/
├── index.html
├── styles.css
├── script.js
└── site.json
```

Privzeti izvoz ostane označen kot demo in vsebuje `noindex`. Šele po dejanski potrditvi podjetja stran v adminu označi kot `PUBLISHED`, nato pa lahko izrecno uporabiš:

```bash
npm run export:static -- studio-bilanca --approved
```

Za drugo ciljno mapo ali API:

```bash
npm run export:static -- studio-bilanca \
  --out=/tmp/studio-bilanca \
  --api=http://localhost:4000
```

Mapo lahko odpreš z običajnim statičnim strežnikom:

```bash
cd exports/studio-bilanca
python3 -m http.server 8080
```

Zastavica `--approved` je zavrnjena, dokler stran ni `PUBLISHED`. Izvoz ni WordPress tema, vendar je čist HTML/CSS/JS in je primeren za statično gostovanje ali kot osnova prihodnjega WordPress adapterja.

---

## 8. REST API

Admin endpointi uporabljajo header:

```http
x-admin-api-key: vrednost-iz-ADMIN_API_KEY
```

Next.js ga dodaja samo na strežniški strani. Ključ se ne pošlje v browser JavaScript.

### Glavni endpointi

| Metoda | Pot | Namen |
|---|---|---|
| `GET` | `/health` | API in baza health check |
| `GET` | `/api/v1/admin/dashboard` | števci nadzorne plošče |
| `GET` | `/api/v1/admin/metadata` | niše, teme, statusi, razpoložljivi providerji |
| `GET` | `/api/v1/admin/companies` | paginiran seznam in filtri |
| `POST` | `/api/v1/admin/companies` | novo podjetje |
| `GET` | `/api/v1/admin/companies/:id` | podjetje, stran in zgodovina generacij |
| `PATCH` | `/api/v1/admin/companies/:id` | urejanje podjetja |
| `DELETE` | `/api/v1/admin/companies/:id` | kaskadni izbris |
| `POST` | `/api/v1/admin/companies/:id/generate` | generiranje ali regeneriranje strani |
| `GET` | `/api/v1/admin/sites` | seznam strani |
| `GET` | `/api/v1/admin/sites/:id` | podrobnosti strani |
| `PATCH` | `/api/v1/admin/sites/:id` | tema ali strukturirana vsebina |
| `POST` | `/api/v1/admin/sites/:id/publish` | ročno potrjena objava |
| `POST` | `/api/v1/admin/sites/:id/unpublish` | vrnitev v preview status |
| `GET` | `/api/v1/public/sites/:slug` | javni podatki demo strani |

### Primer: novo podjetje

```bash
curl -X POST http://localhost:4000/api/v1/admin/companies \
  -H 'content-type: application/json' \
  -H 'x-admin-api-key: local-admin-key-change-before-production-12345' \
  -d '{
    "legalName": "Računovodstvo Primer, Mojca Primer s.p.",
    "displayName": "Računovodstvo Primer",
    "niche": "accounting",
    "status": "NEW",
    "city": "Kranj",
    "countryCode": "SI",
    "source": "manual"
  }'
```

### Primer: generiranje

```bash
curl -X POST http://localhost:4000/api/v1/admin/companies/COMPANY_UUID/generate \
  -H 'content-type: application/json' \
  -H 'x-admin-api-key: local-admin-key-change-before-production-12345' \
  -d '{ "provider": "mock", "theme": "slate" }'
```

Več primerov je v [docs/API_EXAMPLES.md](docs/API_EXAMPLES.md), vse sheme pa so interaktivno dostopne v Swagger UI-ju.

---

## 9. PostgreSQL model

### `companies`

Osnovni in preverljivi podatki podjetja:

- pravno in prikazno ime,
- matična/davčna številka,
- niša in prodajni status,
- kontaktni podatki,
- vir in izvorni JSON za prihodnje uvoze,
- opombe in časovni žigi.

### `sites`

En aktivni demo zapis na podjetje:

- stabilen in unikaten slug,
- tema,
- status,
- validirana vsebina v `jsonb`,
- provider in model,
- časi generiranja in objave.

### `generations`

Revizijska sled vsakega poskusa:

- `RUNNING`, `SUCCEEDED` ali `FAILED`,
- tokeni in ocenjeni strošek,
- vhodni in izhodni payload,
- različica prompta,
- napaka in čas zaključka.

Migracija je v:

```text
database/migrations/001_initial.sql
```

Uporabne analitične poizvedbe so v:

```text
database/queries/examples.sql
```

Vključujejo dashboard, podjetja brez strani, stroške po modelu, napake, ročno objavo in full-text iskanje.

### Dostop do baze v Dockerju

```bash
docker compose exec postgres psql \
  -U website_factory \
  -d website_factory
```

Primeri:

```sql
SELECT id, legal_name, niche, status
FROM companies
ORDER BY created_at DESC;

SELECT slug, theme, status, provider, model
FROM sites
ORDER BY updated_at DESC;

SELECT provider, model, input_tokens, output_tokens, estimated_cost_usd
FROM generations
ORDER BY created_at DESC;
```

---

## 10. Struktura repozitorija

```text
website-factory-mvp/
├── apps/
│   ├── api/
│   │   ├── src/
│   │   │   ├── db/                # Drizzle shema, migrator in seed
│   │   │   ├── routes/            # health, admin, public REST poti
│   │   │   ├── services/          # poslovna logika
│   │   │   └── services/content/  # mock in OpenAI provider
│   │   ├── test/
│   │   └── Dockerfile
│   └── web/
│       ├── app/admin/              # nadzorna plošča, podjetja, strani
│       ├── app/demo/[slug]/        # javni personalizirani preview
│       ├── components/
│       ├── lib/
│       └── Dockerfile
├── packages/
│   └── contracts/                  # skupne Zod sheme in TS tipi
├── database/
│   ├── migrations/
│   └── queries/
├── docs/
├── scripts/
│   ├── capture-preview.ts
│   ├── export-static.ts
│   ├── run-with-env.mjs
│   └── smoke.mjs
├── compose.yaml
├── .env.example
├── Makefile
└── README.md
```

---

## 11. Pomembne arhitekturne meje

### Podatki podjetja niso marketinška vsebina

`Company` vsebuje dejstva. `WebsiteContent` vsebuje predlagano predstavitev. Ta ločitev preprečuje, da bi generirano besedilo postalo lažno “dejstvo” podjetja.

### AI ne generira HTML-ja

AI vrne samo validiran JSON. Next.js komponente določajo HTML, dostopnost, responsive postavitev in temo. To pomeni:

- stabilnejši izgled,
- manj tokenov,
- manj varnostnih tveganj,
- lažje testiranje,
- zamenljiv AI provider,
- eno mesto za popravke vseh strani.

### Generiranje je ločeno od objave

Generacija ustvari `GENERATED`. Objava je ločeno ročno dejanje, ki nastavi `PUBLISHED`. To je osnovna človeška kontrola pred dejansko uporabo. Vsaka regeneracija ali ročna sprememba strukturirane vsebine samodejno odstrani prejšnjo objavo in stran vrne v `GENERATED`, zato jo mora skrbnik ponovno pregledati.

### Javni demo ni WordPress

Za prodajni preview WordPress ni potreben. Next.js stran je hitra, enotna in nadzorovana. Ko stranka potrdi vsebino, lahko pozneje dodaš izvozni adapter za:

- statični HTML/CSS/JS,
- WordPress REST API oziroma custom temo,
- Astro build,
- lastno produkcijsko gostovanje.

---

## 12. Varnost in omejitve MVP-ja

Pred javno produkcijo obvezno:

1. dodaj pravo prijavo in vloge za admin,
2. admin API naj ne bo neposredno izpostavljen internetu,
3. `ADMIN_API_KEY` in API ključe hrani v secret managerju,
4. dodaj rate limiting, audit uporabnika in CSRF strategijo,
5. dodaj šifrirane varnostne kopije PostgreSQL,
6. omeji dolžino in vrsto uvoznih datotek,
7. izvajaj pravni pregled virov poslovnih podatkov in outreach procesa,
8. ne objavljaj nepreverjenih osebnih ali poslovnih podatkov,
9. pridobi potrditev lastnika pred produkcijsko objavo,
10. dodaj politiko brisanja in ugovorov.

`GENERATED` demo je v tem MVP-ju javno dosegljiv, če nekdo pozna slug, vendar ima `noindex` in jasno opozorilo. Za resne ponudbe dodaj časovno omejen podpisan URL ali geslo.

---

## 13. Predlagana naslednja faza

Ko ta MVP dokaže, da so demo strani dovolj kakovostne:

1. dodaj site audit za obstoječe domene,
2. dodaj CSV/AJPES uvoz v ločen `imports` modul,
3. uvedi lead scoring,
4. dodaj pregled in odobritev dejstev,
5. prestavi generiranje v PostgreSQL-backed job queue,
6. dodaj screenshot galerijo,
7. dodaj CRM dogodke in ročni outreach approval,
8. dodaj več niš in sekcijskih konfiguracij,
9. dodaj izvoz v statični paket ali WordPress,
10. uvedi multi-tenant prijavo in naročnine.

Ne avtomatiziraj množičnega pošiljanja, preden nimaš potrjene kakovosti, zakonite podlage, pravil odjave in ročnega nadzora.

---

## 14. Odpravljanje težav

### Port je že zaseden

V `.env` spremeni zunanji port:

```dotenv
WEB_PORT=3100
API_PORT=4100
POSTGRES_PORT=55432
```

Notranja komunikacija v Dockerju ostane na `api:4000` in `postgres:5432`.

### OpenAI ni prikazan v adminu

- preveri, da `OPENAI_API_KEY` ni prazen,
- ponovno ustvari `api` in `web`,
- odpri `/admin/companies/:id` znova.

### API vrne 401

`ADMIN_API_KEY` mora biti enak v API in web containerju. Compose uporablja isto vrednost iz root `.env`.

### Migracija je bila spremenjena po izvedbi

Migrator hrani SHA-256 checksum. Že izvedene migracije ne spreminjaj. Ustvari novo datoteko, npr.:

```text
database/migrations/002_add_lead_score.sql
```

Za popolnoma lokalni reset lahko odstraniš volume z `make reset`.

### Next.js ne more doseči API-ja

- Docker: `API_INTERNAL_URL=http://api:4000`
- brez Dockerja: privzeto `http://localhost:4000`
- preveri `http://localhost:4000/health`

### Screenshot skripta ne najde Chromiuma

```bash
npx playwright install chromium
```

---

## Status

To je namerno omejen, a celovit MVP: podatkovni model, migracije, API, admin, preview, generator, stroški, Docker in dokumentacija. Naslednji razvoj naj bo voden z odzivom prvih testnih uporabnikov, ne z dodajanjem infrastrukture vnaprej.
