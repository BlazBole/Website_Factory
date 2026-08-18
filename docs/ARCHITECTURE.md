# Arhitektura Website Factory MVP

## 1. Namen

Sistem iz preverljivih podatkov podjetja pripravi strukturiran predlog spletne predstavitve, ga prikaže kot jasno označen demo ter skrbniku omogoči pregled, popravek in objavo.

Glavni cilj MVP-ja ni avtomatski outreach. Glavni cilj je dokazati, da lahko z majhnim številom ponovljivih komponent hitro izdelamo kakovosten, personaliziran in preverljiv demo.

## 2. Cilji

- en ukaz za lokalni zagon,
- ničelni AI strošek za privzeti razvoj,
- skupna shema med frontend/backend/AI,
- revizijska sled generacij in stroškov,
- človeška kontrola pred objavo,
- preprost prehod iz lokalnega MVP-ja v produkcijo,
- čim manj operativnih komponent.

## 3. Namenoma ni vključeno

- množično pridobivanje ali pošiljanje e-pošte,
- avtomatsko scraping izvajanje,
- WordPress provisioning (statični HTML/CSS/JS adapter pa je vključen),
- večuporabniška prijava in plačila,
- asinhrona čakalna vrsta,
- več aktivnih strani na podjetje,
- urejevalnik po principu drag-and-drop,
- produkcijski CRM.

## 4. Komponente

### `apps/web`

Next.js App Router aplikacija ima dva obraza:

1. `/admin/*`: upravljanje podjetij, generacij in strani,
2. `/demo/[slug]`: javni, `noindex` prikaz strukturirane vsebine.

Server Components berejo podatke neposredno iz REST API-ja. Mutacije se izvajajo prek Server Actions. `ADMIN_API_KEY` je zato samo v strežniškem okolju.

### `apps/api`

Fastify REST API je edino mesto poslovne logike. Poti so razdeljene na:

- `healthRoutes`,
- `adminRoutes`,
- `publicRoutes`.

Route handlerji so tanki. Glavna logika je v servisih:

- `company-service`,
- `site-service`,
- `generation-service`,
- `dashboard-service`,
- `content/*`.

### `scripts/export-static.ts`

Isti javni JSON pretvori v samostojen `index.html`, `styles.css`, `script.js` in arhivski `site.json`. Privzeto ohrani demo opozorilo in `noindex`; odstranitev zahteva izrecno zastavico `--approved`.

### `packages/contracts`

Skupne Zod sheme opredeljujejo:

- vhodne podatke REST API-ja,
- izhodne podatke REST API-ja,
- TypeScript tipe,
- strukturirani AI odgovor,
- dovoljene niše, teme in statuse.

To je najpomembnejši pogodbeni sloj sistema.

### PostgreSQL

Relacijska struktura varuje identiteto, povezave in statuse. `jsonb` je uporabljen samo tam, kjer je struktura vsebine naravno dokumentna in že validirana z Zod.

### Content provider

Vmesnik `WebsiteContentProvider` vrne:

```ts
{
  provider,
  model,
  content,
  usage: { inputTokens, outputTokens }
}
```

Implementaciji:

- `MockWebsiteContentProvider`,
- `OpenAiWebsiteContentProvider`.

Sistem zato ni vezan na en model ali ponudnika.

## 5. Glavni tokovi

### Ustvarjanje podjetja

```text
Admin obrazec
  -> Server Action
  -> POST /api/v1/admin/companies
  -> Zod validacija
  -> company-service
  -> PostgreSQL
```

### Generiranje strani

```text
Admin izbere provider + theme
  -> POST /companies/:id/generate
  -> ustvari generations/RUNNING
  -> provider.generate(company facts)
  -> Zod validacija WebsiteContent
  -> transakcija:
       upsert sites
       generations/SUCCEEDED
       companies/CONTENT_READY
  -> vrne site + generation
```

Ob napaki se generation nastavi na `FAILED`, napaka pa se shrani.

### Javni demo

```text
GET /demo/:slug
  -> Next Server Component
  -> GET /api/v1/public/sites/:slug
  -> samo GENERATED ali PUBLISHED
  -> samo če content obstaja
  -> noindex metadata + disclaimer
```

### Ročna objava

