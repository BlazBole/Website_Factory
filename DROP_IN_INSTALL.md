# Namestitev drop-in nadgradnje — zaprta admin prijava + e-poštni 2FA

Ta ZIP je namenjen delujočemu projektu **Website Factory MVP — OPSI Registry Edition**. Doda zaprto administracijo brez javne registracije, obvezni e-poštni 2FA, server-side seje, access JWT, rotacijske refresh tokene in upravljanje administratorjev.

Paket ne vsebuje `.env`, `package-lock.json`, `node_modules`, Docker volumna ali baze.

## 1. Ustvari Git vejo

V korenu projekta:

```powershell
git status
git checkout -b feature/admin-auth-email-2fa
```

Pred prepisom naj bo working tree čist.

## 2. Ustavi Docker brez brisanja baze

```powershell
docker compose down
```

Ne uporabi:

```powershell
docker compose down -v
```

## 3. Razširi ZIP

Vsebino ZIP-a razširi neposredno v koren obstoječega projekta in potrdi prepis.

Po razširitvi mora obstajati:

```text
database/migrations/005_admin_auth.sql
apps/api/src/auth/service.ts
apps/web/app/auth/login/page.tsx
apps/web/proxy.ts
docs/ADMIN_AUTH.md
```

## 4. Namesti nove npm pakete

```powershell
npm install
```

S tem se lokalni `package-lock.json` posodobi z `jose`, `nodemailer`, `@fastify/helmet` in `@fastify/rate-limit`. Posodobljen lock file nato commitaj. Projekt je nastavljen za Node.js 24; Docker ga že uporablja. Če lokalni `node -v` kaže starejšo različico, je priporočljiva nadgradnja na Node 24 pred lokalnim `typecheck` in testi.

## 5. Dopolni obstoječi `.env`

ZIP `.env` ne prepiše. Za lokalni prvi test dodaj:

```dotenv
AUTH_PUBLIC_URL=http://localhost:3000
WEB_ORIGIN=http://localhost:3000
AUTH_JWT_SECRET=replace-with-a-random-secret-of-at-least-32-characters
AUTH_OTP_SECRET=replace-with-another-random-secret-of-at-least-32-characters
AUTH_REFRESH_SECRET=replace-with-a-third-independent-random-secret
AUTH_COOKIE_SECURE=false
AUTH_DEBUG_LINKS=true
MAIL_MODE=console
SWAGGER_ENABLED=true
```

Priporočeno je, da že lokalno ustvariš tri neodvisne skrivnosti. Ukaz poženi trikrat:

```powershell
node -e "console.log(require('node:crypto').randomBytes(48).toString('base64url'))"
```

Stari `ADMIN_API_KEY` lahko odstraniš; nova koda ga ne uporablja.

## 6. Preveri in zgradi

```powershell
npm run typecheck
npm run test
docker compose up -d --build
```

Nato:

```powershell
docker compose ps
docker compose logs db-init --tail 100
docker compose logs api --tail 100
```

Pričakovano:

```text
postgres   Up (healthy)
api        Up (healthy)
web        Up
db-init    Exited (0)
```

`db-init` samodejno izvede `005_admin_auth.sql`. Obstoječa podjetja, OPSI sync, batchi in demo strani ostanejo nedotaknjeni.

## 7. Ustvari prvega administratorja

```powershell
docker compose exec api node apps/api/dist/bootstrap-admin.js --email "tvoj@email.si" --name "Tvoje ime"
```

Ker je lokalno `MAIL_MODE=console`, se aktivacijska povezava izpiše neposredno v izhod bootstrap ukaza. Odpri to povezavo, nastavi najmanj 14-mestno geslo in nato odpri:

```text
http://localhost:3000/auth/login
```

Po pravilnem geslu spremljaj log:

```powershell
docker compose logs -f api
```

V njem bo 8-mestna 2FA koda. Po vnosu se odpre `/admin`.

## 8. Dodaj drugega administratorja

Po prijavi odpri:

```text
http://localhost:3000/admin/users
```

Vnesi ime in e-pošto. Javne registracije ni; račun vedno nastane samo prek povabila prijavljenega administratorja oziroma bootstrap recovery ukaza.

## 9. Preveri zaščito

- v zasebnem/inkognito oknu odpri `/admin` — preusmeriti te mora na `/auth/login`,
- `/demo/...` mora ostati javno dostopen,
- napačna e-pošta in napačno geslo morata vrniti isto generično sporočilo,
- po pravilnem geslu mora biti 2FA vedno obvezen,
- v DBeaverju morajo obstajati tabele `admin_users`, `admin_invitations`, `admin_login_challenges`, `admin_sessions`, `admin_audit_events`.

Dodatni smoke test:

```powershell
npm run smoke
```

## 10. Produkcija

Pred javno namestitvijo najmanj:

```dotenv
AUTH_PUBLIC_URL=https://tvoja-domena.si
WEB_ORIGIN=https://tvoja-domena.si
AUTH_COOKIE_SECURE=true
AUTH_DEBUG_LINKS=false
MAIL_MODE=smtp
SMTP_HOST=...
SMTP_PORT=587
SMTP_SECURE=false
SMTP_REQUIRE_TLS=true
SMTP_USER=...
SMTP_PASSWORD=...
SMTP_FROM_EMAIL=...
SMTP_FROM_NAME=Website Factory
SWAGGER_ENABLED=false
```

Uporabi HTTPS reverse proxy. Ne izpostavljaj PostgreSQL ali API porta neposredno internetu. Podrobnosti so v `docs/ADMIN_AUTH.md`.

## 11. Commit

Ko vse deluje:

```powershell
git status
git add .
git commit -m "feat: add closed admin auth with mandatory email 2FA"
git push -u origin feature/admin-auth-email-2fa
```

## Rollback kode

Če še nisi commital:

```powershell
git restore .
git clean -fd
```

Pred `git clean -fd` vedno preveri `git status`, ker izbriše nesledene datoteke. SQL tabele iz migracije lahko ostanejo; starejša aplikacija jih preprosto ne uporablja. Ne briši Docker volumna, če želiš ohraniti podatke.
