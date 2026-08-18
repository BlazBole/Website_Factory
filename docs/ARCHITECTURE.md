# Arhitektura Website Factory MVP — OPSI Registry Edition

## 1. Namen

Sistem lokalno vzdržuje snapshot javnih registrskih podatkov slovenskih poslovnih subjektov in iz izbranih podjetij pripravlja strukturirane demo spletne predstavitve.

Temeljna meja je:

```text
registrska dejstva != klasifikacija != predlagana marketinška vsebina
```

`companies` hrani dejstva in prodajni workflow. `sites.content` hrani predlog vsebine. `generations` hrani revizijsko sled AI oziroma mock generiranja.

## 2. Komponente

### Next.js web

- `/admin/registry`: OPSI sync in napredek,
- `/admin/companies`: register, filtri, izbor, statusi,
- `/admin/generation-jobs`: batch progress,
- `/admin/sites`: pregled in ročno urejanje,
- `/demo/[slug]`: javni `noindex` preview.

Server Actions kličejo REST API. `ADMIN_API_KEY` ostane na strežniški strani.

### Fastify API

Tanki route handlerji in servisna poslovna logika:

```text
registryRoutes
  -> opsi-sync-service

demoJobRoutes
  -> demo-generation-job-service

adminRoutes
  -> company-service
  -> generation-service
  -> site-service
```

### OPSI sync worker

Worker je del API procesa, stanje pa je v PostgreSQL. To omogoča preprost lokalni deployment brez Redis-a.

Pomembne lastnosti:

- stream parser,
- UPSERT po matični številki,
- ena aktivna sinhronizacija,
- cancel flag + AbortController,
- resume po restartu,
- deaktivacija samo po popolnem varnem snapshotu.

### Demo generation worker

Job najprej materializira seznam `demo_generation_items`. Nato elemente obdeluje zaporedno. Zaporedno izvajanje je za MVP namerno: prepreči nenameren burst API klicev in olajša nadzor stroškov.

Za večji produkcijski throughput se lahko worker pozneje loči v poseben proces ter doda omejena concurrency in rate-limit politika brez spremembe pogodb ali tabel.

### PostgreSQL

```text
companies
sites
generations
opsi_sync_jobs
demo_generation_jobs
demo_generation_items
schema_migrations
```

`jsonb` se uporablja za:

- source payload registra,
- filter batch opravila,
- strukturirano vsebino strani,
- request/response audit generacije.

## 3. Tok sinhronizacije

```text
admin klik
  -> POST /registry/sync
  -> job QUEUED
  -> fetch public CSV
  -> UTF-16LE decoder
  -> CSV parser
  -> header validation
  -> row normalizer
  -> rules classifier
  -> PostgreSQL UPSERT batches
  -> minimum-row safety guard
  -> mark missing snapshot rows inactive
  -> job SUCCEEDED
```

Sinhronizacija ne pobriše lokalno dodanih kontaktov, statusov ali ročne/AI niše.

## 4. Tok batch generiranja

```text
selected IDs ali filter
  -> validate confirmation / maximum
  -> demo_generation_jobs
  -> INSERT ... SELECT v demo_generation_items
  -> worker claim z FOR UPDATE SKIP LOCKED
  -> classify company
  -> content provider
  -> generation audit
  -> upsert site
  -> company CONTENT_READY
  -> item SUCCEEDED/FAILED/SKIPPED
  -> aggregate counters
```

## 5. Invarianti

- `registration_number` je unikaten, kadar obstaja,
- `(source, source_id)` je unikaten,
- eno podjetje ima največ eno demo stran,
- naenkrat teče največ en OPSI sync,
- naenkrat teče največ en demo batch,
- batch item je unikaten na `(job_id, company_id)`,
- `sites.slug` je globalno unikaten,
- sprememba ali regeneracija strani jo vrne v `GENERATED`,
- ročno nastavljena niša ima prednost pred prihodnjim rules syncom,
- kontaktni podatki in prodajni status preživijo OPSI osvežitev.

## 6. Zakaj ni AI HTML-ja

Model vrne samo `WebsiteContent` JSON, ki ga Zod validira. Next.js obvladuje HTML, CSS, accessibility in responsive layout. To daje stabilen dizajn, manj tokenov in lažje globalne popravke.

## 7. Klasifikacijska strategija

```text
rules
  └─ nič zadetkov -> generic

hybrid
  ├─ rules zadetek -> uporabi rules
  └─ generic + API ključ -> OpenAI

openai
  └─ vedno OpenAI
```

Niša opisuje strukturo in tip vsebine, tema pa vizualni izgled. Obe dimenziji ostaneta ločeni.

## 8. Varnost in operativna robustnost

- admin API ključ,
- validacija vseh vhodov,
- body limit,
- API ključi samo v API containerju,
- `noindex` demo,
- jasno demo opozorilo,
- kontrolirano neomejeno generiranje,
- minimalno pričakovano število CSV vrstic,
- idempotentni UPSERT,
- durable jobs,
- ročni preklic,
- SQL constraints in indeksi.

## 9. Naslednje tehnične nadgradnje

- ločen worker container,
- nastavljiva concurrency in provider rate limits,
- retry/backoff po elementu,
- screenshot job,
- enrichment za kontakt in obstoječe domene,
- ločena `company_facts` tabela s provenance,
- lead score,
- podpisani preview URL-ji,
- multi-user auth in audit uporabnika.