```text
Skrbnik pregleda vsebino
  -> POST /sites/:id/publish
  -> dovoljeno samo za GENERATED/PUBLISHED z vsebino
  -> PUBLISHED + published_at
```

Regeneracija ali ročni popravek `content` vedno nastavi `GENERATED` in počisti `published_at`. S tem nobena spremenjena vsebina ne ostane objavljena brez ponovnega pregleda.

## 6. Podatkovne invariants

- `companies.registration_number` je unikaten, kadar obstaja.
- eno podjetje ima največ en `sites` zapis.
- `sites.slug` je globalno unikaten.
- dovoljene vrednosti statusov, niš, tem in providerjev varujejo SQL `CHECK` constraints.
- `generations` ohrani zapis tudi po neuspehu.
- izbris podjetja kaskadno odstrani stran in generacije.
- izbris strani ne izbriše generation zgodovine; `site_id` postane `NULL`.
- sprememba strani ali podjetja samodejno posodobi `updated_at`.
- že izvedena migracija se ne sme spreminjati; migrator preveri checksum.

## 7. Zakaj sinhrono generiranje

Za posamezno stran je generiranje kratka uporabniška operacija. Queue bi v MVP dodal:

- dodatni servis,
- retry politiko,
- zaklepanje,
- spremljanje workerjev,
- več možnih stanj v UI-ju.

Ko generiranje postane množično ali daljše, se `generateSiteForCompany` prestavi v job handler. Tabela `generations` že predstavlja osnovni job/audit zapis.

Priporočena prva nadgradnja je PostgreSQL-backed queue, ne Redis, ker PostgreSQL že obstaja in je obseg še majhen.

## 8. Zakaj JSON vsebina in ne AI HTML

AI HTML bi prinesel:

- nekonsistentno oblikovanje,
- več tokenov,
- težjo validacijo,
- možnost nevarnega markup-a,
- težje globalne popravke,
- slabšo dostopnost.

Strukturirani JSON zagotovi, da je model odgovoren za besedilo, aplikacija pa za predstavitev.

## 9. Varnostni model MVP-ja

- admin REST poti so zaščitene z API ključem,
- javni endpoint razkrije samo podatke, potrebne za demo,
- OpenAI ključ je samo v API containerju,
- admin ključ Next uporablja samo na strežniku,
- body limit API-ja je 1 MB,
- vsi vhodi so Zod validirani,
- demo je `noindex` in jasno označen.

To ni dovolj za javno produkcijo. Naslednja stopnja zahteva identiteto uporabnika, RBAC, rate limit, audit uporabnika, secret manager in podpisane preview povezave.

## 10. Pot skaliranja

### Faza A: validacija ponudbe

- 1–4 niše,
- ročen vnos podjetij,
- mock in izbirni AI,
- ročni pregled,
- meritve časa in odziva strank.

### Faza B: lead pipeline

Dodaj tabele:

- `imports`,
- `lead_scores`,
- `company_facts`,
- `site_audits`,
- `review_tasks`.

Pomembno: uvoženi podatek naj ima vir, čas pridobitve in confidence.

### Faza C: asinhrono izvajanje

- PostgreSQL queue,
- ločen worker proces,
- retry z eksponentnim backoffom,
- idempotency key,
- concurrency limit po providerju.

### Faza D: produkcijski preview

- wildcard poddomena,
- objektni storage za screenshot-e,
- podpisani ali geselsko zaščiteni preview URL-ji,
- CDN,
- spremljanje napak.

### Faza E: prodaja in dostava

- CRM dogodki,
- ročna odobritev kontakta,
- zgodovina ugovorov/odjav,
- ponudbe in naročnine,
- izvoz v statični paket ali WordPress adapter.

## 11. Observability

Za naslednjo fazo dodaj:

- request ID,
- strukturirane loge v centralni sistem,
- metrike trajanja generacije,
- stopnjo napak po providerju/modelu,
- povprečen strošek na generacijo,
- število ročnih popravkov,
- conversion dogodke,
- alert za nenavadno porabo tokenov.

## 12. Testna strategija

Trenutni MVP vsebuje unit teste za slug in mock provider. Naslednje prioritete:

1. integracijski test migracij na začasni PostgreSQL bazi,
2. API test create -> generate -> publish -> public read,
3. contract test OpenAI parserja z fixture odgovorom,
4. Playwright test admin toka,
5. vizualni regression test treh tem.
