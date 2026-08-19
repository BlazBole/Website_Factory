# Arhitektura Website Factory MVP — OPSI Registry + zaprta administracija

## 1. Namen in varnostna meja

Sistem lokalno vzdržuje snapshot javnih registrskih podatkov slovenskih poslovnih subjektov, za izbrana podjetja pripravlja strukturirane demo predstavitve ter administracijo varuje z zaprto prijavo.

Temeljne meje:

```text
registrska dejstva != klasifikacija != predlagana marketinška vsebina
javni demo != zasebna administracija
access JWT != server-side seja
```

`companies` hrani dejstva in prodajni workflow. `sites.content` hrani predlog vsebine. `generations` hrani revizijsko sled AI oziroma mock generiranja. Admin dostop obstaja samo, kadar sta veljavna kratek access JWT in aktivna seja v PostgreSQL-u.

## 2. Komponente

### Next.js web/BFF

Javne poti:

- `/demo/[slug]`: javni `noindex` preview,
- `/auth/login`: e-pošta in geslo,
- `/auth/verify`: obvezna e-poštna OTP koda,
- `/auth/invite`: sprejem enkratnega povabila in odstranitev tokena iz URL-ja,
- `/auth/activate`: nastavitev prvega gesla.

Zaščitene poti:

- `/admin/registry`: OPSI sync in napredek,
- `/admin/companies`: register, filtri, izbor, statusi,
- `/admin/generation-jobs`: batch progress,
- `/admin/sites`: pregled in ročno urejanje,
- `/admin/users`: invitation-only upravljanje administratorjev,
- `/admin/account`: geslo in seje.

Next.js deluje kot BFF. Access JWT in refresh token sta v `HttpOnly`, `SameSite=Strict` piškotkih. Brskalniški JavaScript ju ne prejme. Strežniške komponente in Server Actions kličejo notranji Fastify API.

`proxy.ts` izvaja samo optimistični gate in po potrebi server-side refresh. Končna avtorizacija se vedno ponovi v Fastify API-ju in v admin layoutu.

### Fastify API

```text
authRoutes
  -> password / OTP / session / invitation services

adminUserRoutes
  -> closed admin account management

registryRoutes
  -> OPSI sync service

demoJobRoutes
  -> persistent demo generation service

adminRoutes
  -> company / generation / site services
```

Vse `/api/v1/admin/*` poti zahtevajo Bearer access JWT. Middleware preveri:

1. podpis, issuer, audience, tip in rok JWT-ja,
2. uporabnika in status `ACTIVE`,
3. obstoj server-side seje,
4. da seja ni potekla ali preklicana.

### PostgreSQL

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

`jsonb` se uporablja za source payload registra, filtre batch opravil, strukturirano vsebino strani, generation audit in varnostni audit metadata.

## 3. Tok prijave

```text
POST /auth/login
  -> normalize email
  -> constant-cost password path
  -> status / lock check
  -> invalidate old active OTP challenge
  -> create one-time challenge + HMAC OTP hash
  -> send 8-digit code

POST /auth/verify-2fa
  -> verify challenge secret hash
  -> verify expiry / attempts / one-time state
  -> constant-time OTP HMAC compare
  -> atomically consume challenge
  -> create PostgreSQL session
  -> issue short-lived access JWT
  -> issue versioned rotating refresh token

/admin request
  -> Next proxy refreshes only when necessary
  -> BFF sends Bearer JWT to API
  -> API validates JWT + database session + active user
```

Refresh token rotacija je verzionirana. Nepričakovana ponovna uporaba izven kratkega concurrency grace okna prekliče sejo in zapiše audit dogodek.

## 4. Tok ustvarjanja administratorja

```text
prvi admin:
server bootstrap command
  -> PENDING admin user
  -> one-time invitation
  -> email/console activation link
  -> set password
  -> ACTIVE

naslednji admin:
existing ACTIVE admin
  -> /admin/users
  -> invitation
  -> activation
  -> ACTIVE
```

Javne registracijske poti ni. `/auth/activate` brez veljavnega, neuporabljenega in nepoteklega povabila ne more ustvariti računa.

## 5. Tok sinhronizacije OPSI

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

## 6. Tok batch generiranja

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

Job najprej materializira seznam podjetij. Zaporedna obdelava je za MVP namerna: prepreči nenameren burst AI klicev in olajša nadzor stroškov.

## 7. Invarianti

- `registration_number` je unikaten, kadar obstaja,
- `(source, source_id)` je unikaten,
- eno podjetje ima največ eno demo stran,
- naenkrat teče največ en OPSI sync,
- naenkrat teče največ en demo batch,
- batch item je unikaten na `(job_id, company_id)`,
- `sites.slug` je globalno unikaten,
- sprememba ali regeneracija strani jo vrne v `GENERATED`,
- ročno nastavljena niša ima prednost pred prihodnjim rules syncom,
- kontaktni podatki in prodajni status preživijo OPSI osvežitev,
- e-pošta administratorja je unikatna in normalizirana,
- PENDING administrator nima gesla; ACTIVE/DISABLED ga mora imeti,
- na uporabnika obstaja največ eno aktivno povabilo in en aktiven OTP challenge,
- zadnjega aktivnega administratorja ni mogoče onemogočiti,
- access JWT brez aktivne database seje ne zadostuje.

## 8. Zakaj ni AI HTML-ja

Model vrne samo `WebsiteContent` JSON, ki ga Zod validira. Next.js obvladuje HTML, CSS, accessibility in responsive layout. To daje stabilen dizajn, manj tokenov, lažje globalne popravke in zmanjšuje XSS površino.

## 9. Varnost in operativna robustnost

- brez javne registracije,
- scrypt hash gesel z naključno soljo,
- obvezen e-poštni OTP po geslu,
- enkratna hashirana povabila in OTP challenge tokeni,
- kratkoživi podpisani access JWT-ji,
- rotacijski refresh tokeni, katerih trenutni hash je v bazi,
- server-side seje z revocation statusom,
- `HttpOnly`, `SameSite=Strict`, v produkciji `Secure` in `__Host-` piškotki,
- rate limiting, omejeni poskusi in začasni lockout,
- generična prijavna napaka proti account enumeration,
- audit dogodki,
- varnostne HTTP glave,
- admin in auth response `no-store`,
- API in PostgreSQL sta v Compose vezana na localhost,
- validacija vseh vhodov,
- body limit,
- AI/API skrivnosti samo v API containerju,
- `noindex` demo in jasno demo opozorilo,
- minimalno pričakovano število CSV vrstic,
- idempotentni UPSERT in durable jobs.

## 10. Omejitve MVP-ja

- e-poštni OTP je odvisen od varnosti e-poštnega računa,
- rate limiter je v pomnilniku enega API procesa,
- ni avtomatskega password-reset toka; drugi admin ali infrastrukturni recovery lahko obnovi dostop,
- ni WebAuthn/passkeys,
- ni ločenega worker containerja,
- reverse proxy in SMTP sta deployment odgovornost.

Podrobnosti konfiguracije so v `docs/ADMIN_AUTH.md`.
